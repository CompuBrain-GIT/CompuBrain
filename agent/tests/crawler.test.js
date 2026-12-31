import "./_env.js";
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import { isBlockedAddress, safeRequest } from "../lib/ssrf.js";
import { crawlTenant } from "../lib/crawler.js";
import { normalizeTenant } from "../lib/tenants.js";
import { readLiveSnapshot, readLivePointer, rollback } from "../lib/snapshots.js";
import { tenantPath, readLines } from "../lib/store.js";

test("private, loopback, link-local and metadata addresses are blocked", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.16.5.4", "192.168.1.1", "169.254.169.254", "0.0.0.0", "100.64.0.1", "::1", "::", "fe80::1", "fd00::1", "::ffff:127.0.0.1", "::ffff:7f00:1", "64:ff9b::a9fe:a9fe", "2002:7f00:1::1"]) {
    assert.equal(isBlockedAddress(ip), true, ip);
  }
  for (const ip of ["8.8.8.8", "1.1.1.1", "2606:4700:4700::1111", "65.0.39.16"]) assert.equal(isBlockedAddress(ip), false, ip);
});

test("safeRequest refuses internal targets", async () => {
  await assert.rejects(safeRequest("http://127.0.0.1/"), /not allowed/);
  await assert.rejects(safeRequest("http://169.254.169.254/latest/meta-data/"), /not allowed/);
  await assert.rejects(safeRequest("http://[::1]/"), /not allowed/);
  await assert.rejects(safeRequest("http://localhost/"), /private|reserved/);
  await assert.rejects(safeRequest("https://example.com:8443/"), /Port not allowed/);
  await assert.rejects(safeRequest("file:///etc/passwd"), /Protocol/);
  await assert.rejects(safeRequest("http://user:pw@example.com/"), /credentials/);
});

// A small website on 127.0.0.1 (allowPrivate is only for tests; production never sets it).
function site(routes) {
  const server = http.createServer((req, res) => {
    const r = routes[req.url];
    if (typeof r === "function") return r(req, res);
    if (!r) { res.writeHead(404); return res.end("nope"); }
    res.writeHead(r.status || 200, { "Content-Type": r.type || "text/html", ...(r.headers || {}) });
    res.end(r.body || "");
  });
  test.after(() => server.close());
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}
const page = (title, body, links = "") => `<html><head><title>${title}</title></head><body><nav>menu</nav><main><h1>${title}</h1><p>${body}</p>${links}</main><footer>Footer text</footer></body></html>`;
const long = (s) => `${s} `.repeat(30);

test("redirects to another host are blocked", async () => {
  const s = await site({ "/go": { status: 302, headers: { Location: "http://localhost:1/x" } } });
  const base = `http://127.0.0.1:${s.address().port}`;
  await assert.rejects(safeRequest(`${base}/go`, { allowPrivate: true, isAllowedUrl: (u) => u.hostname === "127.0.0.1" }), /Host not allowed: localhost/);
  s.close();
});

