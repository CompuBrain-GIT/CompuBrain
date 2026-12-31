// Conversations are held by the server, not the browser: the browser sends only a conversation id and the new
// question, so it cannot rewrite what the assistant said or plant fake history. Each exchange is also written
// to the tenant's transcript files (data/tenants/<id>/transcripts/YYYY-MM.jsonl) as it happens.
import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import { appendLine, readLines, tenantPath, withFileLock, writeJsonAtomic } from "./store.js";

const IDLE_MS = 2 * 3600_000;
const live = new Map(); // `${tenantId}:${conversationId}` -> { id, tenantId, history, turns, leadId, createdAt, lastAt }
const ID = /^[0-9a-f-]{36}$/;

export function getOrCreateConversation(tenantId, conversationId) {
  if (typeof conversationId === "string" && ID.test(conversationId)) {
    const c = live.get(`${tenantId}:${conversationId}`);
    if (c && Date.now() - c.lastAt < IDLE_MS) return c;
  }
  const c = { id: crypto.randomUUID(), tenantId, history: [], turns: 0, leadId: null, createdAt: Date.now(), lastAt: Date.now() };
  live.set(`${tenantId}:${c.id}`, c);
  return c;
}

const monthFile = (tenantId, d = new Date()) => tenantPath(tenantId, "transcripts", `${d.toISOString().slice(0, 7)}.jsonl`);

export async function recordExchange(conversation, { question, answer, page, model, usage }) {
  conversation.history.push({ role: "user", content: question }, { role: "assistant", content: answer });
  conversation.history = conversation.history.slice(-24);
  conversation.lastAt = Date.now();
  const file = monthFile(conversation.tenantId);
  await withFileLock(file, () =>
    appendLine(file, { at: new Date().toISOString(), conversation: conversation.id, lead: conversation.leadId, turn: conversation.turns, page, question, answer, model, usage }),
  );
}

/** Deletes whole months older than the tenant's retention period. */
export async function purgeTranscripts(tenant, now = new Date()) {
  const dir = tenantPath(tenant.id, "transcripts");
  let names = [];
  try { names = fs.readdirSync(dir).filter((n) => /^\d{4}-\d{2}\.jsonl$/.test(n)); } catch { return 0; }
  const cutoff = new Date(now.getTime() - tenant.retentionDays * 86_400_000);
  let removed = 0;
  for (const n of names) {
    const [y, m] = n.slice(0, 7).split("-").map(Number);
    const monthEnd = new Date(Date.UTC(y, m, 1)); // first moment after that month
    if (monthEnd < cutoff) { await fsp.rm(tenantPath(tenant.id, "transcripts", n), { force: true }); removed++; }
  }
  return removed;
}

/** Everything stored for one lead (export), or removes it (deletion request). */
export async function leadTranscripts(tenantId, leadId, { remove = false } = {}) {
  const dir = tenantPath(tenantId, "transcripts");
  let names = [];
  try { names = fs.readdirSync(dir).filter((n) => /^\d{4}-\d{2}\.jsonl$/.test(n)); } catch { return []; }
  const found = [];
  for (const n of names) {
    const file = tenantPath(tenantId, "transcripts", n);
    await withFileLock(file, async () => {
      const rows = readLines(file);
      const mine = rows.filter((r) => r.lead === leadId);
      found.push(...mine);
      if (remove && mine.length) {
        const rest = rows.filter((r) => r.lead !== leadId);
        await writeJsonAtomic(file, rest.map((r) => JSON.stringify(r)).join("\n") + (rest.length ? "\n" : ""));
      }
    });
  }
  return found;
}

export function forgetConversations(tenantId) {
  for (const k of live.keys()) if (k.startsWith(`${tenantId}:`)) live.delete(k);
}


setInterval(() => { const now = Date.now(); for (const [k, c] of live) if (now - c.lastAt > IDLE_MS) live.delete(k); }, 15 * 60_000).unref();
