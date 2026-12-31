// Per-tenant file storage. Every tenant's data lives only under data/tenants/<tenantId>/, and every path is
// built here from a validated tenant id and validated file names, so no request value can point outside it.
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { DATA_DIR } from "./config.js";

// A tenant id is the website's domain, e.g. "rajoo.com" (older ids without dots, e.g. "acme", stay valid).
// Dot-separated labels of letters, digits and inner dashes: never "..", a leading dot or a slash.
const TENANT_ID = /^(?=.{2,100}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;
const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/;

export function isTenantId(id) {
  return typeof id === "string" && TENANT_ID.test(id);
}

export function assertTenantId(id) {
  if (!isTenantId(id)) throw new Error(`Invalid tenant id: ${JSON.stringify(id)}`);
  return id;
}

export function tenantDir(tenantId) {
  return path.join(DATA_DIR, "tenants", assertTenantId(tenantId));
}

/** data/tenants/<tenantId>/<...parts>; each part must be a plain file or folder name (no "..", no slashes). */
export function tenantPath(tenantId, ...parts) {
  for (const p of parts) {
    if (typeof p !== "string" || !SEGMENT.test(p) || p.includes("..")) throw new Error(`Invalid path segment: ${JSON.stringify(p)}`);
  }
  return path.join(tenantDir(tenantId), ...parts);
}

// Tenants deleted while this process runs: nothing may write into their folder again (a chat or crawl that was
// still running would otherwise re-create it). Cleared when the same id is registered again.
const deleted = new Set();
export function markTenantDeleted(tenantId, isDeleted = true) {
  assertTenantId(tenantId);
  isDeleted ? deleted.add(tenantId) : deleted.delete(tenantId);
}
function guardWrite(file) {
  if (!deleted.size) return;
  const rel = path.relative(path.join(DATA_DIR, "tenants"), path.resolve(file));
  const id = rel.split(path.sep)[0];
  if (!rel.startsWith("..") && deleted.has(id)) throw new Error(`Tenant ${id} was deleted`);
}

export function platformPath(name) {
  if (!SEGMENT.test(name)) throw new Error(`Invalid path segment: ${JSON.stringify(name)}`);
  return path.join(DATA_DIR, name);
}

export function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return fallback;
    throw new Error(`Could not read ${path.basename(file)}: ${e.message}`);
  }
}

/** Write to a temporary file and rename it into place, so readers never see a half-written file. */
export async function writeJsonAtomic(file, data, { mode = 0o600 } = {}) {
  guardWrite(file);
  await fsp.mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  const tmp = `${file}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fsp.writeFile(tmp, typeof data === "string" ? data : JSON.stringify(data, null, 2), { mode });
  await fsp.rename(tmp, file);
}

export async function appendLine(file, obj) {
  guardWrite(file);
  await fsp.mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  await fsp.appendFile(file, JSON.stringify(obj) + "\n", { mode: 0o600 });
}

export function readLines(file) {
  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (e) {
    if (e.code === "ENOENT") return [];
    throw e;
  }
  const out = [];
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    try { out.push(JSON.parse(line)); } catch { /* skip a torn line */ }
  }
  return out;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Cross-process lock (server, worker and admin CLI share the data folder): a lock directory that only one
 * process can create. Locks older than staleMs are treated as abandoned by a crashed process.
 */
export async function withFileLock(file, fn, { staleMs = 30_000, waitMs = 15_000 } = {}) {
  guardWrite(file);
  const lock = `${file}.lock`;
  await fsp.mkdir(path.dirname(lock), { recursive: true, mode: 0o700 });
  const start = Date.now();
  for (;;) {
    try {
      await fsp.mkdir(lock);
      break;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      try {
        const st = await fsp.stat(lock);
        if (Date.now() - st.mtimeMs > staleMs) { await fsp.rm(lock, { recursive: true, force: true }); continue; }
      } catch { continue; }
      if (Date.now() - start > waitMs) throw new Error(`Timed out waiting for lock on ${path.basename(file)}`);
      await sleep(25 + Math.random() * 50);
    }
  }
  try {
    return await fn();
  } finally {
    await fsp.rm(lock, { recursive: true, force: true }).catch(() => {});
  }
}

/** Non-blocking variant for long jobs (a crawl): returns null when another process holds the lock. */
export async function tryLock(file, staleMs) {
  const lock = `${file}.lock`;
  await fsp.mkdir(path.dirname(lock), { recursive: true, mode: 0o700 });
  try {
    await fsp.mkdir(lock);
  } catch (e) {
    if (e.code !== "EEXIST") throw e;
    const st = await fsp.stat(lock).catch(() => null);
    if (!st || Date.now() - st.mtimeMs <= staleMs) return null;
    await fsp.rm(lock, { recursive: true, force: true });
    try { await fsp.mkdir(lock); } catch { return null; }
  }
  const touch = setInterval(() => { const t = new Date(); fsp.utimes(lock, t, t).catch(() => {}); }, Math.min(60_000, staleMs / 3));
  touch.unref();
  return async () => {
    clearInterval(touch);
    await fsp.rm(lock, { recursive: true, force: true }).catch(() => {});
  };
}
