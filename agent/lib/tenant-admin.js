// Tenant registration and management, shared by the admin panel and the admin CLI.
// All input is validated here; the registry write re-validates every tenant (lib/tenants.js updateRegistry).
import fs from "node:fs";
import { safeRequest } from "./ssrf.js";
import { load } from "cheerio";
import { extract } from "./extract.js";
import { getTenant, listTenants, updateRegistry, generatePublicKey, embedSnippet, originOf, parseSite, siteConflict, VISITOR_MODES } from "./tenants.js";
import { setSecret, getSecret, listSecretKinds } from "./secrets.js";
import { appendLine, isTenantId, markTenantDeleted, platformPath, readLines, tenantPath, tenantDir, writeJsonAtomic } from "./store.js";
import { forgetUsage } from "./usage.js";
import { forgetConversations } from "./conversations.js";
import { forgetOtps } from "./otp.js";
import { forgetIndex } from "./snapshots.js";
import { forgetDirectory } from "./directory.js";
import { KNOWLEDGE_DIR } from "./config.js";
import path from "node:path";
import { readLivePointer, readLiveSnapshot } from "./snapshots.js";
import { readLeads } from "./leads.js";
import { usageSummary } from "./usage.js";
import { slotMinute } from "./schedule.js";
import { isEmail } from "./staff.js";
import { digidendUrl } from "./digidend.js";
import { DbConfigError, parseDbInput, testDbConfig, getDbConfig, saveDbConfig, dbSummary } from "./tenant-db.js";

/**
 * The tenant's own Interakt API key (Interakt → Settings → Developer Setting). Optional: without it the
 * platform's key from .env is used, so codes come from CompuBrain's WhatsApp number. A pasted
 * "Basic …" prefix is accepted. Never returned by any endpoint once saved.
 */
function parseInteraktKey(v) {
  const s = str(v, 600).replace(/^basic\s+/i, "");
  if (!s) return "";
  if (!/^[A-Za-z0-9+/=_-]{16,512}$/.test(s)) throw new InputError("That doesn't look like an Interakt API key. Copy it from Interakt → Settings → Developer Setting.", "interakt_api_key");
  return s;
}

/** Checks the tenant's MySQL details (connects and creates the `chatbot` table). Errors point at the field. */
async function checkDb(input, existing) {
  try {
    const cfg = parseDbInput(input, existing);
    await testDbConfig(cfg);
    return cfg;
  } catch (e) {
    if (e instanceof DbConfigError) throw new InputError(e.message, e.field);
    throw e;
  }
}

/** A brand colour the assistant can use for buttons: not too close to white, black or grey. */
function usableBrandColor(hex6) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex6.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const lightness = (max + min) / 2;
  const saturation = max === min ? 0 : (max - min) / (1 - Math.abs(2 * lightness - 1));
  return lightness > 0.12 && lightness < 0.85 && saturation > 0.25;
}

/** The tenant id for a website: its host name without "www.", e.g. https://www.rajoo.com → rajoo.com. */
function domainId(url) {
  try { return new URL(url).hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, ""); } catch { return ""; }
}

export class InputError extends Error {
  constructor(message, field) {
    super(message);
    this.field = field;
  }
}

export const audit = (actor, command, tenant, details = {}) =>
  appendLine(platformPath("audit.jsonl"), { at: new Date().toISOString(), actor, command, tenant, ...details });

const str = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max) : "");

function httpUrl(v, field, label) {
  const s = str(v, 500);
  if (!s) return "";
  const withScheme = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  if (!originOf(withScheme)) throw new InputError(`${label} must be a website address like https://example.com`, field);
  return new URL(withScheme).href;
}

/**
 * Team WhatsApp numbers that get lead alerts (UNVERIFIED when a visitor asks for a code, VERIFIED when they
 * enter it), and the approved Interakt template used for them. No numbers means no alerts.
 */
function parseAlerts(input) {
  const alertNumbers = [...new Set(String(input.alertNumbers || "")
    .split(/[\n,;]+/)
    .map((n) => n.trim())
    .filter(Boolean)
    .map((n) => {
      const d = n.replace(/[^\d+]/g, "");
      if (!/^\+?\d{10,15}$/.test(d)) throw new InputError(`"${n}" is not a valid WhatsApp number.`, "alertNumbers");
      return d.startsWith("+") ? d : `+${d.length === 10 ? "91" : ""}${d}`;
    }))];
  if (alertNumbers.length > 10) throw new InputError("Add at most 10 numbers for alerts.", "alertNumbers");
  const alertTemplate = str(input.alertTemplate, 100);
  if (alertNumbers.length && !/^[a-z0-9_]{2,100}$/.test(alertTemplate)) throw new InputError("Enter the approved WhatsApp template name for team alerts.", "alertTemplate");
  return { alertNumbers, alertTemplate };
}

