// Delivery of Digidend submissions (see digidend.js), with retries. One file per submission in
// data/tenants/<id>/outbox/; it is posted at once by the server and, if that fails, retried by the worker with
// backoff, then parked in outbox-dead/ after the last try. A lock makes sure server and worker never post the
// same file twice.
import fs from "node:fs";
import fsp from "node:fs/promises";
import crypto from "node:crypto";
import path from "node:path";
import { readJson, tenantPath, tryLock, writeJsonAtomic } from "./store.js";
import { safeRequest } from "./ssrf.js";
import { log } from "./log.js";
import { formData } from "./digidend.js";

const BACKOFF_MIN = [1, 5, 15, 60, 180, 360, 720, 1440]; // minutes between attempts

export async function enqueueLeadEvent(tenantId, event) {
  const name = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.json`;
  await writeJsonAtomic(tenantPath(tenantId, "outbox", name), { event, attempts: 0, nextAt: 0, createdAt: new Date().toISOString() });
  return true;
}

export async function drainOutbox(tenant, { allowPrivate = process.env.ALLOW_PRIVATE_DIGIDEND === "1", again = true } = {}) {
  const dir = tenantPath(tenant.id, "outbox");
  if (!fs.existsSync(dir)) return { delivered: 0, failed: 0 };
  const unlock = await tryLock(tenantPath(tenant.id, "outbox-send"), 120_000);
  if (!unlock) return { delivered: 0, failed: 0, busy: true }; // the other process is sending; it picks up new files too
  let delivered = 0, failed = 0;
  try {
    for (;;) {
      let names = [];
      try { names = fs.readdirSync(dir).filter((n) => /^\d+-[0-9a-f]{8}\.json$/.test(n)).sort(); } catch { break; }
      const due = names.filter((n) => (readJson(path.join(dir, n), null)?.nextAt || 0) <= Date.now());
      if (!due.length) break;
      let progressed = false;
      for (const name of due) {
        const file = path.join(dir, name);
        const item = readJson(file, null);
        if (!item) { await fsp.rm(file, { force: true }); continue; } // unreadable: never sendable
        if (item.nextAt > Date.now()) continue;
        if (item.event?.format !== "digidend" || !item.event.url) { await fsp.rm(file, { force: true }); continue; } // from an older version
        try {
          const { body, contentType } = formData(item.event.fields);
          // Digidend runs on its own port (:3003) and sends an incomplete certificate chain: both are allowed, but
          // only to public addresses and with the certificate still verified (see ssrf.js).
          const r = await safeRequest(item.event.url, { method: "POST", headers: { "Content-Type": contentType, "User-Agent": "monogram-digidend/1" }, body, allowPrivate, allowAnyPort: true, fetchIntermediates: true, timeoutMs: 20_000, maxBytes: 64 * 1024, maxRedirects: 0 });
          if (r.status < 200 || r.status >= 300) throw new Error(`HTTP ${r.status}`);
          await fsp.rm(file, { force: true });
          delivered++;
          progressed = true;
        } catch (e) {
          failed++;
          item.attempts++;
          item.lastError = e.message.slice(0, 200);
          if (item.attempts >= BACKOFF_MIN.length) {
            await fsp.mkdir(tenantPath(tenant.id, "outbox-dead"), { recursive: true });
            await fsp.rename(file, tenantPath(tenant.id, "outbox-dead", name));
            log.error("digidend gave up", { tenant: tenant.id, error: item.lastError });
          } else {
            item.nextAt = Date.now() + BACKOFF_MIN[item.attempts - 1] * 60_000;
            await writeJsonAtomic(file, item);
            log.warn("digidend send failed, will retry", { tenant: tenant.id, attempt: item.attempts, error: item.lastError });
          }
        }
      }
      if (!progressed) break; // only failures this round: wait for the next try
    }
  } finally {
    await unlock();
  }
  // A submission queued while this send was finishing found the lock taken: pick it up now, not a minute later.
  const late = (() => { try { return fs.readdirSync(dir).filter((n) => /^\d+-[0-9a-f]{8}\.json$/.test(n) && (readJson(path.join(dir, n), null)?.nextAt || 0) <= Date.now()); } catch { return []; } })();
  if (again && late.length) {
    const more = await drainOutbox(tenant, { allowPrivate, again: false }); // one more pass at most
    delivered += more.delivered;
    failed += more.failed;
  }
  return { delivered, failed };
}
