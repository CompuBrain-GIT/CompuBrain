// Crawl a client's website and save clean page text for the chatbot.
// Usage: node crawl.js <siteId>      (siteId is a key in sites.json)
import fs from "node:fs/promises";
import * as cheerio from "cheerio";

const siteId = process.argv[2];
const sites = JSON.parse(await fs.readFile(new URL("./sites.json", import.meta.url), "utf8"));
const site = sites[siteId];
if (!site) {
  console.error(`Unknown site "${siteId}". Add it to sites.json first.`);
  process.exit(1);
}

const origin = new URL(site.startUrl).origin;
const hosts = new Set([site.startUrl, ...(site.extraStartUrls || [])].map((u) => new URL(u).hostname.replace(/^www\./, "")));
const sameSite = (u) => hosts.has(new URL(u).hostname.replace(/^www\./, ""));
const maxPages = site.maxPages ?? 300;
const exclude = site.exclude ?? [];
const SKIP_EXT = /\.(pdf|jpe?g|png|gif|svg|webp|zip|mp4|mp3|docx?|xlsx?|pptx?|css|js|ico|woff2?)(\?|$)/i;

function normalize(raw, base) {
  try {
    const u = new URL(raw, base);
    if (!/^https?:$/.test(u.protocol)) return null;
    u.hash = "";
    if (!sameSite(u.href) || SKIP_EXT.test(u.pathname)) return null;
    if (exclude.some((x) => u.href.includes(x))) return null;
    return u.href;
  } catch {
    return null;
  }
}

async function get(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "SiteChatbotCrawler/1.0 (+site assistant indexer)" },
    redirect: "follow",
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`${res.status}`);
  return { body: await res.text(), type: res.headers.get("content-type") || "", finalUrl: res.url };
}

async function readSitemap(url, seen = new Set()) {
  if (seen.has(url)) return [];
  seen.add(url);
  try {
    const { body } = await get(url);
    const $ = cheerio.load(body, { xmlMode: true });
    const nested = $("sitemap > loc").map((_, el) => $(el).text().trim()).get();
    const pages = $("url > loc").map((_, el) => $(el).text().trim()).get();
    for (const n of nested) pages.push(...(await readSitemap(n, seen)));
    return pages;
  } catch {
    return [];
  }
}

function extract(html, url) {
  const $ = cheerio.load(html);
  const title = ($("meta[property='og:title']").attr("content") || $("title").text() || url).trim();
  const description = ($("meta[name='description']").attr("content") || "").trim();
  const links = $("a[href]").map((_, a) => $(a).attr("href")).get();
  $("script,style,noscript,svg,iframe,form,nav,header,footer,aside,[role=navigation],[aria-hidden=true],.menu,.nav,.navbar,.footer,.header,.cookie,#cookie-notice").remove();
  const root = $("main").length ? $("main") : $("article").length ? $("article") : $("body");
  root.find("h1,h2,h3,h4").each((_, el) => $(el).prepend("## "));
  // Keep some structure: put block elements on their own lines.
  root.find("h1,h2,h3,h4,h5,h6,p,li,tr,div,section,br,dt,dd").each((_, el) => {
    $(el).prepend("\n").append("\n");
  });
  const text = root
    .text()
    .replace(/[ \t ]+/g, " ")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && l !== "##")
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
  return { title, description, text, links };
}

const queue = [];
const queued = new Set();
const push = (u) => {
  const n = normalize(u, origin);
  if (n && !queued.has(n)) {
    queued.add(n);
    queue.push(n);
  }
};

push(site.startUrl);
(site.extraStartUrls || []).forEach(push);
for (const sm of site.sitemaps ?? [`${origin}/sitemap.xml`]) (await readSitemap(sm)).forEach(push);
console.log(`Starting with ${queue.length} URLs (sitemap + home page)`);

const pages = [];
const seenText = new Set();
while (queue.length && pages.length < maxPages) {
  const batch = queue.splice(0, 5);
  await Promise.all(
    batch.map(async (url) => {
      try {
        const { body, type, finalUrl } = await get(url);
        if (!type.includes("html")) return;
        const { title, description, text, links } = extract(body, finalUrl);
        links.forEach((l) => push(new URL(l, finalUrl).href));
        const key = text.slice(0, 500);
        if (text.length < 30 || seenText.has(key)) return; // empty or duplicate page
        seenText.add(key);
        pages.push({ url: finalUrl, title, description, text });
        console.log(`✓ ${finalUrl} (${text.length} chars)`);
      } catch (e) {
        console.log(`✗ ${url} (${e.message})`);
      }
    })
  );
}

await fs.mkdir(new URL("./data/", import.meta.url), { recursive: true });
const out = new URL(`./data/${siteId}.json`, import.meta.url);
await fs.writeFile(out, JSON.stringify({ siteId, crawledAt: new Date().toISOString(), pages }, null, 2));
const chars = pages.reduce((n, p) => n + p.text.length, 0);
console.log(`Saved ${pages.length} pages, ${chars.toLocaleString()} characters, to data/${siteId}.json`);