const ALERTS_NEED_KEY = "Team alerts are sent from the tenant's own WhatsApp Business number: enter its Interakt API key, or remove the alert numbers.";

const MAX_SITES = 20;

/**
 * Other websites of the same client, one per line: a subdomain ("pay.example.com") or a section of a site
 * ("example.com/blog"). Each is crawled and the assistant may appear on it. The main site itself is skipped.
 */
function parseSitesInput(raw, mainUrl = "") {
  const main = mainUrl ? parseSite(mainUrl) : null;
  const out = [];
  for (const s of String(raw || "").split(/[\s,]+/).filter(Boolean)) {
    const site = parseSite(httpUrl(s, "sites", "Other website"));
    if (!site.host.includes(".") && site.host !== "localhost") throw new InputError(`"${s}" is not a website address. Use one like https://pay.example.com or https://example.com/blog`, "sites");
    if (main && site.host === main.host && site.path === "/") continue;
    if (!out.includes(site.url)) out.push(site.url);
  }
  if (out.length > MAX_SITES) throw new InputError(`Add at most ${MAX_SITES} other websites.`, "sites");
  return out;
}

function validTimezone(tz) {
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; }
}

/** Fetches the home page (SSRF-safe) to confirm the site is reachable and suggest a name and id. */
async function probeWebsite(rawUrl) {
  const url = httpUrl(rawUrl, "websiteUrl", "Website URL");
  if (!url) throw new InputError("Enter the website address.", "websiteUrl");
  let r;
  try {
    r = await safeRequest(url, { headers: { "User-Agent": "MonogramBot/2.0 (setup check)", Accept: "text/html" }, timeoutMs: 15_000, allowPrivate: process.env.ALLOW_PRIVATE_CRAWL === "1" });
  } catch (e) {
    throw new InputError(`We couldn't reach that website (${e.message}).`, "websiteUrl");
  }
  if (r.status >= 400) throw new InputError(`The website answered with HTTP ${r.status}. Check the address, or whether it blocks our server.`, "websiteUrl");
  const final = new URL(r.finalUrl);
  const host = final.hostname.replace(/^www\./, "");
  const title = String(r.headers["content-type"] || "").includes("html") ? extract(r.body.toString("utf8"), final.href).title : "";
  const suggestedId = domainId(final.href);
  const found = String(r.headers["content-type"] || "").includes("html") ? detectFromHtml(r.body.toString("utf8"), final) : {};
  return {
    websiteUrl: final.origin,
    host,
    title,
    ...found,
    timezone: guessTimezone(host),
    suggestedName: title.split(/\s[|–—:-]\s|[|–—]/)[0].trim().slice(0, 100) || host,
    suggestedId,
    allowedOrigins: [...new Set([final.origin, `https://${host}`, `https://www.${host}`])],
  };
}


/** Brand colour (meta theme-color) and contact page (first same-site link that mentions "contact"). */
function detectFromHtml(html, final) {
  const $ = load(html);
  const out = {};
  // theme-color is often the page background (white, light grey, black), which would make the assistant's
  // buttons invisible. Use it only when it is a real colour; otherwise the default orange stays.
  for (const el of $('meta[name="theme-color"]').toArray()) {
    const theme = String($(el).attr("content") || "").trim();
    const hex = theme.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!hex) continue;
    const full = (hex[1].length === 3 ? hex[1].replace(/./g, (c) => c + c) : hex[1]).toLowerCase();
    if (usableBrandColor(full)) { out.color = `#${full}`; break; }
  }
  const host = final.hostname.replace(/^www\./, "");
  $("a[href]").each((_, a) => {
    if (out.contactUrl) return;
    const text = `${$(a).attr("href")} ${$(a).text()}`.toLowerCase();
    if (!/contact/.test(text)) return;
    try {
      const u = new URL($(a).attr("href"), final.href);
      if (/^https?:$/.test(u.protocol) && u.hostname.replace(/^www\./, "") === host) out.contactUrl = u.origin + u.pathname;
    } catch { /* ignore bad links */ }
  });
  return out;
}

