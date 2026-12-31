// Nightly crawl schedule: every tenant gets a fixed start minute inside 23:00–23:59 in its own time zone
// (a stable hash of its id), so tenants are spread over the hour instead of all starting at 23:00.
import crypto from "node:crypto";

export function slotMinute(tenantId) {
  return crypto.createHash("sha256").update(tenantId).digest().readUInt16BE(0) % 60;
}

/** Local date (YYYY-MM-DD), hour and minute in a time zone. */
export function localParts(date, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour), minute: Number(parts.minute) };
}

/**
 * Whether a crawl should start now. state = { lastScheduledDate, lastSuccessAt } from schedule.json.
 * - Normal: at or after the tenant's 23:MM slot, once per local day.
 * - Catch-up: never crawled, or no successful crawl for 36 hours (e.g. the worker was down overnight).
 */
export function crawlDue(tenant, state, now = new Date()) {
  if (tenant.status !== "active") return null;
  if (!state.lastSuccessAt && !state.lastScheduledDate) return "first crawl";
  const { date, hour, minute } = localParts(now, tenant.crawl.timezone);
  if (hour === 23 && minute >= slotMinute(tenant.id) && state.lastScheduledDate !== date) return "nightly";
  const last = state.lastSuccessAt ? Date.parse(state.lastSuccessAt) : 0;
  const lastTry = state.lastAttemptAt ? Date.parse(state.lastAttemptAt) : 0;
  if (now - last > 36 * 3600_000 && now - lastTry > 3 * 3600_000) return "catch-up";
  return null;
}
