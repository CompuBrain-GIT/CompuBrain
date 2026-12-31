// Per-tenant usage (questions and tokens) for quotas and reporting: data/tenants/<id>/usage.json.
// Counted in memory and flushed every 30 s and at shutdown (the server is the only writer).
import { readJson, tenantPath, writeJsonAtomic } from "./store.js";
import { getTenant } from "./tenants.js";

const state = new Map(); // tenantId -> { days: { 'YYYY-MM-DD': {...} }, dirty }
const empty = () => ({ questions: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, otpSent: 0 });
const today = (d = new Date()) => d.toISOString().slice(0, 10);

function load(tenantId) {
  let s = state.get(tenantId);
  if (!s) {
    s = { days: readJson(tenantPath(tenantId, "usage.json"), { days: {} }).days || {}, dirty: false };
    state.set(tenantId, s);
  }
  return s;
}

export function recordUsage(tenantId, delta) {
  const s = load(tenantId);
  const day = (s.days[today()] ||= empty());
  for (const [k, v] of Object.entries(delta)) if (Number.isFinite(v)) day[k] = (day[k] || 0) + v;
  s.dirty = true;
}

export function usageSummary(tenantId, now = new Date()) {
  const s = load(tenantId);
  const day = s.days[today(now)] || empty();
  const month = empty();
  const prefix = today(now).slice(0, 7);
  for (const [d, v] of Object.entries(s.days)) if (d.startsWith(prefix)) for (const k of Object.keys(month)) month[k] += v[k] || 0;
  return { today: day, month, days: s.days };
}

/** "" when the tenant may ask another question, else the reason it can't. */
export function quotaProblem(tenant) {
  const { today: d, month } = usageSummary(tenant.id);
  if (d.questions >= tenant.limits.questionsPerDay) return "daily question limit reached";
  if (month.inputTokens + month.outputTokens >= tenant.limits.tokensPerMonth) return "monthly token budget reached";
  return "";
}

export async function flushUsage() {
  const cutoff = today(new Date(Date.now() - 400 * 86_400_000));
  for (const [tenantId, s] of state) {
    if (!getTenant(tenantId)) { state.delete(tenantId); continue; } // deleted tenant: nothing to save
    if (!s.dirty) continue;
    for (const d of Object.keys(s.days)) if (d < cutoff) delete s.days[d];
    s.dirty = false;
    await writeJsonAtomic(tenantPath(tenantId, "usage.json"), { days: s.days });
  }
}

export function forgetUsage(tenantId) {
  state.delete(tenantId);
}