/** Nightly crawl time zone from the domain ending; India by default. */
function guessTimezone(host) {
  const tld = host.split(".").pop();
  const zones = { in: "Asia/Kolkata", ae: "Asia/Dubai", uk: "Europe/London", au: "Australia/Sydney", sg: "Asia/Singapore", ca: "America/Toronto", de: "Europe/Berlin", fr: "Europe/Paris", nz: "Pacific/Auckland", za: "Africa/Johannesburg", sa: "Asia/Riyadh", qa: "Asia/Qatar", jp: "Asia/Tokyo", us: "America/New_York" };
  return zones[tld] || "Asia/Kolkata";
}

/** Validates the registration form into a registry entry. */
function buildEntry(input, existing = null) {
  const websiteUrl = httpUrl(input.websiteUrl, "websiteUrl", "Website URL");
  if (!websiteUrl) throw new InputError("Enter the website address.", "websiteUrl");
  const origin = new URL(websiteUrl).origin;
  const host = new URL(websiteUrl).hostname.replace(/^www\./, "");
  const name = str(input.businessName, 100);
  if (name.length < 2) throw new InputError("Enter the business name.", "businessName");
  const contactName = str(input.contactName, 100);
  const contactEmail = str(input.contactEmail, 200).toLowerCase();
  if (contactEmail && !isEmail(contactEmail)) throw new InputError("Enter a valid contact email.", "contactEmail");
  const contactPhone = str(input.contactPhone, 20);
  if (contactPhone && !/^\+?[\d\s()-]{8,20}$/.test(contactPhone)) throw new InputError("Enter a valid contact phone number.", "contactPhone");
  const mode = str(input.mode, 20) || "lead_form";
  if (!VISITOR_MODES.includes(mode)) throw new InputError("Choose how visitors sign in.", "mode");
  const timezone = str(input.timezone, 60) || "Asia/Kolkata";
  if (!validTimezone(timezone)) throw new InputError("Choose a valid time zone.", "timezone");
  const color = str(input.color, 9) || "#f26a21";
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) throw new InputError("Brand colour must look like #f26a21.", "color");
  const maxQuestions = Number(input.maxQuestions || 20);
  if (!Number.isInteger(maxQuestions) || maxQuestions < 1 || maxQuestions > 200) throw new InputError("Questions per chat must be 1–200.", "maxQuestions");
  const contactUrl = httpUrl(input.contactUrl, "contactUrl", "Contact page");
  const sites = parseSitesInput(input.sites, origin);
  const { alertNumbers, alertTemplate } = parseAlerts(input);
  const greeting = str(input.greeting, 300);
  const instructions = str(input.instructions, 6000);
  const countryCodes = String(input.countryCodes || "91").split(/[\s,]+/).filter(Boolean);
  if (!countryCodes.every((c) => c === "*" || /^\d{1,4}$/.test(c))) throw new InputError("Country codes must be numbers like 91, or * for any.", "countryCodes");

  const base = existing ? structuredClone(existing) : { publicKey: generatePublicKey(), status: "active", createdAt: new Date().toISOString() };
  const sameSite = existing && originOf(existing.tenantUrl) === origin;
  const startUrls = sameSite && existing.crawl?.startUrls?.length ? existing.crawl.startUrls : [`${origin}/`];
  const askAt = sameSite && existing.visitor?.askAt && existing.visitor.askAt <= maxQuestions ? existing.visitor.askAt : Math.max(1, maxQuestions - 2);
  return {
    ...base,
    name,
    tenantUrl: origin,
    allowedOrigins: [...new Set([origin, `https://${host}`, `https://www.${host}`])], // + every site's origin, added on load
    sites,
    contact: { name: contactName, email: contactEmail, phone: contactPhone },
    crawl: { ...(base.crawl || {}), startUrls, timezone },
    assistant: { ...(base.assistant || {}), color, greeting, contactUrl, instructions },
    visitor: { ...(base.visitor || {}), mode, maxQuestions, askAt, allowedCountryCodes: countryCodes },
    notify: { ...(base.notify || {}), numbers: alertNumbers, template: alertTemplate, language: base.notify?.language || "en" },
  };
}

