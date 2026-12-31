// "Site Directory" tab of the widget: searches the tenant's own crawled pages, the same way compubrain.com's
// src/lib/search.ts does (every word must match; title hits rank higher; at most 24 results).
import { readLivePointer, readSnapshot } from "./snapshots.js";

const cache = new Map(); // tenantId -> { snapshotId, entries, popular }

const titleCase = (s) => s.replace(/[-_]+/g, " ").replace(/\b\p{L}/gu, (c) => c.toUpperCase());

function shortTitle(title, host) {
  const t = String(title || "").split(/\s[|–—:-]\s|[|–—]/)[0].trim();
  return t || host;
}

function entriesFor(tenantId) {
  const live = readLivePointer(tenantId);
  if (!live) return null;
  const hit = cache.get(tenantId);
  if (hit && hit.snapshotId === live.snapshotId) return hit;
  const snap = readSnapshot(tenantId, live.snapshotId);
  if (!snap) return null;
  const entries = snap.pages.map((p) => {
    const u = new URL(p.url);
    const segs = u.pathname.split("/").filter(Boolean);
    const type = segs.length ? titleCase(decodeURIComponent(segs[0]).replace(/\.[a-z0-9]+$/i, "")).slice(0, 30) : "Home";
    const title = shortTitle(p.title, u.hostname);
    const summary = (p.description || String(p.text || "").replace(/\s+/g, " ")).slice(0, 160).trim();
    return { type, title, summary, href: p.url, depth: segs.length, haystack: [title, p.description || "", segs.join(" "), String(p.text || "").slice(0, 600)].join(" ").toLowerCase() };
  });
  const seen = new Set();
  const popular = entries
    .filter((e) => e.depth === 1)
    .map((e) => e.title)
    .filter((t) => t.length <= 28 && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase()))
    .slice(0, 5);
  const value = { snapshotId: live.snapshotId, entries, popular };
  cache.set(tenantId, value);
  return value;
}

export function searchDirectory(tenantId, query) {
  const data = entriesFor(tenantId);
  if (!data) return { results: [], popular: [] };
  const terms = String(query || "").toLowerCase().trim().split(/\s+/).filter(Boolean).slice(0, 8);
  if (!terms.length) return { results: [], popular: data.popular };
  const results = data.entries
    .filter((r) => terms.every((t) => r.haystack.includes(t)))
    .map((r) => ({ r, score: terms.reduce((s, t) => s + (r.title.toLowerCase().includes(t) ? 3 : 1), 0) }))
    .sort((a, b) => b.score - a.score || a.r.depth - b.r.depth)
    .slice(0, 24)
    .map(({ r }) => ({ type: r.type, title: r.title, summary: r.summary, href: r.href }));
  return { results, popular: data.popular };
}

export function forgetDirectory(tenantId) {
  cache.delete(tenantId);
}
