// Crawls one tenant's website into a new snapshot. Never destructive:
// - only the tenant's own domains are fetched, through the SSRF-safe client (every redirect re-checked);
// - robots.txt and Crawl-delay are respected, requests are paced and retried with backoff;
// - the result must pass a quality gate before it becomes live; otherwise the previous snapshot stays live;
// - pages that briefly fail are carried over from the previous snapshot for up to MAX_MISSED runs.
import crypto from "node:crypto";
import dns from "node:dns/promises";
import { safeRequest, isBlockedAddress, BlockedRequestError } from "./ssrf.js";
import { parseRobots, robotsAllows } from "./robots.js";
import { extract, stripBoilerplate } from "./extract.js";
import { newSnapshotId, readLiveSnapshot, writeSnapshot, setLive, pruneSnapshots } from "./snapshots.js";
import { appendLine, tenantPath, tryLock, writeJsonAtomic } from "./store.js";
import { log } from "./log.js";

const MAX_MISSED = 3;
const SKIP_EXT = /\.(pdf|jpe?g|png|gif|svg|webp|avif|zip|rar|gz|mp4|mp3|wav|mov|docx?|xlsx?|pptx?|css|js|mjs|json|xml|ico|woff2?|ttf|eot)(\?|$)/i;
const BOT_TOKEN = "MonogramBot";
const DEFAULT_UA = process.env.CRAWL_USER_AGENT || `${BOT_TOKEN}/2.0 (+${(process.env.PUBLIC_URL || "https://agent.compubrain.net.in").replace(/\/+$/, "")}/bot)`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hostKey = (h) => h.toLowerCase().replace(/^www\./, "");
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");

/** Quality gate: returns a reason string when the new crawl must not replace the live one. */
export function qualityProblem({ pages, fetched, failed, startFetched, totalChars }, prev) {
  if (!startFetched) return "The start page could not be fetched.";
  if (pages === 0) return "No pages with content were found.";
  if (fetched >= 10 && failed / fetched > 0.3) return `${failed} of ${fetched} requests failed (over 30%).`;
  if (prev && prev.pages >= 5 && pages < prev.pages * 0.7) return `Only ${pages} pages, down from ${prev.pages} (over 30% fewer).`;
  if (prev && prev.chars >= 5000 && totalChars < prev.chars * 0.5) return `Total text fell from ${prev.chars} to ${totalChars} characters (over 50% less).`;
  return "";
}

async function makeRenderer({ userAgent, isAllowedUrl, allowPrivate }) {
  let pw;
  try {
    pw = await import("playwright");
  } catch {
    log.warn("crawl.render is on but Playwright is not installed (npm i playwright && npx playwright install chromium)");
    return null;
  }
  const browser = await pw.chromium.launch();
  const ctx = await browser.newContext({ userAgent, javaScriptEnabled: true });
  await ctx.route("**/*", async (route) => {
    const req = route.request();
    try {
      const u = new URL(req.url());
      if (!/^https?:$/.test(u.protocol)) return route.abort();
      if (["image", "media", "font"].includes(req.resourceType())) return route.abort();
      if (req.isNavigationRequest() && req.frame() === ctx.pages()[0]?.mainFrame() && !isAllowedUrl(u)) return route.abort();
      if (!allowPrivate) {
        const addrs = await dns.lookup(u.hostname, { all: true });
        if (addrs.some((a) => isBlockedAddress(a.address))) return route.abort();
      }
      return route.continue();
    } catch {
      return route.abort();
    }
  });
  return {
    async render(url) {
      const page = await ctx.newPage();
      try {
        await page.goto(url, { waitUntil: "networkidle", timeout: 30_000 });
        if (!isAllowedUrl(new URL(page.url()))) throw new BlockedRequestError("Rendered page left the allowed domains");
        return await page.content();
      } finally {
        await page.close();
      }
    },
    close: () => browser.close(),
  };
}

/**
 * Crawl a tenant. Options: force (skip the quality gate), allowPrivate (tests/local only), retryDelayMs,
 * minDelayMs, budgetMs, concurrency. Resolves the run report (also appended to crawl-runs.jsonl).
 */
export async function crawlTenant(tenant, opts = {}) {
  const tid = tenant.id;
  const release = await tryLock(tenantPath(tid, "crawl"), 2 * 3600_000);
  if (!release) return { tenant: tid, status: "skipped", reason: "Another crawl of this tenant is already running." };
  const startedAt = new Date();
  const runId = newSnapshotId(startedAt);
  let report;
  try {
    report = await runCrawl(tenant, runId, startedAt, opts);
  } catch (e) {
    report = { tenant: tid, runId, status: "failed", startedAt: startedAt.toISOString(), finishedAt: new Date().toISOString(), reason: e.message };
  } finally {
    await release();
  }
  await appendLine(tenantPath(tid, "crawl-runs.jsonl"), report);
  log[report.status === "succeeded" ? "info" : "warn"]("crawl finished", { tenant: tid, status: report.status, pages: report.pages, reason: report.reason });
  return report;
}