async function registerTenant(input, actor) {
  const id = str(input.tenantId, 40).toLowerCase();
  if (!isTenantId(id)) throw new InputError("Tenant ID must be the website domain, e.g. example.com.", "tenantId");
  const entry = buildEntry(input);
  markTenantDeleted(id, false); // in case this domain was deleted earlier in this process
  await updateRegistry((tenants) => {
    if (tenants[id]) throw new InputError(`Tenant ID "${id}" is already taken.`, "tenantId");
    if (Object.values(tenants).some((t) => originOf(t.tenantUrl) === entry.tenantUrl)) throw new InputError("This website is already registered.", "websiteUrl");
    const taken = siteConflict(tenants, id, entry);
    if (taken) throw new InputError(taken, entry.sites.some((u) => taken.startsWith(u)) ? "sites" : "websiteUrl");
    tenants[id] = entry;
  });
  await audit(actor, "tenant:register", id, { url: entry.tenantUrl });
  return tenantDetails(id);
}

/**
 * Registration from the admin panel: staff give only the website URL and a name; everything else is
 * worked out here. The site is fetched once (reachability, final address after redirects, brand colour,
 * contact page), the tenant ID comes from the name, and the rest uses safe defaults that can be changed
 * later under Edit settings.
 */
export async function quickRegister(input, actor) {
  const name = str(input.name, 100);
  if (!str(input.websiteUrl, 500)) throw new InputError("Enter the website address.", "websiteUrl");
  if (name.length < 2) throw new InputError("Enter a name (at least 2 characters).", "name");
  try { parseDbInput(input); } catch (e) { throw new InputError(e.message, e.field); } // all four DB fields first
  const interaktKey = parseInteraktKey(input.interakt_api_key);
  const alerts = parseAlerts(input);
  if (alerts.alertNumbers.length && !interaktKey) throw new InputError(ALERTS_NEED_KEY, "interakt_api_key");
  parseSitesInput(input.sites); // format check before anything is fetched or created
  const site = await probeWebsite(input.websiteUrl);
  if (Object.values(listTenants()).some((t) => originOf(t.tenantUrl) === site.websiteUrl)) throw new InputError("This website is already registered.", "websiteUrl");
  const db = await checkDb(input); // connects, creates table `chatbot` if missing
  const id = domainId(site.websiteUrl); // saved under the domain (rajoo.com); the name is only shown in the UI
  if (!isTenantId(id)) throw new InputError("This website address can't be used as a tenant ID.", "websiteUrl");
  if (getTenant(id)) throw new InputError(`${id} is already registered.`, "websiteUrl");
  const t = await registerTenant(
    {
      tenantId: id,
      websiteUrl: site.websiteUrl,
      businessName: name,
      mode: "required_otp", // same as compubrain.com: WhatsApp code before the first answer
      timezone: site.timezone,
      color: site.color || "#f26a21",
      contactUrl: site.contactUrl || "",
      maxQuestions: 20,
      countryCodes: "91",
      sites: input.sites || "",
      alertNumbers: alerts.alertNumbers.join(", "),
      alertTemplate: alerts.alertTemplate,
    },
    actor,
  );
  await saveDbConfig(id, db);
  await audit(actor, "tenant:lead-db", id, { server: db.host, database: db.database });
  if (interaktKey) {
    await setSecret(id, "interaktApiKey", interaktKey);
    await audit(actor, "tenant:interakt-key", id, { action: "set" });
  }
  return tenantDetails(id);
}

export async function updateTenantSettings(id, input, actor) {
  if (!getTenant(id)) throw new InputError("Unknown tenant.", "tenantId");
  // Lead database: only when the server field is filled in; a blank password keeps the saved one.
  const cur = dbSummary(id);
  const dbChanged = str(input.db_server, 255) && (!cur || input.db_password || str(input.db_server, 255).toLowerCase() !== cur.server || str(input.db_username, 80) !== cur.username || str(input.db_database, 64) !== cur.database);
  const db = dbChanged ? await checkDb(input, getDbConfig(id)) : null;
  const interaktKey = parseInteraktKey(input.interakt_api_key); // blank keeps the saved key
  const keepsKey = listSecretKinds(id).includes("interaktApiKey") && input.interakt_remove !== true;
  if (parseAlerts(input).alertNumbers.length && !interaktKey && !keepsKey) throw new InputError(ALERTS_NEED_KEY, "interakt_api_key");
  await updateRegistry((tenants) => {
    const before = tenants[id];
    const next = buildEntry(input, before);
    next.publicKey = before.publicKey; // the key never changes here (rotateKey does that)
    const taken = siteConflict(tenants, id, next);
    if (taken) throw new InputError(taken, next.sites.some((u) => taken.startsWith(u)) ? "sites" : "websiteUrl");
    tenants[id] = next;
  });
  if (interaktKey || input.interakt_remove === true) {
    await setSecret(id, "interaktApiKey", interaktKey || "");
    await audit(actor, "tenant:interakt-key", id, { action: interaktKey ? "set" : "remove" });
  }
  if (db) {
    await saveDbConfig(id, db);
    await audit(actor, "tenant:lead-db", id, { server: db.host, database: db.database });
  }
  await audit(actor, "tenant:update", id);
  return tenantDetails(id);
}

