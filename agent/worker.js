// Background worker, run as its own process next to the server: node worker.js
// - Nightly crawls: each tenant at its own minute between 23:00 and 23:59 in its time zone, plus catch-up
//   crawls when a tenant has no recent successful crawl. At most CRAWL_CONCURRENCY crawls at once, one per tenant.
// - Digidend: queues each finished chat visit and posts it to that tenant's Digidend URL, with retries.
// - Retention: deletes transcripts older than each tenant's retentionDays, once a day.
import "./env.js";
import fs from "node:fs";
import { masterKey, isEntryPoint } from "./lib/config.js";
import { listTenants, getTenant } from "./lib/tenants.js";
import { crawlTenant } from "./lib/crawler.js";
import { crawlDue } from "./lib/schedule.js";
import { drainOutbox } from "./lib/outbox.js";
import { queueFinishedVisits } from "./lib/digidend.js";
import { drainLeadQueue } from "./lib/tenant-db.js";
import { purgeTranscripts } from "./lib/conversations.js";
import { readJson, tenantDir, tenantPath, writeJsonAtomic, withFileLock } from "./lib/store.js";
import { localParts } from "./lib/schedule.js";
import { log } from "./lib/log.js";
import { crawlRequested, clearCrawlRequest } from "./lib/tenant-admin.js";

const CONCURRENCY = Math.max(1, Number(process.env.CRAWL_CONCURRENCY || 2));
const running = new Set();

const scheduleFile = (id) => tenantPath(id, "schedule.json");

async function updateSchedule(id, patch) {
  await withFileLock(scheduleFile(id), async () => {
    await writeJsonAtomic(scheduleFile(id), { ...readJson(scheduleFile(id), {}), ...patch });
  });
}

async function runCrawl(tenantId, why) {
  running.add(tenantId);
  try {
    const tenant = getTenant(tenantId);
    if (!tenant || tenant.status !== "active") return;
    const local = localParts(new Date(), tenant.crawl.timezone);
    await updateSchedule(tenantId, { lastAttemptAt: new Date().toISOString(), ...(why === "nightly" ? { lastScheduledDate: local.date } : {}) });
    const report = await crawlTenant(tenant);
    if (!getTenant(tenantId)) { // deleted in the admin panel while this crawl ran: throw away what it wrote
      fs.rmSync(tenantDir(tenantId), { recursive: true, force: true });
      log.info("crawl discarded: tenant was deleted", { tenant: tenantId });
      return;
    }
    if (report.status === "succeeded") await updateSchedule(tenantId, { lastSuccessAt: report.finishedAt, lastScheduledDate: local.date });
    if (report.status !== "succeeded" && report.status !== "skipped") {
      log.error("crawl needs attention", { tenant: tenantId, status: report.status, reason: report.reason, why });
    }
  } catch (e) {
    log.error("crawl crashed", { tenant: tenantId, error: e.message });
  } finally {
    running.delete(tenantId);
  }
}

export async function tick(now = new Date()) {
  for (const tenant of listTenants()) {
    if (running.size >= CONCURRENCY) break;
    if (running.has(tenant.id)) continue;
    const requested = tenant.status === "active" && crawlRequested(tenant.id); // "Crawl now" in the admin panel
    if (requested) clearCrawlRequest(tenant.id);
    const why = requested ? "requested" : crawlDue(tenant, readJson(scheduleFile(tenant.id), {}), now);
    if (why) {
      log.info("crawl starting", { tenant: tenant.id, why });
      runCrawl(tenant.id, why); // not awaited: other tenants keep being scheduled
    }
  }
}

async function deliverAll() {
  for (const tenant of listTenants()) {
    try {
      const r = await drainLeadQueue(tenant);
      if (r.written || r.error) log.info("lead DB retry", { tenant: tenant.id, written: r.written, left: r.left, error: r.error || "" });
    } catch (e) {
      log.error("lead DB retry failed", { tenant: tenant.id, error: e.message });
    }
    try {
      const n = await queueFinishedVisits(tenant);
      if (n) log.info("digidend visits queued", { tenant: tenant.id, visits: n });
    } catch (e) {
      log.error("digidend queue failed", { tenant: tenant.id, error: e.message });
    }
    try {
      const r = await drainOutbox(tenant);
      if (r.delivered || r.failed) log.info("lead webhooks", { tenant: tenant.id, ...r });
    } catch (e) {
      log.error("outbox failed", { tenant: tenant.id, error: e.message });
    }
  }
}

let lastPurgeDay = "";
async function retention() {
  const day = new Date().toISOString().slice(0, 10);
  if (day === lastPurgeDay) return;
  lastPurgeDay = day;
  for (const tenant of listTenants()) {
    try {
      const removed = await purgeTranscripts(tenant);
      if (removed) log.info("old transcripts deleted", { tenant: tenant.id, months: removed });
    } catch (e) {
      log.error("retention failed", { tenant: tenant.id, error: e.message });
    }
  }
}

if (isEntryPoint(import.meta.url)) {
  masterKey();
  log.info("worker started", { tenants: listTenants().length, concurrency: CONCURRENCY });
  const loop = (fn, ms) => {
    const run = () => fn().catch((e) => log.error("worker task failed", { error: e.message }));
    run();
    return setInterval(run, ms);
  };
  loop(tick, 30_000);
  loop(deliverAll, 60_000);
  loop(retention, 3600_000);
  const stop = () => {
    log.info("worker stopping", { running: [...running] });
    process.exit(0);
  };
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
}
