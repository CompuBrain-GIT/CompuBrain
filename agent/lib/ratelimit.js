// Sliding-window counters. Keys always include the tenant id (and the visitor's IP or phone where relevant).
// Single-process by design for now; see README "Scaling" for when to move these to a shared store.
const windows = new Map(); // key -> { ms, hits: number[] }

/** Records a hit and returns true while the key is within `limit` hits per `windowMs`. */
export function allow(key, limit, windowMs) {
  const now = Date.now();
  const w = windows.get(key) || { ms: windowMs, hits: [] };
  w.ms = windowMs;
  w.hits = w.hits.filter((t) => now - t < windowMs);
  if (w.hits.length >= limit) {
    windows.set(key, w);
    return false;
  }
  w.hits.push(now);
  windows.set(key, w);
  return true;
}

/** Seconds until the oldest hit leaves the window (for Retry-After), 0 when not limited. */
export function retryAfter(key) {
  const w = windows.get(key);
  if (!w || !w.hits.length) return 0;
  return Math.max(0, Math.ceil((w.hits[0] + w.ms - Date.now()) / 1000));
}

export function resetRateLimits() {
  windows.clear();
}

setInterval(() => {
  const now = Date.now();
  for (const [k, w] of windows) if (!w.hits.some((t) => now - t < w.ms)) windows.delete(k);
}, 5 * 60_000).unref();