/**
 * Moves a tenant to a new id (e.g. "rajoo" → "rajoo.com"): registry entry, data/tenants/<id>/ and
 * knowledge/<id>/. Secrets are encrypted with a key and label tied to the id, so they are decrypted with the
 * old id and encrypted again with the new one. Visitor sign-ins issued under the old id stop working (they
 * sign in again). Stop the worker first so no crawl writes to the old folder meanwhile.
 */
export async function renameTenant(oldId, newId, actor) {
  if (!getTenant(oldId)) throw new InputError(`Unknown tenant "${oldId}".`);
  if (!isTenantId(newId)) throw new InputError(`"${newId}" is not a valid tenant ID (use the domain, e.g. example.com).`);
  if (getTenant(newId) || fs.existsSync(tenantDir(newId))) throw new InputError(`"${newId}" is already in use.`);
  markTenantDeleted(newId, false);
  const secrets = Object.fromEntries(listSecretKinds(oldId).map((k) => [k, getSecret(oldId, k)]));
  if (fs.existsSync(tenantDir(oldId))) {
    fs.mkdirSync(path.dirname(tenantDir(newId)), { recursive: true });
    fs.renameSync(tenantDir(oldId), tenantDir(newId));
  }
  fs.rmSync(tenantPath(newId, "secrets.json"), { force: true });
  for (const [k, v] of Object.entries(secrets)) await setSecret(newId, k, v);
  const kOld = path.join(KNOWLEDGE_DIR, oldId), kNew = path.join(KNOWLEDGE_DIR, newId);
  if (fs.existsSync(kOld)) fs.renameSync(kOld, kNew);
  await updateRegistry((tenants) => {
    tenants[newId] = tenants[oldId];
    delete tenants[oldId];
  });
  await audit(actor, "tenant:rename", newId, { from: oldId });
  return tenantDetails(newId);
}

/**
 * Deletes a tenant for good: its registry entry (the embed code stops working at once), everything under
 * data/tenants/<id>/ (crawls, leads, transcripts, usage, encrypted keys and DB login) and knowledge/<id>/.
 * Staff must type the tenant's domain to confirm. Leads already written to the tenant's OWN MySQL database
 * are theirs and are not touched. Recorded in the audit log.
 */
export async function deleteTenant(id, confirmText, actor) {
  const t = getTenant(id);
  if (!t) throw new InputError("Unknown tenant.");
  if (String(confirmText || "").trim().toLowerCase() !== id) throw new InputError(`Type ${id} to confirm.`, "confirm");
  await updateRegistry((tenants) => { delete tenants[id]; });
  markTenantDeleted(id); // a chat or crawl still running can't re-create the folder
  for (const forget of [forgetUsage, forgetConversations, forgetOtps, forgetIndex, forgetDirectory]) forget(id);
  fs.rmSync(tenantDir(id), { recursive: true, force: true });
  fs.rmSync(path.join(KNOWLEDGE_DIR, id), { recursive: true, force: true });
  await audit(actor, "tenant:delete", id, { name: t.name, url: t.tenantUrl });
  return { deleted: id };
}

export async function setTenantStatus(id, status, actor) {
  await updateRegistry((tenants) => {
    if (!tenants[id]) throw new InputError("Unknown tenant.");
    tenants[id].status = status;
  });
  await audit(actor, `tenant:${status === "active" ? "resume" : "pause"}`, id);
  return tenantDetails(id);
}

export async function rotateKey(id, actor) {
  await updateRegistry((tenants) => {
    if (!tenants[id]) throw new InputError("Unknown tenant.");
    tenants[id].publicKey = generatePublicKey();
  });
  await audit(actor, "tenant:rotate-key", id);
  return tenantDetails(id);
}

/** Asks the worker to crawl this tenant on its next tick (within ~30 s). */
export async function requestCrawl(id, actor) {
  if (!getTenant(id)) throw new InputError("Unknown tenant.");
  await writeJsonAtomic(tenantPath(id, "crawl-request.json"), { at: new Date().toISOString(), by: actor });
  await audit(actor, "crawl:request", id);
}

