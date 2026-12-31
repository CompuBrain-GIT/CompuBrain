#!/usr/bin/env node
// Staff command-line tool for tenants. Runs on the server (it needs the master key and the data folder);
// tenants are registered and deleted in the admin panel (/admin). Every change is written to data/audit.jsonl.
//
//   node admin.js keygen                                  new MONOGRAM_MASTER_KEY value
//   node admin.js tenant:list | tenant:show <id> | tenant:snippet <id> [monogramUrl]
//   node admin.js tenant:set <id> <path> <json>          e.g. tenant:set acme visitor.maxQuestions 15
//   node admin.js tenant:rename <old-id> <new-id>        e.g. tenant:rename rajoo rajoo.com (stop the worker first)
//   node admin.js tenant:pause <id> | tenant:resume <id> | tenant:rotate-key <id> | token:revoke-all <id>
//   node admin.js secret:set <id> <kind> [value]          value from stdin when omitted (keeps it out of shell history)
//   node admin.js secret:list <id>
//   node admin.js crawl <id> [--force] | crawl:history <id> [n] | crawl:rollback <id> | crawl:candidate <id>
//   node admin.js lead:list <id> | lead:export <id> <phone> | lead:delete <id> <phone>
//   node admin.js usage <id>
//   node admin.js staff:add <email> | staff:list | staff:remove <email>   extra admin panel accounts (/admin);
//   the main admin login is ADMIN_EMAIL / ADMIN_PASSWORD in .env, applied when server.js starts
import "./env.js";
import fs from "node:fs";
import os from "node:os";
import crypto from "node:crypto";
import path from "node:path";
import { listTenants, getTenant, updateRegistry, embedSnippet } from "./lib/tenants.js";
import { setSecret, listSecretKinds, SECRET_KINDS } from "./lib/secrets.js";
import { crawlTenant } from "./lib/crawler.js";
import { rollback, readLivePointer } from "./lib/snapshots.js";
import { appendLine, platformPath, readLines, readJson, tenantPath } from "./lib/store.js";
import { readLeads, findLeadByPhone, deleteLeadByPhone } from "./lib/leads.js";
import { leadTranscripts } from "./lib/conversations.js";
import { usageSummary } from "./lib/usage.js";
import { normalizePhone } from "./lib/otp.js";
import { maskPhone } from "./lib/log.js";
import { addStaff, listStaff, removeStaff } from "./lib/staff.js";
import { renameTenant } from "./lib/tenant-admin.js";

const actor = process.env.ADMIN_ACTOR || os.userInfo().username;
const [cmd, ...rest] = process.argv.slice(2);
const flags = {};
const args = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith("--")) {
    const k = rest[i].slice(2);
    flags[k] = rest[i + 1] && !rest[i + 1].startsWith("--") ? rest[++i] : true;
  } else args.push(rest[i]);
}

const audit = (command, tenant, details = {}) => appendLine(platformPath("audit.jsonl"), { at: new Date().toISOString(), actor, command, tenant, ...details });
function need(t, id) {
  if (!t) throw new Error(`No tenant "${id}". See: node admin.js tenant:list`);
  return t;
}
const out = (v) => console.log(typeof v === "string" ? v : JSON.stringify(v, null, 2));

function setPath(obj, dotted, value) {
  const keys = dotted.split(".");
  if (keys.some((k) => !/^[A-Za-z][A-Za-z0-9]*$/.test(k))) throw new Error("Bad path");
  let o = obj;
  for (const k of keys.slice(0, -1)) o = o[k] && typeof o[k] === "object" ? o[k] : (o[k] = {});
  o[keys.at(-1)] = value;
}

async function readStdin() {
  if (process.stdin.isTTY) process.stderr.write("Value (input hidden is not supported; paste and press Enter): ");
  const chunks = [];
  for await (const c of process.stdin) {
    chunks.push(c);
    if (process.stdin.isTTY && String(c).includes("\n")) break;
  }
  return Buffer.concat(chunks).toString("utf8").trim();
}

const COMPUBRAIN_RULES = `Payments: give bank, UPI and SWIFT details exactly as written in the core knowledge, character for character; never retype them from memory or "correct" them. Point people to https://pay.compubrain.com/ for the QR code and online payment, and suggest confirming with Accounts (+91 75748 50000) before a large transfer. Explain the payment policy (100% advance, refunds) honestly and plainly, without sales spin.`;