test("crawl → quality gate → carry-over → rollback", async () => {
  const routes = {
    "/robots.txt": { type: "text/plain", body: "User-agent: *\nDisallow: /secret" },
    "/sitemap.xml": { type: "application/xml", body: "" },
    "/": { body: page("Home", long("Welcome to the test company"), '<a href="/about">About</a><a href="/services">Services</a><a href="/secret">S</a><a href="/copy">Copy</a><a href="/pdf.pdf">PDF</a>') },
    "/about": { body: page("About", long("We have been around since 2006")) },
    "/services": { body: page("Services", long("Websites hosting and search marketing")) },
    "/copy": { body: page("About", long("We have been around since 2006")) },
    "/secret": { body: page("Secret", long("This must not be crawled")) },
  };
  const s = await site(routes);
  routes["/sitemap.xml"].body = "";
  const base = `http://127.0.0.1:${s.address().port}`;
  const tenant = normalizeTenant("crawlco", { name: "Crawl Co", publicKey: "pk_crawlCCCCCCCCCCCCCCCCCCCCCCCC", tenantUrl: base, crawl: { startUrls: [`${base}/`] } });
  const opts = { allowPrivate: true, retryDelayMs: 5, minDelayMs: 0 };

  const r1 = await crawlTenant(tenant, opts);
  assert.equal(r1.status, "succeeded", r1.reason);
  const snap1 = readLiveSnapshot("crawlco");
  const urls = snap1.pages.map((p) => new URL(p.url).pathname).sort();
  assert.deepEqual(urls, ["/", "/about", "/services"], "robots.txt respected, duplicate /copy and the PDF skipped");
  assert.ok(!JSON.stringify(snap1).includes("menu") && !JSON.stringify(snap1).includes("Footer text"), "site chrome removed");

  // One page now fails with 500: the crawl still succeeds and the page is carried over from the last snapshot.
  routes["/services"] = { status: 500, body: "oops" };
  const r2 = await crawlTenant(tenant, opts);
  assert.equal(r2.status, "succeeded", r2.reason);
  assert.equal(r2.carried, 1);
  assert.ok(readLiveSnapshot("crawlco").pages.some((p) => p.url.endsWith("/services") && p.missed === 1));

  // The whole site is down: the run is rejected and the previous snapshot stays live.
  const liveBefore = readLivePointer("crawlco").snapshotId;
  for (const k of ["/", "/about"]) routes[k] = { status: 503, body: "down" };
  const r3 = await crawlTenant(tenant, opts);
  assert.equal(r3.status, "rejected");
  assert.match(r3.reason, /start page/);
  assert.equal(readLivePointer("crawlco").snapshotId, liveBefore, "live snapshot unchanged");

  // A page that is really gone (404) is dropped, not carried.
  routes["/"] = { body: page("Home", long("Welcome to the test company"), '<a href="/about">About</a>') };
  routes["/about"] = { body: page("About", long("We have been around since 2006")) };
  routes["/services"] = undefined;
  const r4 = await crawlTenant(tenant, opts);
  assert.equal(r4.status, "succeeded", "the page-count gate only applies to sites with 5+ pages");
  assert.equal(r4.removed, 1);
  assert.ok(!readLiveSnapshot("crawlco").pages.some((p) => p.url.endsWith("/services")), "404 page removed");

  const back = await rollback("crawlco");
  assert.equal(readLivePointer("crawlco").snapshotId, back);
  assert.equal(readLines(tenantPath("crawlco", "crawl-runs.jsonl")).length, 4, "every run is reported");
  assert.ok(fs.existsSync(tenantPath("crawlco", "candidate.json")), "rejected crawl kept for inspection");
  s.close();
});

test("a second crawl of the same tenant waits for the first", async () => {
  const s = await site({ "/": (req, res) => setTimeout(() => { res.writeHead(200, { "Content-Type": "text/html" }); res.end(page("Slow", long("slow page"))); }, 300) });
  const base = `http://127.0.0.1:${s.address().port}`;
  const tenant = normalizeTenant("slowco", { name: "Slow", publicKey: "pk_slowSSSSSSSSSSSSSSSSSSSSSSSSS", tenantUrl: base, crawl: { startUrls: [`${base}/`], sitemaps: [`${base}/none.xml`] } });
  const [a, b] = await Promise.all([crawlTenant(tenant, { allowPrivate: true, minDelayMs: 0 }), crawlTenant(tenant, { allowPrivate: true, minDelayMs: 0 })]);
  assert.deepEqual([a.status, b.status].sort(), ["skipped", "succeeded"]);
  s.close();
});

test("other websites: a whole subdomain is crawled, a site given with a path only within that path", async () => {
  const main = await site({
    "/": { body: page("Main", long("Main company home page"), '<a href="/team">Team</a>') },
    "/team": { body: page("Team", long("Our team of experts")) },
  });
  const other = await site({
    "/": { body: page("Other root", long("Not part of the tenant"), '<a href="/blog">Blog</a>') },
    "/blog": { body: page("Blog", long("Latest articles from the blog"), '<a href="/blog/post-1">Post</a><a href="/blogger">X</a><a href="/">Home</a>') },
    "/blog/post-1": { body: page("Post one", long("First post on the blog")) },
    "/blogger": { body: page("Blogger", long("Outside the blog section")) },
  });
  const base = `http://127.0.0.1:${main.address().port}`;
  const blog = `http://localhost:${other.address().port}/blog`;
  const tenant = normalizeTenant("multico", { name: "Multi Co", publicKey: "pk_multiMMMMMMMMMMMMMMMMMMMMMMMM", tenantUrl: base, sites: [blog] });
  assert.deepEqual(tenant.crawl.paths, [{ host: "localhost", path: "/blog" }]);
  assert.ok(tenant.allowedOrigins.includes(new URL(blog).origin), "the widget may appear on the other site");
  const r = await crawlTenant(tenant, { allowPrivate: true, retryDelayMs: 5, minDelayMs: 0 });
  assert.equal(r.status, "succeeded", r.reason);
  const urls = readLiveSnapshot("multico").pages.map((p) => p.url).sort();
  assert.deepEqual(urls, [`${base}/`, `${base}/team`, blog, `${blog}/post-1`].sort(), "only /blog and below from the other host");
  main.close();
  other.close();
});
