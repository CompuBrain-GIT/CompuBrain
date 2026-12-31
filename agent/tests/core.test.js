import { CANARY, ALPHA_KEY, BETA_KEY } from "./_env.js";
import test from "node:test";
import assert from "node:assert/strict";
import { resolveRequest, getTenant, publicConfig, embedSnippet, normalizeTenant } from "../lib/tenants.js";
import { issueToken, verifyToken } from "../lib/tokens.js";
import { sendOtp, verifyOtp, normalizePhone, resetOtpState } from "../lib/otp.js";
import { setTestOtpSender } from "../lib/whatsapp.js";
import { resetRateLimits } from "../lib/ratelimit.js";
import { slotMinute, crawlDue, localParts } from "../lib/schedule.js";
import { buildPrompt } from "../lib/prompt.js";
import { setSecret, getSecret } from "../lib/secrets.js";
import { tenantPath, assertTenantId } from "../lib/store.js";
import { parseRobots, robotsAllows } from "../lib/robots.js";
import { stripBoilerplate, extract } from "../lib/extract.js";

test("a request is matched to a tenant only by key AND an allowed origin", () => {
  assert.equal(resolveRequest(ALPHA_KEY, "https://alpha.example").tenant.id, "alpha");
  assert.equal(resolveRequest(ALPHA_KEY, "https://beta.example").error, 403, "alpha's key from beta's site");
  assert.equal(resolveRequest(BETA_KEY, "https://alpha.example").error, 403, "beta's key from alpha's site");
  assert.equal(resolveRequest(BETA_KEY, "https://www.beta.example").tenant.id, "beta");
  assert.equal(resolveRequest(ALPHA_KEY, undefined).error, 403, "no Origin header");
  assert.equal(resolveRequest("pk_doesNotExistXXXXXXXXXXXXXXXX", "https://alpha.example").error, 403);
  assert.equal(resolveRequest("compubrain", "https://alpha.example").error, 403, "slugs are not keys");
});

test("public config and embed code expose nothing secret and point at the tenant's own endpoints", () => {
  const t = getTenant("beta");
  const cfg = publicConfig(t);
  assert.match(cfg.endpoints.chat, new RegExp(`/v1/t/${BETA_KEY}/chat$`));
  assert.ok(!JSON.stringify(cfg).includes("legacy"));
  assert.ok(!JSON.stringify(cfg).includes("notify"));
  const snippet = embedSnippet(t);
  assert.match(snippet, /tenantKey: "pk_beta/);
  assert.match(snippet, /tenantUrl: "https:\/\/beta\.example"/);
  assert.match(snippet, /monogramUrl: "https:\/\/monogram\.test"/);
});

test("tenant validation rejects bad entries", () => {
  assert.throws(() => normalizeTenant("Bad Id", { name: "x", publicKey: ALPHA_KEY, tenantUrl: "https://x.com" }), /id must be/);
  assert.throws(() => normalizeTenant("ok", { name: "x", publicKey: "nope", tenantUrl: "https://x.com" }), /publicKey/);
  assert.throws(() => normalizeTenant("ok", { name: "x", publicKey: ALPHA_KEY, tenantUrl: "ftp://x.com" }), /tenantUrl/);
  assert.throws(() => normalizeTenant("ok", { name: "x", publicKey: ALPHA_KEY, tenantUrl: "https://x.com", visitor: { mode: "maybe" } }), /visitor.mode/);
  assert.throws(() => assertTenantId("../beta"));
  assert.throws(() => tenantPath("alpha", ".."));
  assert.throws(() => tenantPath("alpha", "a/b"));
});

test("tokens are bound to the tenant that issued them", () => {
  const alpha = getTenant("alpha"), beta = getTenant("beta");
  const { token } = issueToken(beta, { leadId: "lead-1", name: "Asha" });
  assert.equal(verifyToken(beta, token).lid, "lead-1");
  assert.equal(verifyToken(alpha, token), null, "beta's token must not work for alpha");
  const [p, s] = token.split(".");
  const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(p, "base64url")), tid: "alpha" })).toString("base64url");
  assert.equal(verifyToken(alpha, `${forged}.${s}`), null, "changing tid breaks the signature");
  assert.equal(verifyToken(beta, `${p}.${s.slice(0, -2)}AA`), null, "tampered signature");
  assert.equal(verifyToken(beta, token, Date.now() + 5 * 3600_000), null, "expired after tokenHours");
  assert.equal(verifyToken({ ...beta, tokenEpoch: Math.floor(Date.now() / 1000) + 10 }, token), null, "revoked by tokenEpoch");
});