export function crawlRequested(id) {
  return fs.existsSync(tenantPath(id, "crawl-request.json"));
}

export function clearCrawlRequest(id) {
  fs.rmSync(tenantPath(id, "crawl-request.json"), { force: true });
}

export function tenantSummary(t) {
  const runs = readLines(tenantPath(t.id, "crawl-runs.jsonl"));
  const last = runs.at(-1) || null;
  const leads = Object.values(readLeads(t.id));
  return {
    id: t.id,
    name: t.name,
    websiteUrl: t.tenantUrl,
    status: t.status,
    mode: t.visitor.mode,
    createdAt: t.createdAt || null,
    live: Boolean(readLivePointer(t.id)),
    lastCrawl: last ? { status: last.status, finishedAt: last.finishedAt, pages: last.pages ?? null, reason: last.reason || "" } : null,
    crawlQueued: crawlRequested(t.id),
    leads: leads.length,
    verifiedLeads: leads.filter((l) => l.verified).length,
    questionsToday: usageSummary(t.id).today.questions,
  };
}

/** Allowed origins added before "Other websites" existed: shown in that box, so the next save turns them into sites. */
function extraOriginsOf(t) {
  const known = new Set(tenantSitesOrigins(t));
  return t.allowedOrigins.filter((o) => !known.has(o)).map((o) => `${o}/`);
}

function tenantSitesOrigins(t) {
  return [t.tenantUrl, ...t.sites].map(parseSite).filter(Boolean).flatMap((x) => {
    const proto = new URL(x.origin).protocol;
    return [x.origin, `${proto}//${x.host}`, `${proto}//www.${x.host}`, `https://${x.host}`, `https://www.${x.host}`];
  });
}

export function tenantDetails(id, monogramUrl) {
  const t = getTenant(id);
  if (!t) return null;
  const snap = readLiveSnapshot(id);
  const { today, month } = usageSummary(id);
  return {
    ...tenantSummary(t),
    embedCode: embedSnippet(t, monogramUrl),
    publicKey: t.publicKey,
    allowedOrigins: t.allowedOrigins,
    sites: t.sites,
    nightlyCrawl: `23:${String(slotMinute(id)).padStart(2, "0")} ${t.crawl.timezone}`,
    snapshot: snap ? { id: snap.id, createdAt: snap.createdAt, pages: snap.pages.length } : null,
    crawlHistory: readLines(tenantPath(id, "crawl-runs.jsonl")).slice(-10).reverse().map((r) => ({ status: r.status, finishedAt: r.finishedAt, pages: r.pages ?? null, added: r.added ?? 0, changed: r.changed ?? 0, removed: r.removed ?? 0, failed: r.failed ?? 0, reason: r.reason || "" })),
    usage: { today, month },
    limits: t.limits,
    secrets: listSecretKinds(id),
    leadDb: dbSummary(id),
    whatsapp: listSecretKinds(id).includes("interaktApiKey") ? "own" : "platform",
    digidend: digidendUrl(t),
    form: {
      db_server: dbSummary(id)?.server || "",
      db_username: dbSummary(id)?.username || "",
      db_database: dbSummary(id)?.database || "",
      websiteUrl: t.tenantUrl,
      businessName: t.name,
      tenantId: t.id,
      contactName: t.contact?.name || "",
      contactEmail: t.contact?.email || "",
      contactPhone: t.contact?.phone || "",
      mode: t.visitor.mode,
      timezone: t.crawl.timezone,
      color: t.assistant.color,
      maxQuestions: t.visitor.maxQuestions,
      contactUrl: t.assistant.contactUrl === t.tenantUrl ? "" : t.assistant.contactUrl,
      greeting: t.assistant.greeting,
      instructions: t.assistant.instructions,
      sites: [...t.sites, ...extraOriginsOf(t)].join("\n"),
      alertNumbers: (t.notify.numbers || []).join(", "),
      alertTemplate: t.notify.template || "",
      countryCodes: (t.visitor.allowedCountryCodes || []).join(", "),
    },
  };
}

export function tenantLeads(id) {
  return Object.values(readLeads(id))
    .sort((a, b) => String(b.lastSeen).localeCompare(String(a.lastSeen)))
    .slice(0, 500)
    .map((l) => ({ name: l.name, phone: `+${l.phone}`, verified: l.verified, page: l.page, firstSeen: l.firstSeen, lastSeen: l.lastSeen, verifiedAt: l.verifiedAt || null }));
}
