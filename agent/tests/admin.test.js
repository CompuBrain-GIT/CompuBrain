import "./_env.js";
import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server.js";
import http from "node:http";
import { addStaff, syncEnvAdmin, checkLogin, listStaff } from "../lib/staff.js";
import { setTestConnector } from "../lib/tenant-db.js";
import { fakeMysql } from "./_fakedb.js";
import { resolveRequest, getTenant, siteConflict, normalizeTenant } from "../lib/tenants.js";
import { crawlRequested } from "../lib/tenant-admin.js";
import { resetRateLimits } from "../lib/ratelimit.js";
import { readLines, platformPath, tenantPath } from "../lib/store.js";
import { getSecret } from "../lib/secrets.js";
import { interaktTemplate } from "../lib/whatsapp.js";
import fs from "node:fs";

const app = createApp({ anthropic: { beta: { messages: { stream() { throw new Error("not used"); } } } } });
const server = await new Promise((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
const BASE = `http://127.0.0.1:${server.address().port}`;
test.after(() => server.close());

// A small "tenant website" for registration to check (private addresses are allowed in tests only).
process.env.ALLOW_PRIVATE_CRAWL = "1";
const site = await new Promise((r) => {
  const s = http.createServer((req, res) => {
    if (req.url === "/old") { res.writeHead(301, { Location: "/" }); return res.end(); }
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end('<html><head><title>Gamma Traders | Home</title><meta name="theme-color" content="#2255AA"></head><body><main><h1>Gamma</h1><a href="/about">About</a> <a href="/reach-us">Contact us</a></main></body></html>');
  });
  s.listen(0, "127.0.0.1", () => r(s));
});
const SITE = `http://localhost:${site.address().port}`;
test.after(() => site.close());

const fakeDb = fakeMysql();
setTestConnector(fakeDb.connect);

let cookie = "";
async function api(method, path, body, { headers = {}, auth = true } = {}) {
  const res = await fetch(`${BASE}/admin/api${path}`, {
    method,
    headers: { "X-Requested-With": "monogram-admin", ...(body ? { "Content-Type": "application/json" } : {}), ...(auth && cookie ? { Cookie: cookie } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, json, headers: res.headers };
}

const DB = { db_server: "db.gamma.example", db_username: "gamma", db_password: "db-secret-pass", db_database: "gamma_leads" };
const form = { websiteUrl: `${SITE}/old`, name: "Gamma Traders", ...DB };
const INTERAKT_KEY = "dGVzdC1pbnRlcmFrdC1rZXktMTIzNDU2Nzg="; // fake; nothing is ever sent to Interakt in tests

test("the panel page is served with a strict CSP and asks for setup when there are no staff", async () => {
  const page = await fetch(`${BASE}/admin/`);
  assert.equal(page.status, 200);
  assert.match(page.headers.get("content-security-policy"), /script-src 'self'/);
  assert.equal((await fetch(`${BASE}/admin/assets/admin.js`)).status, 200);
  const me = await api("GET", "/me");
  assert.equal(me.json.setupNeeded, true);
  assert.equal((await api("POST", "/login", { email: "x@y.zz", password: "whatever-long" })).status, 503);
});

test("the security policy is readable before sign-in and matches what is enforced", async () => {
  const p = await api("GET", "/policy", null, { auth: false });
  assert.equal(p.status, 200);
  assert.deepEqual(
    { len: p.json.minPasswordLength, email: p.json.attemptsPerEmail, ip: p.json.attemptsPerIp, win: p.json.attemptWindowMin, idle: p.json.idleTimeoutMin, max: p.json.maxSessionHours },
    { len: 6, email: 5, ip: 10, win: 15, idle: 60, max: 8 },
  );
  await assert.rejects(addStaff("short@compubrain.com", "abc12"), /at least 6/);
});

test("staff sign-in: wrong password refused, right one gives a strict session cookie", async () => {
  resetRateLimits();
  await addStaff("ops@compubrain.com", "correct horse battery");
  assert.equal((await api("GET", "/tenants")).status, 401, "signed out");
  assert.equal((await api("POST", "/login", { email: "ops@compubrain.com", password: "wrong password!!" })).status, 401);
  const ok = await api("POST", "/login", { email: "OPS@compubrain.com", password: "correct horse battery" });
  assert.equal(ok.status, 200);
  const set = ok.headers.get("set-cookie");
  assert.match(set, /HttpOnly/);
  assert.match(set, /SameSite=Strict/);
  assert.match(set, /Path=\/admin/);
  assert.match(set, /Max-Age=28800/, "8 hour cap");
  cookie = set.split(";")[0];
  assert.equal((await api("GET", "/me")).json.email, "ops@compubrain.com");
});

test("cross-site requests are refused", async () => {
  assert.equal((await api("POST", "/tenants", form, { headers: { "X-Requested-With": "" } })).status, 403, "missing header");
  assert.equal((await api("POST", "/tenants", form, { headers: { Origin: "https://evil.example" } })).status, 403, "foreign origin");
});

test("registration needs the website, a name and the lead database", async () => {
  for (const k of ["db_server", "db_username", "db_password", "db_database"]) {
    assert.equal((await api("POST", "/tenants", { ...form, [k]: "" })).json.field, k, k);
  }
  assert.equal((await api("POST", "/tenants", { ...form, interakt_api_key: "not a key!" })).json.field, "interakt_api_key", "a malformed Interakt key is refused");
  const badLogin = await api("POST", "/tenants", { ...form, db_password: "wrong" });
  assert.equal(badLogin.json.field, "db_password", "the database login is checked before saving");
  fakeDb.down = true;
  assert.equal((await api("POST", "/tenants", form)).json.field, "db_server", "unreachable database");
  fakeDb.down = false;
  assert.equal((await api("GET", "/tenants")).json.tenants.length, 2, "nothing was registered by failed attempts");
  assert.equal((await api("POST", "/tenants", { ...form, websiteUrl: "" })).json.field, "websiteUrl");
  assert.equal((await api("POST", "/tenants", { ...form, name: "" })).json.field, "name");
  assert.equal((await api("POST", "/tenants", { ...form, name: "G" })).json.field, "name");
  const down = await api("POST", "/tenants", { ...form, websiteUrl: "http://localhost:1" });
  assert.equal(down.status, 422);
  assert.equal(down.json.field, "websiteUrl", "an unreachable site is refused");
});

test("registering works out the rest, returns the embed code, and the tenant works at once", async () => {
  const r = await api("POST", "/tenants", { ...form, interakt_api_key: `Basic ${INTERAKT_KEY}` });
  assert.equal(r.status, 201, JSON.stringify(r.json));
  assert.equal(r.json.whatsapp, "own");
  assert.equal(getSecret("localhost", "interaktApiKey"), INTERAKT_KEY, "saved without the Basic prefix");
  assert.ok(!JSON.stringify(r.json).includes(INTERAKT_KEY), "the Interakt key is never sent back");
  assert.ok(!fs.readFileSync(tenantPath("localhost", "secrets.json"), "utf8").includes(INTERAKT_KEY), "stored encrypted");
  assert.equal(r.json.id, "localhost", "saved under the website domain, not the name");
  const t = getTenant("localhost");
  const key = t.publicKey;
  const code = r.json.embedCode;
  assert.match(code, /window\.MonogramConfig = \{/);
  assert.ok(code.includes(`tenantKey: "${key}"`));
  assert.ok(code.includes(`tenantUrl: "${SITE}"`), "redirect followed to the real address");
  assert.ok(code.includes('monogramUrl: "https://monogram.test"'));
  assert.ok(code.includes('<script src="https://monogram.test/v1/monogram.js" async></script>'));
  assert.equal(t.name, "Gamma Traders");
  assert.equal(t.assistant.color, "#2255aa", "brand colour from theme-color");
  assert.equal(t.assistant.contactUrl, `${SITE}/reach-us`, "contact page found");
  assert.equal(t.visitor.mode, "required_otp", "same sign-in as compubrain.com");
  assert.ok(fakeDb.statements.some((q) => q.startsWith("CREATE TABLE IF NOT EXISTS `chatbot`")), "table created");
  assert.deepEqual([r.json.leadDb.server, r.json.leadDb.username, r.json.leadDb.database, r.json.leadDb.table], ["db.gamma.example", "gamma", "gamma_leads", "chatbot"]);
  assert.ok(!JSON.stringify(r.json).includes("db-secret-pass"), "the DB password is never sent back");
  assert.equal(t.crawl.timezone, "Asia/Kolkata");
  assert.equal(resolveRequest(key, SITE).tenant.id, "localhost");
  assert.equal(resolveRequest(key, "https://alpha.example").error, 403);
  assert.equal((await api("POST", "/tenants", { ...form, name: "Gamma Again" })).json.field, "websiteUrl", "same site twice");
  const list = await api("GET", "/tenants");
  assert.ok(list.json.tenants.some((x) => x.id === "localhost"));
  assert.ok(!JSON.stringify(list.json).includes(key), "the list doesn't need keys");
});

test("the tenant's own Interakt key is used for its WhatsApp messages, and can be kept, changed or removed", async () => {
  let seenAuth = "";
  const stub = await new Promise((r) => {
    const s = http.createServer((req, res) => { seenAuth = req.headers.authorization; res.writeHead(200, { "Content-Type": "application/json" }); res.end('{"result":true}'); });
    s.listen(0, "127.0.0.1", () => r(s));
  });
  const prev = process.env.INTERAKT_ENDPOINT;
  process.env.INTERAKT_ENDPOINT = `http://127.0.0.1:${stub.address().port}/`; // local stub, not Interakt
  try {
    const r = await interaktTemplate(getTenant("localhost"), "919876543210", { name: "otp_verification", languageCode: "en", bodyValues: ["123456"] });
    assert.ok(r.ok);
    assert.equal(seenAuth, `Basic ${INTERAKT_KEY}`);
    // A tenant without its own key falls back to our platform key from .env (INTERAKT_API_KEY).
    process.env.INTERAKT_API_KEY = "cGxhdGZvcm0ta2V5LWZyb20tZW52LWZpbGU=";
    assert.equal((await api("PUT", "/tenants/localhost", { websiteUrl: SITE, businessName: "Gamma Traders", interakt_remove: true })).json.whatsapp, "platform");
    assert.ok((await interaktTemplate(getTenant("localhost"), "919876543210", { name: "otp_verification", languageCode: "en", bodyValues: ["123456"] })).ok);
    assert.equal(seenAuth, "Basic cGxhdGZvcm0ta2V5LWZyb20tZW52LWZpbGU=", "platform key used");
    await api("PUT", "/tenants/localhost", { websiteUrl: SITE, businessName: "Gamma Traders", interakt_api_key: INTERAKT_KEY });
    assert.ok((await interaktTemplate(getTenant("localhost"), "919876543210", { name: "otp_verification", languageCode: "en", bodyValues: ["123456"] })).ok);
    assert.equal(seenAuth, `Basic ${INTERAKT_KEY}`, "the tenant's own key wins over the platform key");
  } finally {
    delete process.env.INTERAKT_API_KEY;
    process.env.INTERAKT_ENDPOINT = prev ?? "";
    if (prev === undefined) delete process.env.INTERAKT_ENDPOINT;
    stub.close();
  }
  const base = { websiteUrl: SITE, businessName: "Gamma Traders" };
  assert.equal((await api("PUT", "/tenants/localhost", { ...base, interakt_api_key: "" })).json.whatsapp, "own", "blank keeps the saved key");
  assert.equal(getSecret("localhost", "interaktApiKey"), INTERAKT_KEY);
  assert.equal((await api("PUT", "/tenants/localhost", { ...base, interakt_api_key: "bad key" })).json.field, "interakt_api_key");
  await api("PUT", "/tenants/localhost", { ...base, interakt_api_key: "bmV3LWtleS1mb3ItZ2FtbWEtdHJhZGVycw==" });
  assert.equal(getSecret("localhost", "interaktApiKey"), "bmV3LWtleS1mb3ItZ2FtbWEtdHJhZGVycw==");
  assert.equal((await api("PUT", "/tenants/localhost", { ...base, interakt_remove: true })).json.whatsapp, "platform");
  assert.equal(getSecret("localhost", "interaktApiKey"), "");
  await api("PUT", "/tenants/localhost", { ...base, interakt_api_key: INTERAKT_KEY });
  const actions = readLines(platformPath("audit.jsonl")).filter((a) => a.command === "tenant:interakt-key");
  assert.deepEqual(actions.map((a) => a.action), ["set", "remove", "set", "set", "remove", "set"]);
  assert.ok(!JSON.stringify(actions).includes(INTERAKT_KEY), "the audit log never holds the key");
});

test("edit, crawl request, pause and key rotation", async () => {
  const before = getTenant("localhost").publicKey;
  const ed = await api("PUT", "/tenants/localhost", { websiteUrl: SITE, businessName: "Gamma Traders LLC", mode: "required_otp", timezone: "Asia/Dubai", alertNumbers: "+919800000000", alertTemplate: "compubrain_new_web2", contactEmail: "meera@gamma.example" });
  assert.equal(ed.status, 200);
  assert.equal(getTenant("localhost").name, "Gamma Traders LLC");
  assert.equal(getTenant("localhost").crawl.timezone, "Asia/Dubai");
  fakeDb.down = true; // unchanged DB details aren't re-tested, so settings still save during a DB outage
  assert.equal((await api("PUT", "/tenants/localhost", { websiteUrl: SITE, businessName: "Gamma Traders LLC", db_server: "db.gamma.example", db_username: "gamma", db_database: "gamma_leads" })).status, 200);
  assert.equal((await api("PUT", "/tenants/localhost", { websiteUrl: SITE, businessName: "Gamma Traders LLC", db_server: "db2.gamma.example", db_username: "gamma", db_database: "gamma_leads" })).json.field, "db_server", "a changed DB is tested");
  fakeDb.down = false;
  assert.equal((await api("PUT", "/tenants/localhost", { websiteUrl: SITE, businessName: "X Y", contactEmail: "bad" })).json.field, "contactEmail");
  assert.equal(getTenant("localhost").publicKey, before, "editing keeps the key");
  assert.equal((await api("POST", "/tenants/localhost/crawl")).status, 200);
  assert.ok(crawlRequested("localhost"));
  await api("POST", "/tenants/localhost/pause");
  assert.equal(resolveRequest(before, SITE).error, 423);
  await api("POST", "/tenants/localhost/resume");
  const rot = await api("POST", "/tenants/localhost/rotate-key");
  assert.notEqual(getTenant("localhost").publicKey, before);
  assert.ok(rot.json.embedCode.includes(getTenant("localhost").publicKey));
  assert.equal(resolveRequest(before, SITE).error, 403, "old key stops working");
  assert.equal((await api("GET", "/tenants/nope")).status, 404);
  const actions = readLines(platformPath("audit.jsonl")).filter((a) => a.tenant === "localhost").map((a) => a.command);
  for (const c of ["tenant:register", "tenant:update", "crawl:request", "tenant:pause", "tenant:resume", "tenant:rotate-key"]) assert.ok(actions.includes(c), c);
});

test("sign-in takes only email and password", async () => {
  resetRateLimits();
  await addStaff("second@compubrain.com", "another long password");
  const r = await api("POST", "/login", { email: "second@compubrain.com", password: "another long password" }, { auth: false });
  assert.equal(r.status, 200);
  const bad = await api("POST", "/login", { email: "nobody@compubrain.com", password: "another long password" }, { auth: false });
  assert.equal(bad.json.error, "Wrong email or password.", "same message for unknown emails");
});

test("sign-in attempts are rate limited", async () => {
  resetRateLimits();
  let last;
  for (let i = 0; i < 7; i++) last = await api("POST", "/login", { email: "ops@compubrain.com", password: `nope-${i}-xxxxxxx` }, { auth: false });
  assert.equal(last.status, 429);
});

test("the admin login comes from .env and follows it on restart", async () => {
  assert.equal((await syncEnvAdmin({})).status, "unset");
  const short = await syncEnvAdmin({ ADMIN_EMAIL: "boss@compubrain.test", ADMIN_PASSWORD: "abc12" });
  assert.equal(short.status, "error");
  assert.match(short.error, /at least 6 characters \(it has 5\)/);
  assert.equal(await checkLogin("boss@compubrain.test", "abc12"), null, "a too-short password is not applied");
  assert.equal((await syncEnvAdmin({ ADMIN_EMAIL: "boss@compubrain.test" })).status, "error");
  assert.equal((await syncEnvAdmin({ ADMIN_EMAIL: "Boss@CompuBrain.test", ADMIN_PASSWORD: "first-long-password" })).status, "ok");
  assert.equal(await checkLogin("boss@compubrain.test", "first-long-password"), "boss@compubrain.test");
  assert.equal((await syncEnvAdmin({ ADMIN_EMAIL: "boss@compubrain.test", ADMIN_PASSWORD: "first-long-password" })).status, "unchanged");
  await syncEnvAdmin({ ADMIN_EMAIL: "boss@compubrain.test", ADMIN_PASSWORD: "second-long-password" });
  assert.equal(await checkLogin("boss@compubrain.test", "first-long-password"), null, "the old password stops working");
  assert.equal(await checkLogin("boss@compubrain.test", "second-long-password"), "boss@compubrain.test");
  await syncEnvAdmin({ ADMIN_EMAIL: "chief@compubrain.test", ADMIN_PASSWORD: "second-long-password" });
  assert.equal(await checkLogin("boss@compubrain.test", "second-long-password"), null, "a replaced .env admin loses access");
  assert.ok(listStaff().some((x) => x.email === "chief@compubrain.test" && x.fromEnv));
  assert.ok(listStaff().some((x) => !x.fromEnv), "accounts added with the CLI are kept");
  const res = await fetch(`${BASE}/admin/api/login`, { method: "POST", headers: { "X-Requested-With": "monogram-admin", "Content-Type": "application/json", Origin: BASE }, body: JSON.stringify({ email: "chief@compubrain.test", password: "second-long-password" }) });
  assert.equal(res.status, 200, "the .env admin can sign in to the panel");
});

test("tenant ids are website domains and can't point outside the tenant's folder", async () => {
  const { isTenantId, tenantDir } = await import("../lib/store.js");
  for (const ok of ["rajoo.com", "compubrain.com", "shop.example.co.in", "xn--80ak6aa92e.com", "acme", "gamma-traders"]) assert.ok(isTenantId(ok), ok);
  for (const bad of ["../x", "a..b", ".com", "com.", "-a.com", "a-.com", "Rajoo.com", "a/b", "a\\b", "a b.com", "a", "x".repeat(101)]) assert.ok(!isTenantId(bad), bad);
  assert.ok(tenantDir("rajoo.com").endsWith("/tenants/rajoo.com"));
});

test("renaming a tenant moves its data and re-encrypts its secrets under the new id", async () => {
  const { renameTenant } = await import("../lib/tenant-admin.js");
  const before = getTenant("localhost");
  const leadDbBefore = getSecret("localhost", "leadDb");
  await renameTenant("localhost", "gamma.example", "test");
  assert.equal(getTenant("localhost"), null);
  const t = getTenant("gamma.example");
  assert.equal(t.publicKey, before.publicKey, "the embed key is unchanged");
  assert.equal(getSecret("gamma.example", "interaktApiKey"), INTERAKT_KEY);
  assert.equal(getSecret("gamma.example", "leadDb"), leadDbBefore);
  assert.ok(fs.existsSync(tenantPath("gamma.example", "leads.json")) || fs.existsSync(tenantPath("gamma.example", "secrets.json")));
  assert.equal(resolveRequest(t.publicKey, SITE).tenant.id, "gamma.example");
  await assert.rejects(renameTenant("gamma.example", "alpha", "test"), /already in use/);
  await assert.rejects(renameTenant("gamma.example", "../evil", "test"), /not a valid tenant ID/);
});

test("deleting a tenant removes it and everything stored for it, and the domain can be registered again", async () => {
  const { appendLine, tenantDir } = await import("../lib/store.js");
  const { KNOWLEDGE_DIR } = await import("../lib/config.js");
  const t = getTenant("gamma.example");
  fs.mkdirSync(`${KNOWLEDGE_DIR}/gamma.example`, { recursive: true });
  fs.writeFileSync(`${KNOWLEDGE_DIR}/gamma.example/facts.md`, "Gamma facts");
  assert.ok(fs.existsSync(tenantDir("gamma.example")));
  const wrong = await api("DELETE", "/tenants/gamma.example", { confirm: "gamma" });
  assert.equal(wrong.status, 422);
  assert.equal(wrong.json.field, "confirm", "must type the domain to confirm");
  assert.ok(getTenant("gamma.example"), "nothing deleted without the right confirmation");
  const blocked = await api("DELETE", "/tenants/gamma.example", { confirm: "gamma.example" }, { headers: { "X-Requested-With": "" } });
  assert.equal(blocked.status, 403, "cross-site delete refused");
  const del = await api("DELETE", "/tenants/gamma.example", { confirm: "GAMMA.example " });
  assert.equal(del.status, 200, JSON.stringify(del.json));
  assert.equal(getTenant("gamma.example"), null);
  assert.ok(!fs.existsSync(tenantDir("gamma.example")), "data folder removed");
  assert.ok(!fs.existsSync(`${KNOWLEDGE_DIR}/gamma.example`), "knowledge folder removed");
  assert.equal(resolveRequest(t.publicKey, SITE).error, 403, "the embed key stops working");
  assert.equal((await api("GET", "/tenants/gamma.example")).status, 404);
  await assert.rejects(appendLine(`${tenantDir("gamma.example")}/transcripts/late.jsonl`, { late: true }), /deleted/, "a chat still running can't re-create the folder");
  assert.ok(!fs.existsSync(tenantDir("gamma.example")));
  assert.ok(readLines(platformPath("audit.jsonl")).some((a) => a.command === "tenant:delete" && a.tenant === "gamma.example" && a.actor), "audited");
  assert.equal((await api("DELETE", "/tenants/gamma.example", { confirm: "gamma.example" })).status, 422, "already gone");
  const again = await api("POST", "/tenants", form);
  assert.equal(again.status, 201, "the same website can be registered again");
  assert.notEqual(again.json.publicKey, t.publicKey, "with a new key");
  assert.equal(again.json.leads, 0, "and none of the old data");
});

test("the site root opens the admin panel, but stays hidden from addresses not on ADMIN_ALLOWED_IPS", async () => {
  const r = await fetch(`${BASE}/`, { redirect: "manual" });
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("location"), "/admin");
  process.env.ADMIN_ALLOWED_IPS = "203.0.113.9";
  try {
    assert.equal((await fetch(`${BASE}/`, { redirect: "manual" })).status, 404);
    assert.equal((await fetch(`${BASE}/admin`, { redirect: "manual" })).status, 404);
  } finally {
    delete process.env.ADMIN_ALLOWED_IPS;
  }
});

test("a tenant can have other websites (subdomains or sections), and no two tenants share one", async () => {
  const base = { websiteUrl: SITE, businessName: "Gamma Traders LLC", mode: "required_otp", timezone: "Asia/Dubai" };
  const r = await api("PUT", "/tenants/localhost", { ...base, sites: "pay.gamma.example\nhttps://www.gamma.example/blog/\nhttps://pay.gamma.example/" });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const t = getTenant("localhost");
  assert.deepEqual(t.sites, ["https://pay.gamma.example/", "https://www.gamma.example/blog"], "normalised, duplicates dropped");
  assert.ok(t.crawl.domains.includes("pay.gamma.example"), "a subdomain is crawled whole");
  assert.deepEqual(t.crawl.paths, [{ host: "gamma.example", path: "/blog" }], "a section only within its path");
  for (const o of ["https://pay.gamma.example", "https://gamma.example", "https://www.gamma.example"]) assert.ok(t.allowedOrigins.includes(o), o);
  assert.equal(resolveRequest(t.publicKey, "https://pay.gamma.example").tenant.id, "localhost", "the same embed code works there");
  assert.equal(r.json.form.sites, "https://pay.gamma.example/\nhttps://www.gamma.example/blog");
  assert.equal((await api("PUT", "/tenants/localhost", { ...base, sites: "not a url" })).json.field, "sites");
  assert.equal((await api("PUT", "/tenants/localhost", { ...base, sites: "ftp://x.example" })).json.field, "sites");

  const other = (url, sites = []) => normalizeTenant("other.example", { name: "O", publicKey: "pk_otherOOOOOOOOOOOOOOOOOOOOOOOO", tenantUrl: url, sites });
  const all = { localhost: t };
  assert.match(siteConflict(all, "other.example", other("https://pay.gamma.example")), /already part of localhost/, "same subdomain");
  assert.match(siteConflict(all, "other.example", other("https://gamma.example/blog/2024")), /already part of localhost/, "inside another tenant's section");
  assert.equal(siteConflict(all, "other.example", other("https://gamma.example/shop")), "", "a different section of the same host is fine");
  assert.equal(siteConflict(all, "other.example", other("https://other.example")), "");

  assert.equal((await api("PUT", "/tenants/localhost", { ...base, sites: "" })).status, 200);
  assert.deepEqual(getTenant("localhost").sites, [], "sites can be removed");
  assert.equal(resolveRequest(t.publicKey, "https://pay.gamma.example").error, 403, "and the widget stops working there");
});

test("team alert numbers can be entered at registration, and need the tenant's own Interakt key", async () => {
  const f = { websiteUrl: "http://127.0.0.1:1", name: "Alerts Co", ...DB };
  let r = await api("POST", "/tenants", { ...f, alertNumbers: "+91 98000 00001", alertTemplate: "team_lead_alert" });
  assert.equal(r.status, 422);
  assert.equal(r.json.field, "interakt_api_key", "numbers without an Interakt key are refused");
  r = await api("POST", "/tenants", { ...f, alertNumbers: "+91 98000 00001", interakt_api_key: INTERAKT_KEY });
  assert.equal(r.json.field, "alertTemplate", "numbers need the template name");
  r = await api("POST", "/tenants", { ...f, alertNumbers: "12345", alertTemplate: "x_y", interakt_api_key: INTERAKT_KEY });
  assert.equal(r.json.field, "alertNumbers", "bad number");

  // On an existing tenant: the saved key can't be removed while alert numbers are set.
  const base = { websiteUrl: SITE, businessName: "Gamma Traders LLC", alertNumbers: "+919800000000\n98000 00002", alertTemplate: "team_lead_alert" };
  assert.equal((await api("PUT", "/tenants/localhost", { ...base, interakt_remove: true })).json.field, "interakt_api_key", "numbers without a key are refused on edit too");
  const saved = await api("PUT", "/tenants/localhost", { ...base, interakt_api_key: INTERAKT_KEY });
  assert.equal(saved.status, 200, JSON.stringify(saved.json));
  assert.deepEqual(getTenant("localhost").notify.numbers, ["+919800000000", "+919800000002"]);
  const commas = await api("PUT", "/tenants/localhost", { ...base, alertNumbers: "+91 98000 00001, 8800000002,+919800000001", interakt_api_key: INTERAKT_KEY });
  assert.deepEqual(getTenant("localhost").notify.numbers, ["+919800000001", "+918800000002"], "comma-separated, spaces allowed, duplicates dropped");
  assert.equal(commas.json.form.alertNumbers, "+919800000001, +918800000002", "shown comma-separated in the form");
  assert.equal((await api("PUT", "/tenants/localhost", base)).status, 200, "a blank key field keeps the saved key");
  assert.equal((await api("PUT", "/tenants/localhost", { ...base, interakt_remove: true })).json.field, "interakt_api_key", "the key can't be removed while numbers are set");
  const off = await api("PUT", "/tenants/localhost", { websiteUrl: SITE, businessName: "Gamma Traders LLC", interakt_remove: true });
  assert.equal(off.status, 200, "no numbers: the key may go");
  assert.deepEqual(getTenant("localhost").notify.numbers, [], "no numbers, no alerts");
  await api("PUT", "/tenants/localhost", { websiteUrl: SITE, businessName: "Gamma Traders LLC", interakt_api_key: INTERAKT_KEY });
});

test("Digidend is built in: no URL field, shown on the tenant page", async () => {
  const r = await api("GET", "/tenants/localhost");
  assert.equal(r.json.digidend, "", "switched off in tests (DIGIDEND_BASE is empty)");
  process.env.DIGIDEND_BASE = "https://demo.compubrain.com:3003/api/submitform/";
  try {
    assert.equal((await api("GET", "/tenants/localhost")).json.digidend, "https://demo.compubrain.com:3003/api/submitform/localhost");
  } finally {
    process.env.DIGIDEND_BASE = "";
  }
  assert.ok(!("leadWebhookUrl" in r.json.form), "no webhook field in the form");
});

test("Check database shows where leads go and the newest rows of table chatbot", async () => {
  const r = await api("POST", "/tenants/localhost/db-check");
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal(r.json.ok, true);
  assert.match(r.json.where, /gamma@db\.gamma\.example \/ gamma_leads \/ table chatbot/);
  assert.equal(typeof r.json.rows, "number");
  assert.ok(!JSON.stringify(r.json).includes("db-secret-pass"), "never shows the password");
  fakeDb.down = true;
  const down = await api("POST", "/tenants/localhost/db-check");
  fakeDb.down = false;
  assert.equal(down.json.ok, false);
  assert.match(down.json.error, /couldn't reach the database server/);
  assert.ok(readLines(platformPath("audit.jsonl")).some((a) => a.command === "leads:db-check"), "recorded in the audit log");
});
