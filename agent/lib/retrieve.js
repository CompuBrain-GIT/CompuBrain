// Turns a tenant's live snapshot into the context Claude answers from.
// Small sites go in whole and are prompt-cached; large sites are split into chunks and searched with BM25.
import fs from "node:fs";
import path from "node:path";
import { KNOWLEDGE_DIR } from "./config.js";
import { assertTenantId } from "./store.js";

const FULL_CONTEXT_LIMIT = Number(process.env.FULL_CONTEXT_CHARS || 400_000); // ~100K tokens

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

const attr = (s) => String(s).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "'" })[c]);

/** Builds the in-memory form of one snapshot: full text for small sites, a BM25 index for large ones. */
export function buildIndex(pages, crawledAt) {
  const total = pages.reduce((n, p) => n + p.text.length, 0);
  const entry = { crawledAt, pages: pages.length, chars: total, mode: total <= FULL_CONTEXT_LIMIT ? "full" : "search" };
  if (entry.mode === "full") {
    entry.fullText = pages.map((p) => `<page url="${attr(p.url)}" title="${attr(p.title)}">\n${p.text}\n</page>`).join("\n\n");
    return entry;
  }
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
  entry.avgLen = chunks.reduce((n, c) => n + c.tokens.length, 0) / Math.max(1, chunks.length);
  return entry;
}

export function search(entry, query, k = 10) {
  const q = [...new Set(tokenize(query))];
  const N = entry.chunks.length;
  const k1 = 1.4, b = 0.75;
  return entry.chunks
    .map((c) => {
      let s = 0;
      for (const w of q) {
        const f = c.tf.get(w);
        if (!f) continue;
        const idf = Math.log(1 + (N - entry.df.get(w) + 0.5) / (entry.df.get(w) + 0.5));
        s += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * c.tokens.length) / entry.avgLen)));
      }
      return { c, s };
    })
    .filter((x) => x.s > 0)
    .sort((a, b2) => b2.s - a.s)
    .slice(0, k)
    .map((x) => x.c);
}

export function formatChunks(chunks) {
  return chunks.map((c) => `<page url="${attr(c.url)}" title="${attr(c.title)}">\n${c.text}\n</page>`).join("\n\n");
}

const pinnedCache = new Map();

/**
 * Pinned knowledge: knowledge/<tenantId>/*.md|txt, written by staff, always given to that tenant's bot and
 * preferred over crawled pages. Only the requesting tenant's folder is ever read.
 */
export function loadPinned(tenantId) {
  const dir = path.join(KNOWLEDGE_DIR, assertTenantId(tenantId));
  let files;
  try { files = fs.readdirSync(dir).filter((f) => /^[\w.-]+\.(md|txt)$/.test(f)).sort(); } catch { return ""; }
  const mtime = Math.max(0, ...files.map((f) => fs.statSync(path.join(dir, f)).mtimeMs));
  const hit = pinnedCache.get(tenantId);
  if (hit && hit.mtime === mtime && hit.count === files.length) return hit.text;
  const text = files.map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n\n");
  pinnedCache.set(tenantId, { mtime, count: files.length, text });
  return text;
}