const commands = {
  keygen() {
    out(`MONOGRAM_MASTER_KEY=${crypto.randomBytes(32).toString("hex")}`);
    console.error("Put this in the server's .env (both server.js and worker.js read it). Keep a copy in your password manager:\nlosing it makes stored secrets unreadable and signs out every visitor.");
  },

  "tenant:list"() {
    for (const t of listTenants()) {
      const live = readLivePointer(t.id);
      const lastRun = readLines(tenantPath(t.id, "crawl-runs.jsonl")).at(-1);
      out(`${t.id.padEnd(20)} ${t.status.padEnd(7)} ${t.visitor.mode.padEnd(13)} ${t.tenantUrl.padEnd(34)} live:${live?.snapshotId || "none"}  last crawl:${lastRun ? `${lastRun.status} ${lastRun.finishedAt}` : "never"}`);
    }
  },

  "tenant:show"() {
    const t = need(getTenant(args[0]), args[0]);
    const { today, month } = usageSummary(t.id);
    out({ tenant: t, secrets: listSecretKinds(t.id), live: readLivePointer(t.id), usage: { today, month }, lastCrawl: readLines(tenantPath(t.id, "crawl-runs.jsonl")).at(-1) || null });
    out(`\nEmbed code:\n${embedSnippet(t)}`);
  },

  "tenant:snippet"() {
    out(embedSnippet(need(getTenant(args[0]), args[0]), args[1]));
  },

  async "tenant:set"() {
    const [id, dotted, json] = args;
    if (!id || !dotted || json === undefined) throw new Error("Usage: tenant:set <id> <path> <json value>");
    if (dotted === "publicKey" || dotted === "id") throw new Error("Use tenant:rotate-key to change the public key.");
    let value;
    try { value = JSON.parse(json); } catch { value = json; }
    await updateRegistry((tenants) => {
      need(tenants[id], id);
      setPath(tenants[id], dotted, value);
    });
    await audit("tenant:set", id, { path: dotted, value: dotted.toLowerCase().includes("secret") ? "(hidden)" : value });
    out(`Updated ${id}.${dotted}`);
  },

  async "tenant:pause"() { await setStatus("paused"); },
  async "tenant:resume"() { await setStatus("active"); },

  async "tenant:rename"() {
    const [from, to] = args;
    if (!from || !to) throw new Error("Usage: tenant:rename <old-id> <new-id>   e.g. tenant:rename rajoo rajoo.com (stop the worker first)");
    await renameTenant(from, to, actor);
    out(`Renamed ${from} → ${to}. The embed key is unchanged.`);
  },

  async "tenant:rotate-key"() {
    const id = args[0];
    const key = generatePublicKey();
    await updateRegistry((tenants) => { need(tenants[id], id).publicKey = key; });
    await audit("tenant:rotate-key", id);
    out(`New public key for ${id}. The old embed code stops working now; send the client:\n\n${embedSnippet(getTenant(id))}`);
  },

  async "token:revoke-all"() {
    const id = args[0];
    await updateRegistry((tenants) => { need(tenants[id], id).tokenEpoch = Math.floor(Date.now() / 1000); });
    await audit("token:revoke-all", id);
    out(`All visitor sign-ins for ${id} issued before now are revoked; visitors verify again on their next question.`);
  },

  async "secret:set"() {
    const [id, kind] = args;
    need(getTenant(id), id);
    if (!SECRET_KINDS.includes(kind)) throw new Error(`kind must be one of: ${SECRET_KINDS.join(", ")}`);
    const value = args[2] ?? (await readStdin());
    if (kind === "leadWebhookUrl" && value && !/^https:\/\//.test(value)) throw new Error("leadWebhookUrl must start with https://");
    await setSecret(id, kind, value);
    await audit("secret:set", id, { kind, cleared: !value });
    out(value ? `Stored ${kind} for ${id} (encrypted).` : `Removed ${kind} for ${id}.`);
  },

  "secret:list"() {
    out(listSecretKinds(need(getTenant(args[0]), args[0]).id));
  },

  async crawl() {
    const t = need(getTenant(args[0]), args[0]);
    await audit("crawl", t.id, { force: !!flags.force });
    console.error(`Crawling ${t.tenantUrl} ...`);
    const r = await crawlTenant(t, { force: !!flags.force, allowPrivate: process.env.ALLOW_PRIVATE_CRAWL === "1" });
    out(r);
    if (r.status !== "succeeded") process.exitCode = 2;
  },

  "crawl:history"() {
    const n = Number(args[1] || 10);
    for (const r of readLines(tenantPath(need(getTenant(args[0]), args[0]).id, "crawl-runs.jsonl")).slice(-n)) {
      out(`${r.finishedAt}  ${r.status.padEnd(9)} pages:${r.pages ?? "-"} +${r.added ?? 0} ~${r.changed ?? 0} -${r.removed ?? 0} carried:${r.carried ?? 0} failed:${r.failed ?? 0}  ${r.reason || ""}`);
    }
  },

  async "crawl:rollback"() {
    const t = need(getTenant(args[0]), args[0]);
    const id = await rollback(t.id);
    await audit("crawl:rollback", t.id, { to: id });
    out(`${t.id} now answers from snapshot ${id}.`);
  },

  "crawl:candidate"() {
    const c = readJson(tenantPath(need(getTenant(args[0]), args[0]).id, "candidate.json"), null);
    out(c ? { id: c.id, rejected: c.rejected, pages: c.pages.map((p) => `${p.url} (${p.text.length} chars)`) } : "No rejected crawl is waiting.");
  },

  "lead:list"() {
    const t = need(getTenant(args[0]), args[0]);
    for (const l of Object.values(readLeads(t.id))) out(`${l.verified ? "VERIFIED  " : "unverified"} ${maskPhone(l.phone)}  ${l.name}  ${l.lastSeen}`);
  },

  async "lead:export"() {
    const t = need(getTenant(args[0]), args[0]);
    const phone = normalizePhone(args[1], t.visitor.defaultCountryCode);
    const lead = phone && findLeadByPhone(t.id, phone);
    if (!lead) throw new Error("No lead with that number.");
    await audit("lead:export", t.id, { lead: lead.id });
    out({ lead, transcripts: await leadTranscripts(t.id, lead.id) });
  },

  async "lead:delete"() {
    const t = need(getTenant(args[0]), args[0]);
    const phone = normalizePhone(args[1], t.visitor.defaultCountryCode);
    const lead = phone && findLeadByPhone(t.id, phone);
    if (!lead) throw new Error("No lead with that number.");
    const removed = await leadTranscripts(t.id, lead.id, { remove: true });
    await deleteLeadByPhone(t.id, phone);
    await audit("lead:delete", t.id, { lead: lead.id, transcripts: removed.length });
    out(`Deleted lead ${lead.id} and ${removed.length} transcript entries.`);
  },

  usage() {
    const t = need(getTenant(args[0]), args[0]);
    const { today, month } = usageSummary(t.id);
    out({ today, month, limits: t.limits });
  },

  async "staff:add"() {
    const email = args[0];
    if (!email) throw new Error("Usage: staff:add <email>");
    console.error("Choose a password (6+ characters). It is read from stdin, not the command line.");
    const password = process.env.STAFF_PASSWORD || (await readStdin());
    const r = await addStaff(email, password);
    await audit("staff:add", null, { email: r.email });
    out(`Staff account ${r.email} is ready. Sign in at ${process.env.PUBLIC_URL || "https://agent.compubrain.net.in"}/admin`);
  },

  "staff:list"() {
    for (const s of listStaff()) out(`${s.email.padEnd(36)} added ${s.createdAt}${s.fromEnv ? "  (from .env)" : ""}`);
  },

  async "staff:remove"() {
    await removeStaff(args[0]);
    await audit("staff:remove", null, { email: args[0] });
    out(`Removed ${args[0]} (their sessions end on the next request).`);
  },

};

async function setStatus(status) {
  const id = args[0];
  await updateRegistry((tenants) => { need(tenants[id], id).status = status; });
  await audit(`tenant:${status === "active" ? "resume" : "pause"}`, id);
  out(`${id} is now ${status}.`);
}

const fn = commands[cmd];
if (!fn) {
  console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith("//   ")).map((l) => l.slice(3)).join("\n"));
  process.exit(cmd ? 1 : 0);
}
try {
  await fn();
} catch (e) {
  console.error(`Error: ${e.message}`);
  process.exit(1);
}