async function runCrawl(tenant, runId, startedAt, opts) {
  const tid = tenant.id;
  const c = tenant.crawl;
  const allowPrivate = !!opts.allowPrivate;
  const domains = new Set(c.domains.map(hostKey));
  // Sites given with a path ("example.com/blog") add only that section of their host.
  const sections = (c.paths || []).map((p) => ({ host: hostKey(p.host), path: p.path }));
  const inSection = (u) => sections.some((x) => x.host === hostKey(u.hostname) && (u.pathname === x.path || u.pathname.startsWith(x.path + "/") || u.pathname === x.path + "/"));
  const isAllowedUrl = (u) => domains.has(hostKey(u.hostname)) || inSection(u);
  // Fetching (robots.txt, sitemap.xml, redirects) is checked per host; which pages are kept is checked per path.
  const hostAllowed = (u) => domains.has(hostKey(u.hostname)) || sections.some((x) => x.host === hostKey(u.hostname));
  const userAgent = c.userAgent || DEFAULT_UA;
  const headers = { "User-Agent": userAgent, Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5" };
  const retryDelayMs = opts.retryDelayMs ?? 1000;
  const minDelayMs = opts.minDelayMs ?? 300;
  const deadline = Date.now() + (opts.budgetMs ?? 25 * 60_000);
  const concurrency = opts.concurrency ?? 2;
  const errors = [];
  const note = (url, msg) => { if (errors.length < 50) errors.push({ url, error: String(msg).slice(0, 200) }); };

  async function get(url, { accept } = {}) {
    let lastErr;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const r = await safeRequest(url, { headers: accept ? { ...headers, Accept: accept } : headers, isAllowedUrl: hostAllowed, allowPrivate, timeoutMs: 20_000 });
        if (r.status === 429 || r.status >= 500) {
          lastErr = new Error(`HTTP ${r.status}`);
          lastErr.status = r.status;
          const ra = Number(r.headers["retry-after"]);
          await sleep(Number.isFinite(ra) && ra > 0 ? Math.min(ra, 30) * 1000 : retryDelayMs * 3 ** attempt);
          continue;
        }
        return r;
      } catch (e) {
        if (e.code === "BLOCKED" || e.code === "TOO_LARGE") throw e;
        lastErr = e;
        await sleep(retryDelayMs * 3 ** attempt);
      }
    }
    throw lastErr;
  }

  // robots.txt per origin
  const robotsByOrigin = new Map();
  async function robotsFor(u) {
    if (robotsByOrigin.has(u.origin)) return robotsByOrigin.get(u.origin);
    let robots = { rules: [], delay: 0 };
    try {
      const r = await get(`${u.origin}/robots.txt`, { accept: "text/plain,*/*" });
      if (r.status === 200) robots = parseRobots(r.body.toString("utf8"), BOT_TOKEN);
    } catch (e) { note(`${u.origin}/robots.txt`, e.message); }
    robotsByOrigin.set(u.origin, robots);
    return robots;
  }

  const exclude = c.exclude || [];
  const queue = [];
  const queued = new Set();
  function push(raw, base) {
    let u;
    try { u = new URL(raw, base); } catch { return; }
    if (!/^https?:$/.test(u.protocol) || !isAllowedUrl(u)) return;
    u.hash = "";
    if (SKIP_EXT.test(u.pathname) || exclude.some((x) => u.href.includes(x))) return;
    if (!queued.has(u.href)) { queued.add(u.href); queue.push(u.href); }
  }

  async function readSitemap(url, seen) {
    if (seen.has(url) || seen.size > 50) return [];
    seen.add(url);
    try {
      const r = await get(url, { accept: "application/xml,text/xml,*/*" });
      if (r.status !== 200) return [];
      const cheerio = await import("cheerio");
      const $ = cheerio.load(r.body.toString("utf8"), { xmlMode: true });
      const nested = $("sitemap > loc").map((_, el) => $(el).text().trim()).get();
      const pages = $("url > loc").map((_, el) => $(el).text().trim()).get();
      for (const n of nested) pages.push(...(await readSitemap(n, seen)));
      return pages;
    } catch {
      return [];
    }
  }

  for (const s of c.startUrls) push(s);
  const sitemapSeen = new Set();
  const sitemaps = c.sitemaps.length ? c.sitemaps : [...new Set(c.startUrls.map((s) => `${new URL(s).origin}/sitemap.xml`))];
  for (const sm of sitemaps) for (const p of await readSitemap(sm, sitemapSeen)) push(p);

  const renderer = c.render ? await makeRenderer({ userAgent, isAllowedUrl, allowPrivate }) : null;
  const startHrefs = new Set(c.startUrls.map((s) => new URL(s).href));
  let fetched = 0, failed = 0, startFetched = false, blocked = 0;
  const notFound = new Set();
  const seenHash = new Set();
  const pages = [];
  const lastHit = new Map(); // origin -> time of last request, for pacing

  async function crawlOne(url) {
    const u = new URL(url);
    const robots = await robotsFor(u);
    if (!robotsAllows(robots, u.pathname + u.search)) return;
    const wait = Math.max(minDelayMs, robots.delay * 1000) - (Date.now() - (lastHit.get(u.origin) || 0));
    lastHit.set(u.origin, Date.now() + Math.max(0, wait));
    if (wait > 0) await sleep(wait);
    fetched++;
    try {
      const r = await get(url);
      if (r.status === 404 || r.status === 410) { notFound.add(url); return; }
      if (r.status !== 200) { failed++; note(url, `HTTP ${r.status}`); return; }
      if (!isAllowedUrl(new URL(r.finalUrl))) return; // redirected out of the site's section
      if (startHrefs.has(url)) startFetched = true;
      if (!String(r.headers["content-type"] || "").includes("html")) return;
      let html = r.body.toString("utf8");
      let ex = extract(html, r.finalUrl);
      if (renderer && ex.text.length < 200) {
        try { html = await renderer.render(r.finalUrl); ex = extract(html, r.finalUrl); } catch (e) { note(url, `render: ${e.message}`); }
      }
      ex.links.forEach((l) => push(l, r.finalUrl));
      if (ex.text.length < 30) return;
      const hash = sha(ex.text);
      if (seenHash.has(hash)) return; // the same page under another URL
      seenHash.add(hash);
      pages.push({ url: r.finalUrl, title: ex.title, description: ex.description, text: ex.text, hash });
    } catch (e) {
      if (e.code === "BLOCKED") blocked++;
      else failed++;
      note(url, e.message);
    }
  }

  const prevSnap = readLiveSnapshot(tid);
  try {
    while (queue.length && pages.length < c.maxPages && Date.now() < deadline) {
      const batch = queue.splice(0, concurrency);
      await Promise.all(batch.map(crawlOne));
    }
    // Pages known from the last snapshot that this run didn't reach (no longer linked or in the sitemap):
    // check them directly, so a deleted page (404/410) is dropped now and a still-existing one stays fresh.
    const orphans = (prevSnap?.pages || []).map((p) => p.url).filter((u) => !queued.has(u) && isAllowedUrl(new URL(u))).slice(0, c.maxPages);
    for (const u of orphans) queued.add(u);
    while (orphans.length && pages.length < c.maxPages && Date.now() < deadline) {
      await Promise.all(orphans.splice(0, concurrency).map(crawlOne));
    }
  } finally {
    if (renderer) await renderer.close().catch(() => {});
  }

  const stripped = stripBoilerplate(pages);
  const fresh = stripped.pages.map((p) => ({ ...p, hash: sha(p.text), missed: 0 }));

  // Compare with the live snapshot, and carry over pages that only failed this time.
  const prev = prevSnap;
  const prevByUrl = new Map((prev?.pages || []).map((p) => [p.url, p]));
  const freshUrls = new Set(fresh.map((p) => p.url));
  let added = 0, changed = 0, carried = 0, removed = 0;
  for (const p of fresh) {
    const old = prevByUrl.get(p.url);
    if (!old) added++;
    else if (old.hash !== p.hash) changed++;
  }
  const carriedPages = [];
  for (const old of prevByUrl.values()) {
    if (freshUrls.has(old.url)) continue;
    if (!notFound.has(old.url) && (old.missed || 0) + 1 <= MAX_MISSED && fresh.length + carriedPages.length < c.maxPages) {
      carriedPages.push({ ...old, missed: (old.missed || 0) + 1 });
      carried++;
    } else removed++;
  }
  const all = [...fresh, ...carriedPages];
  const totalChars = all.reduce((n, p) => n + p.text.length, 0);
  const prevStats = prev ? { pages: prev.pages.length, chars: prev.pages.reduce((n, p) => n + p.text.length, 0) } : null;
  const reason = qualityProblem({ pages: fresh.length, fetched, failed, startFetched, totalChars }, prevStats);

  const snapshot = { id: runId, tenant: tid, createdAt: startedAt.toISOString(), pages: all };
  const status = reason && !opts.force ? "rejected" : "succeeded";
  if (status === "succeeded") {
    await writeSnapshot(tid, snapshot);
    await setLive(tid, runId);
    await pruneSnapshots(tid);
  } else if (all.length) {
    // Kept for staff to inspect (admin.js crawl:candidate), never served and never a rollback target.
    await writeJsonAtomic(tenantPath(tid, "candidate.json"), { ...snapshot, rejected: reason });
  }
  return {
    tenant: tid,
    runId,
    status,
    reason: reason ? (opts.force ? `${reason} (published anyway: --force)` : reason) : "",
    startedAt: startedAt.toISOString(),
    finishedAt: new Date().toISOString(),
    pages: all.length,
    fresh: fresh.length,
    added, changed, removed, carried,
    fetched, failed, blocked, notFound: notFound.size,
    chars: totalChars,
    boilerplateLinesRemoved: stripped.removed,
    shortPages: fresh.filter((p) => p.text.length < 200).map((p) => p.url).slice(0, 20),
    timedOut: Date.now() >= deadline,
    errors,
  };
}
