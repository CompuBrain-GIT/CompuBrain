// Digidend: every inquiry of every tenant goes to Digidend, the same way compubrain.com's thankyou.php sends
// its contact forms: one multipart/form-data POST to https://demo.compubrain.com:3003/api/submitform/<client>,
// where <client> is the tenant's domain without dots (compubrain.com -> compubraincom), with the values as plain
// fields plus page, ip and type_of_form. Nothing to set up per tenant.
//
// What is sent (the same values as the tenant's own lead database row, table `chatbot`):
// - at once, when a visitor asks for a code (verified NO) and when they verify (verified YES): the inquiry;
// - once a visit is over (VISIT_IDLE_MS after the last message): the conversation of that visit.
// Each submission is stored in the tenant's outbox first and posted right away; if Digidend can't be reached,
// the worker retries (see outbox.js). This never delays or breaks the visitor's sign-in or chat.
import fs from "node:fs";
import { readLines, readJson, tenantPath, withFileLock, writeJsonAtomic } from "./store.js";
import { readLeads } from "./leads.js";
import { bullets } from "./tenant-db.js";
import { enqueueLeadEvent, drainOutbox } from "./outbox.js";
import { log } from "./log.js";

export const DIGIDEND_DEFAULT_BASE = "https://demo.compubrain.com:3003/api/submitform/";
export const VISIT_IDLE_MS = 30 * 60_000;
export const DIGIDEND_FORM = "chatbot"; // type_of_form: Digidend stores it in table `chatbot`, as the lead database

/** The tenant's Digidend form URL, or "" when Digidend is switched off (DIGIDEND_BASE= empty, used by tests). */
export function digidendUrl(tenant) {
  const base = process.env.DIGIDEND_BASE ?? DIGIDEND_DEFAULT_BASE;
  if (!base) return "";
  const client = String(tenant.id).toLowerCase().replace(/[^a-z0-9]/g, "");
  return `${base.replace(/\/?$/, "/")}${client}`;
}

const row = (lead, overrides = {}) => ({
  name: lead.name || "",
  phone: `+${String(lead.phone).replace(/^\+/, "")}`,
  verified: lead.verified ? "YES" : "NO",
  conversations: "",
  page: lead.page || "",
  ip: lead.ip || "",
  type_of_form: DIGIDEND_FORM,
  ...overrides,
});

/** Server: sends one inquiry now (status UNVERIFIED or VERIFIED). Never throws. */
export async function sendInquiry(tenant, status, lead) {
  const url = digidendUrl(tenant);
  if (!url) return false;
  try {
    await enqueueLeadEvent(tenant.id, { format: "digidend", url, fields: row(lead, { verified: status === "VERIFIED" ? "YES" : "NO" }) });
    drainOutbox(tenant).catch((e) => log.warn("digidend send failed, the worker retries", { tenant: tenant.id, error: e.message }));
    return true;
  } catch (e) {
    log.error("digidend queue failed", { tenant: tenant.id, error: e.message });
    return false;
  }
}

const stateFile = (tenantId) => tenantPath(tenantId, "digidend.json");

/** Transcript lines of this month and the last (a visit can cross midnight at month end). */
function recentTranscript(tenantId, now) {
  const months = [new Date(now), new Date(new Date(now).setUTCDate(0))].map((d) => d.toISOString().slice(0, 7));
  return [...new Set(months)].flatMap((m) => {
    const file = tenantPath(tenantId, "transcripts", `${m}.jsonl`);
    return fs.existsSync(file) ? readLines(file) : [];
  });
}

/** The conversation text exactly as the lead database stores it: visits separated by ---. */
export function conversationText(lines) {
  let out = "";
  let session = null;
  for (const l of lines) {
    const block = `**User:**\n${bullets(String(l.question || "").slice(0, 2000))}\n\n**Agent:**\n${bullets(String(l.answer || "").slice(0, 20000))}`;
    out = !out ? block : l.conversation === session ? `${out}\n\n${block}` : `${out}\n\n---\n\n${block}`;
    session = l.conversation;
  }
  return out;
}

/** Worker: queues the conversation of every finished visit not sent yet. Returns how many were queued. */
export async function queueFinishedVisits(tenant, now = Date.now()) {
  const url = digidendUrl(tenant);
  if (!url) return 0;
  return withFileLock(stateFile(tenant.id), async () => {
    const state = readJson(stateFile(tenant.id), { sent: {} });
    const byLead = new Map();
    for (const l of recentTranscript(tenant.id, now)) {
      if (!l.lead) continue;
      if (!byLead.has(l.lead)) byLead.set(l.lead, []);
      byLead.get(l.lead).push(l);
    }
    let queued = 0;
    for (const lead of Object.values(readLeads(tenant.id))) {
      const sentUpTo = state.sent[lead.id] || "";
      const lines = (byLead.get(lead.id) || []).filter((l) => l.at > sentUpTo).sort((a, b) => String(a.at).localeCompare(String(b.at)));
      if (!lines.length || now - Date.parse(lines.at(-1).at) < VISIT_IDLE_MS) continue;
      await enqueueLeadEvent(tenant.id, { format: "digidend", url, fields: row(lead, { conversations: conversationText(lines) }) });
      state.sent[lead.id] = lines.at(-1).at;
      queued++;
    }
    if (queued) await writeJsonAtomic(stateFile(tenant.id), state);
    return queued;
  });
}

/** multipart/form-data body, as PHP's curl sends an array in CURLOPT_POSTFIELDS. */
export function formData(fields) {
  const boundary = `----monogram${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
  const esc = (k) => String(k).replace(/["\r\n]/g, "_");
  const body = Object.entries(fields)
    .map(([k, v]) => `--${boundary}\r\nContent-Disposition: form-data; name="${esc(k)}"\r\n\r\n${String(v ?? "")}\r\n`)
    .join("") + `--${boundary}--\r\n`;
  return { body: Buffer.from(body, "utf8"), contentType: `multipart/form-data; boundary=${boundary}` };
}