test("OTP is generated and checked by the backend, separately per tenant", async () => {
  resetOtpState();
  resetRateLimits();
  const codes = {};
  setTestOtpSender((tenant, digits, code) => { codes[`${tenant.id}:${digits}`] = code; });
  const beta = getTenant("beta");
  const other = { ...beta, id: "gamma", visitor: { ...beta.visitor } };
  const phone = normalizePhone("98765 43210", "91");
  assert.equal(phone, "919876543210");
  await sendOtp(beta, { phone, ip: "1.1.1.1" });
  await sendOtp(other, { phone, ip: "1.1.1.1" });
  const betaCode = codes[`beta:${phone}`], gammaCode = codes[`gamma:${phone}`];
  assert.match(betaCode, /^\d{6}$/);
  if (betaCode !== gammaCode) assert.throws(() => verifyOtp(other, { phone, code: betaCode }), /doesn't match/, "beta's code doesn't verify gamma");
  assert.equal(verifyOtp(beta, { phone, code: betaCode }), true);
  assert.throws(() => verifyOtp(beta, { phone, code: betaCode }), /Request a code/, "a code works once");
  await assert.rejects(sendOtp(other, { phone, ip: "1.1.1.1" }), /wait/, "30 s between codes");
  await assert.rejects(sendOtp(beta, { phone: "15551234567", ip: "1.1.1.1" }), /country/, "country allow-list");
});

test("five wrong codes cancel the code", async () => {
  resetOtpState();
  resetRateLimits();
  let code;
  setTestOtpSender((t, d, c) => { code = c; });
  const beta = getTenant("beta");
  const phone = "919811111111";
  await sendOtp(beta, { phone, ip: "2.2.2.2" });
  const wrong = code === "000000" ? "111111" : "000000";
  for (let i = 0; i < 4; i++) assert.throws(() => verifyOtp(beta, { phone, code: wrong }), /doesn't match/);
  assert.throws(() => verifyOtp(beta, { phone, code: wrong }), /Too many/);
  assert.throws(() => verifyOtp(beta, { phone, code }), /Request a code/);
});

test("each tenant's prompt contains only its own knowledge and pages", () => {
  for (const [id, other] of [["alpha", "beta"], ["beta", "alpha"]]) {
    const p = buildPrompt(getTenant(id), { history: [], question: "hello", lead: null, session: { turn: 1, maxQ: 20, askAt: 18, mode: "lead_form" } });
    const all = JSON.stringify(p);
    assert.ok(all.includes(`${CANARY[id]}-PINNED`) && all.includes(`${CANARY[id]}-PAGE`), `${id} sees its own data`);
    assert.ok(!all.includes(CANARY[other]), `${id} must never see ${other}'s data`);
    assert.ok(!/compubrain|75748|pay\.compubrain/i.test(all), "no CompuBrain facts in another tenant's prompt");
  }
});

test("secrets are encrypted per tenant and can't be read as another tenant's", async () => {
  await setSecret("alpha", "leadWebhookUrl", "https://hooks.alpha.example/x");
  assert.equal(getSecret("alpha", "leadWebhookUrl"), "https://hooks.alpha.example/x");
  assert.equal(getSecret("beta", "leadWebhookUrl"), "");
  const fs = await import("node:fs");
  const raw = fs.readFileSync(tenantPath("alpha", "secrets.json"), "utf8");
  assert.ok(!raw.includes("hooks.alpha"), "stored encrypted");
  fs.mkdirSync(tenantPath("beta"), { recursive: true });
  fs.writeFileSync(tenantPath("beta", "secrets.json"), raw);
  assert.throws(() => getSecret("beta", "leadWebhookUrl"), /could not be decrypted/, "copied ciphertext fails for another tenant");
});

test("nightly slots fall inside 23:00–23:59 in the tenant's time zone, once a day", () => {
  const t = getTenant("alpha");
  const slot = slotMinute("alpha");
  assert.ok(slot >= 0 && slot <= 59);
  const ids = Array.from({ length: 50 }, (_, i) => `tenant-${i}`);
  assert.ok(new Set(ids.map(slotMinute)).size > 25, "spread over the hour");
  // 23:slot in Asia/Kolkata = 17:30+slot UTC
  const at = new Date(Date.UTC(2026, 5, 10, 17, 30 + slot, 10));
  assert.equal(localParts(at, "Asia/Kolkata").hour, 23);
  const recent = { lastSuccessAt: new Date(at - 3600_000).toISOString(), lastScheduledDate: "2026-06-09" };
  assert.equal(crawlDue(t, recent, at), "nightly");
  assert.equal(crawlDue(t, { ...recent, lastScheduledDate: "2026-06-10" }, at), null, "not twice the same night");
  assert.equal(crawlDue(t, recent, new Date(at - 2 * 3600_000)), null, "not outside the window");
  assert.equal(crawlDue(t, {}, at), "first crawl");
  assert.equal(crawlDue(t, { lastSuccessAt: new Date(at - 50 * 3600_000).toISOString(), lastScheduledDate: "x" }, new Date(at - 5 * 3600_000)), "catch-up");
  assert.equal(crawlDue({ ...t, status: "paused" }, {}, at), null);
});

test("robots.txt rules and boilerplate removal", () => {
  const r = parseRobots("User-agent: *\nDisallow: /private\nAllow: /private/ok\n\nUser-agent: MonogramBot\nDisallow: /nobots\nCrawl-delay: 2", "MonogramBot");
  assert.equal(r.delay, 2);
  assert.equal(robotsAllows(r, "/nobots/x"), false);
  assert.equal(robotsAllows(r, "/private"), true, "our own group replaces the * group");
  const star = parseRobots("User-agent: *\nDisallow: /private\nAllow: /private/ok", "MonogramBot");
  assert.equal(robotsAllows(star, "/private/x"), false);
  assert.equal(robotsAllows(star, "/private/ok/1"), true);
  const pages = Array.from({ length: 8 }, (_, i) => ({ url: `u${i}`, text: `Unique content number ${i} here\nCall us today for a free consultation now` }));
  const { pages: out, removed } = stripBoilerplate(pages);
  assert.equal(removed, 7);
  assert.ok(out[0].text.includes("free consultation"), "kept once");
  assert.ok(!out[3].text.includes("free consultation"));
});

test("extraction falls back to the body when main content is tiny", () => {
  const html = `<html><head><title>Home</title></head><body><header class="header"><h1>We build websites</h1><p>${"Real hero content about our services. ".repeat(12)}</p></header><main><p>Hi</p></main><footer>foot</footer></body></html>`;
  const ex = extract(html, "https://x.example/");
  assert.ok(ex.text.includes("Real hero content"), "hero inside <header> is kept when <main> is nearly empty");
  assert.ok(!ex.text.includes("foot"));
});

test("the quality gate blocks a big drop on a real-sized site", async () => {
  const { qualityProblem } = await import("../lib/crawler.js");
  const prev = { pages: 100, chars: 200_000 };
  assert.match(qualityProblem({ pages: 60, fetched: 70, failed: 2, startFetched: true, totalChars: 150_000 }, prev), /fewer/);
  assert.match(qualityProblem({ pages: 95, fetched: 100, failed: 40, startFetched: true, totalChars: 190_000 }, prev), /failed/);
  assert.match(qualityProblem({ pages: 95, fetched: 100, failed: 1, startFetched: true, totalChars: 50_000 }, prev), /less/);
  assert.match(qualityProblem({ pages: 0, fetched: 1, failed: 0, startFetched: true, totalChars: 0 }, null), /No pages/);
  assert.equal(qualityProblem({ pages: 98, fetched: 100, failed: 1, startFetched: true, totalChars: 199_000 }, prev), "");
});
