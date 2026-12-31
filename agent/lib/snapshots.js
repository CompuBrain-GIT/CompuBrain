// Crawl snapshots. Each crawl writes a complete new snapshot file; live.json points at the one the bot uses.
// Switching is a single atomic rename, so a chat request always reads a whole, consistent snapshot.
import fs from "node:fs";
import fsp from "node:fs/promises";
import { readJson, tenantPath, writeJsonAtomic } from "./store.js";
import { buildIndex } from "./retrieve.js";

const KEEP_SNAPSHOTS = 7;
// s + UTC time to the millisecond + random suffix, so ids sort in the order the crawls ran (rollback and
// pruning rely on that). Older ids have no milliseconds (14 digits); they still sort correctly before newer ones.
const SNAP_ID = /^s(?:\d{14}|\d{17})-[0-9a-f]{6}$/;

export function newSnapshotId(now = new Date()) {
  const stamp = now.toISOString().replace(/[-:T.Z]/g, "").slice(0, 17);
  return `s${stamp}-${Math.random().toString(16).slice(2, 8).padEnd(6, "0")}`;
}

const snapFile = (tenantId, id) => {
  if (!SNAP_ID.test(id)) throw new Error(`Invalid snapshot id ${id}`);
  return tenantPath(tenantId, "snapshots", `${id}.json`);
};

export function readLivePointer(tenantId) {
  return readJson(tenantPath(tenantId, "live.json"), null);
}

export function readSnapshot(tenantId, id) {
  return readJson(snapFile(tenantId, id), null);
}

export function readLiveSnapshot(tenantId) {
  const live = readLivePointer(tenantId);
  return live ? readSnapshot(tenantId, live.snapshotId) : null;
}

export async function writeSnapshot(tenantId, snapshot) {
  await writeJsonAtomic(snapFile(tenantId, snapshot.id), snapshot);
}

export async function setLive(tenantId, snapshotId, extra = {}) {
  if (!fs.existsSync(snapFile(tenantId, snapshotId))) throw new Error(`Snapshot ${snapshotId} does not exist`);
  await writeJsonAtomic(tenantPath(tenantId, "live.json"), { snapshotId, since: new Date().toISOString(), ...extra });
}

function listSnapshots(tenantId) {
  let names = [];
  try { names = fs.readdirSync(tenantPath(tenantId, "snapshots")); } catch { return []; }
  return names.filter((n) => n.endsWith(".json")).map((n) => n.slice(0, -5)).filter((id) => SNAP_ID.test(id)).sort();
}

/** Deletes old snapshots, never the live one, keeping the newest KEEP_SNAPSHOTS. */
export async function pruneSnapshots(tenantId, keep = KEEP_SNAPSHOTS) {
  const live = readLivePointer(tenantId)?.snapshotId;
  const ids = listSnapshots(tenantId);
  const remove = ids.slice(0, Math.max(0, ids.length - keep)).filter((id) => id !== live);
  for (const id of remove) await fsp.rm(snapFile(tenantId, id), { force: true });
  return remove.length;
}

/** Makes the snapshot before the live one live again. */
export async function rollback(tenantId) {
  const live = readLivePointer(tenantId)?.snapshotId;
  const ids = listSnapshots(tenantId);
  const i = ids.indexOf(live);
  if (i <= 0) throw new Error("There is no older snapshot to roll back to.");
  await setLive(tenantId, ids[i - 1], { rolledBackFrom: live });
  return ids[i - 1];
}

// In-memory index per tenant, keyed by tenant AND snapshot id, refreshed when live.json changes.
const indexCache = new Map(); // tenantId -> { checkedAt, liveMtime, snapshotId, index }

export function getLiveIndex(tenantId) {
  const now = Date.now();
  const hit = indexCache.get(tenantId);
  if (hit && now - hit.checkedAt < 30_000) return hit.index;
  let mtime = 0;
  try { mtime = fs.statSync(tenantPath(tenantId, "live.json")).mtimeMs; } catch { mtime = 0; }
  if (hit && hit.liveMtime === mtime) { hit.checkedAt = now; return hit.index; }
  let index = null;
  const live = mtime ? readLivePointer(tenantId) : null;
  if (live) {
    const snap = readSnapshot(tenantId, live.snapshotId);
    if (snap) index = { snapshotId: snap.id, ...buildIndex(snap.pages, snap.createdAt) };
  }
  indexCache.set(tenantId, { checkedAt: now, liveMtime: mtime, index });
  return index;
}

export function forgetIndex(tenantId) {
  indexCache.delete(tenantId);
}
