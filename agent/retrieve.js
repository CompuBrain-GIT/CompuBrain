// Turns crawled pages into the context Claude answers from.
// Small sites (most business sites) go in whole and get prompt-cached.
// Large sites are split into chunks and the best matches are picked with BM25.
import fs from "node:fs";

const FULL_CONTEXT_LIMIT = Number(process.env.FULL_CONTEXT_CHARS || 400_000); // ~100K tokens
const cache = new Map();

const STOP = new Set("a an and are as at be by for from has have how i in is it its of on or our that the this to was we what when where which who why will with you your do does can me my us about".split(" "));
const tokenize = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));

function chunkPage(page, size = 2500, overlap = 300) {
  const chunks = [];
  const t = page.text;
  for (let i = 0; i < t.length; i += size - overlap) {
    chunks.push({ url: page.url, title: page.title, text: t.slice(i, i + size) });
    if (i + size >= t.length) break;
  }
  return chunks;
}

// Pinned knowledge: knowledge/<siteId>/*.md is always given to the bot, whatever the crawl finds.
// Use it for facts that must never be lost (payment details, policies, FAQs).
export function loadPinned(siteId) {
  const dir = new URL(`./knowledge/${siteId}/`, import.meta.url);
  let files = [];
  try { files = fs.readdirSync(dir).filter((f) => /\.(md|txt)$/.test(f)).sort(); } catch { return { text: "", mtime: 0 }; }
  const mtime = Math.max(0, ...files.map((f) => fs.statSync(new URL(f, dir)).mtimeMs));
  return { text: files.map((f) => fs.readFileSync(new URL(f, dir), "utf8")).join("\n\n"), mtime };
}

export function loadSite(siteId) {
  const file = new URL(`./data/${siteId}.json`, import.meta.url);
  let mtime = 0;
  try { mtime = fs.statSync(file).mtimeMs; } catch {
    // Not crawled yet: run on pinned knowledge alone.
    return { mtime: 0, crawledAt: "not crawled", pages: [], mode: "full", fullText: "" };
  }
  const hit = cache.get(siteId);
  if (hit && hit.mtime === mtime) return hit;

  const { pages, crawledAt } = JSON.parse(fs.readFileSync(file, "utf8"));
  const total = pages.reduce((n, p) => n + p.text.length, 0);
  const entry = { mtime, crawledAt, pages, mode: total <= FULL_CONTEXT_LIMIT ? "full" : "search" };

  if (entry.mode === "full") {
    entry.fullText = pages.map((p) => `<page url="${p.url}" title="${p.title.replace(/"/g, "'")}">\n${p.text}\n</page>`).join("\n\n");
  } else {
    const chunks = pages.flatMap((p) => chunkPage(p));
    const df = new Map();
    for (const c of chunks) {
      c.tokens = tokenize(`${c.title} ${c.text}`);
      c.tf = new Map();
      for (const w of c.tokens) c.tf.set(w, (c.tf.get(w) || 0) + 1);
      for (const w of c.tf.keys()) df.set(w, (df.get(w) || 0) + 1);
    }
    entry.chunks = chunks;
    entry.df = df;
    entry.avgLen = chunks.reduce((n, c) => n + c.tokens.length, 0) / chunks.length;
  }
  cache.set(siteId, entry);
  return entry;
}

export function search(entry, query, k = 8) {
  const q = [...new Set(tokenize(query))];
  const N = entry.chunks.length;
  const k1 = 1.4, b = 0.75;
  const scored = entry.chunks.map((c) => {
    let s = 0;
    for (const w of q) {
      const f = c.tf.get(w);
      if (!f) continue;
      const idf = Math.log(1 + (N - entry.df.get(w) + 0.5) / (entry.df.get(w) + 0.5));
      s += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * c.tokens.length) / entry.avgLen)));
    }
    return { c, s };
  });
  return scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, k).map((x) => x.c);
}
