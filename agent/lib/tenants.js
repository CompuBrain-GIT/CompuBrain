// Tenant registry: data/tenants.json, re-read when it changes (no restart needed to add a tenant).
// A request is matched to a tenant only by its public key AND an allowed Origin (see resolveRequest).
import fs from "node:fs";
import crypto from "node:crypto";
import { PUBLIC_URL, TENANTS_FILE } from "./config.js";
import { isTenantId, writeJsonAtomic, withFileLock } from "./store.js";

export const VISITOR_MODES = ["open", "lead_form", "required_otp"];
const PUBLIC_KEY = /^pk_[A-Za-z0-9]{20,64}$/;
const ALLOW_LOCALHOST = process.env.ALLOW_LOCALHOST === "1";

const DEFAULTS = {
  status: "active",
  allowedOrigins: [],
  sites: [], // other websites of the same client: "https://pay.example.com" (whole host) or "https://example.com/blog" (a section)
  crawl: { startUrls: [], domains: [], paths: [], sitemaps: [], exclude: [], maxPages: 300, timezone: "Asia/Kolkata", render: false, userAgent: "" },
  assistant: { botName: "", title: "", greeting: "", color: "#f26a21", contactUrl: "", instructions: "", model: "", effort: "" },
  visitor: {
    mode: "lead_form",
    maxQuestions: 20,
    askAt: 18,
    tokenHours: 4,
    otpTtlSeconds: 300,
    allowedCountryCodes: ["91"],
    defaultCountryCode: "91",
    consentText: "",
    consentVersion: "1",
    recaptchaSiteKey: "",
    recaptchaMinScore: 0.5,
  },
  otp: { provider: "", template: "", language: "", button: true },
  notify: { numbers: [], template: "", fallbackTemplate: "", language: "en" },
  limits: { questionsPerDay: 1000, tokensPerMonth: 50_000_000, otpPerDay: 300, questionsPerIpPerDay: 150 },
  retentionDays: 365,
  tokenEpoch: 0,
};

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

function merge(base, over) {
  if (!isObj(over)) return structuredClone(base);
  const out = structuredClone(base);
  for (const [k, v] of Object.entries(over)) out[k] = isObj(v) && isObj(base[k]) ? merge(base[k], v) : v;
  return out;
}

export function originOf(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    return u.origin;
  } catch {
    return "";
  }
}

const bareHost = (h) => String(h).toLowerCase().replace(/^www\./, "");

/**
 * Reads one website address of a tenant. A root address ("https://pay.example.com/") means the whole host;
 * any other path ("https://example.com/blog") means only that section: /blog and the pages under it.
 */
export function parseSite(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const path = u.pathname.replace(/\/+$/, "") || "/";
    return { url: u.origin + (path === "/" ? "/" : path), origin: u.origin, host: bareHost(u.hostname), path };
  } catch {
    return null;
  }
}

/** True when two sites can share pages: same host and one path inside the other. */
export function sitesOverlap(a, b) {
  if (a.host !== b.host) return false;
  if (a.path === "/" || b.path === "/") return true;
  return a.path === b.path || a.path.startsWith(b.path + "/") || b.path.startsWith(a.path + "/");
}

/** The main website plus the other websites, each as { url, origin, host, path }. */
export function tenantSites(t) {
  return [parseSite(t.tenantUrl), ...(t.sites || []).map(parseSite)].filter(Boolean);
}

/**
 * Finds a website of `entry` that another tenant already uses (same host, overlapping path), so two
 * clients never crawl or answer for the same pages. `tenants` is { id: entry }. Returns a message or "".
 */
export function siteConflict(tenants, id, entry) {
  const mine = tenantSites(entry);
  for (const [otherId, other] of Object.entries(tenants)) {
    if (otherId === id || !other) continue;
    for (const a of mine) for (const b of tenantSites(other)) {
      if (sitesOverlap(a, b)) return `${a.url} is already part of ${otherId}${b.url === a.url ? "" : ` (${b.url})`}.`;
    }
  }
  return "";
}

/** Fills defaults and checks a tenant entry. Throws with a readable list of problems. */
export function normalizeTenant(id, raw) {
  const t = merge(DEFAULTS, raw);
  t.id = id;
  const problems = [];
  if (!isTenantId(id)) problems.push("id must be the website domain, e.g. example.com (lowercase letters, digits, dashes and dots)");
  if (!t.name || typeof t.name !== "string") problems.push("name is required");
  if (!PUBLIC_KEY.test(t.publicKey || "")) problems.push("publicKey must look like pk_ followed by 20+ letters/digits");
  if (!originOf(t.tenantUrl)) problems.push("tenantUrl must be an http(s) URL");
  if (!["active", "paused"].includes(t.status)) problems.push("status must be active or paused");
  if (!VISITOR_MODES.includes(t.visitor.mode)) problems.push(`visitor.mode must be one of ${VISITOR_MODES.join(", ")}`);
  const sites = [];
  for (const raw of Array.isArray(t.sites) ? t.sites : []) {
    const site = parseSite(raw);
    if (!site) problems.push(`sites has a bad URL: ${raw}`);
    else if (!sites.some((x) => x.url === site.url)) sites.push(site);
  }
  t.sites = sites.map((x) => x.url);
  // The widget may appear on every site's origin, with and without www.
  const siteOrigins = sites.flatMap((x) => {
    const u = new URL(x.origin);
    return [x.origin, `${u.protocol}//${x.host}`, `${u.protocol}//www.${x.host}`];
  });
  t.allowedOrigins = [...new Set([originOf(t.tenantUrl), ...t.allowedOrigins.map(originOf), ...siteOrigins].filter(Boolean))];
  if (!t.crawl.startUrls.length) t.crawl.startUrls = [t.tenantUrl];
  for (const u of t.crawl.startUrls) if (!originOf(u)) problems.push(`crawl.startUrls has a bad URL: ${u}`);
  const hosts = t.crawl.startUrls.filter(originOf).map((u) => bareHost(new URL(u).hostname));
  // Whole hosts are crawled entirely; a site with a path adds only that section of its host.
  const domains = new Set([...hosts, ...t.crawl.domains.map(bareHost), ...sites.filter((x) => x.path === "/").map((x) => x.host)]);
  const paths = [...(Array.isArray(t.crawl.paths) ? t.crawl.paths : []), ...sites.filter((x) => x.path !== "/").map((x) => ({ host: x.host, path: x.path }))];
  t.crawl.domains = [...domains];
  t.crawl.paths = paths.filter((p, i) => p && p.host && p.path && !domains.has(bareHost(p.host)) && paths.findIndex((q) => q.host === p.host && q.path === p.path) === i);
  t.crawl.startUrls = [...new Set([...t.crawl.startUrls, ...sites.map((x) => x.url)])];
  if (!t.assistant.contactUrl) t.assistant.contactUrl = t.tenantUrl;
  if (!t.assistant.botName) t.assistant.botName = `${t.name}'s assistant`;
  if (!t.assistant.title) t.assistant.title = `Ask ${t.name}`;
  if (!t.visitor.consentText) t.visitor.consentText = `I agree that ${t.name} may contact me on WhatsApp or phone about my enquiry.`;
  const n = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;
  if (!n(t.visitor.maxQuestions, 1, 200)) problems.push("visitor.maxQuestions must be 1–200");
  if (!n(t.visitor.askAt, 1, 200)) problems.push("visitor.askAt must be 1–200");
  if (!n(t.visitor.tokenHours, 0.25, 72)) problems.push("visitor.tokenHours must be 0.25–72");
  if (!n(t.crawl.maxPages, 1, 5000)) problems.push("crawl.maxPages must be 1–5000");
  if (!n(t.retentionDays, 1, 3650)) problems.push("retentionDays must be 1–3650");
  try { new Intl.DateTimeFormat("en", { timeZone: t.crawl.timezone }); } catch { problems.push(`crawl.timezone is not a valid time zone: ${t.crawl.timezone}`); }
  if (problems.length) throw new Error(`Tenant "${id}": ${problems.join("; ")}`);
  return Object.freeze(t);
}

let cache = { mtime: -1, checkedAt: 0, byId: new Map(), byKey: new Map() };

function load() {
  const now = Date.now();
  if (now - cache.checkedAt < 2000 && cache.mtime !== -1) return cache;
  cache.checkedAt = now;
  let mtime = 0;
  try { mtime = fs.statSync(TENANTS_FILE).mtimeMs; } catch { mtime = 0; }
  if (mtime === cache.mtime) return cache;
  const raw = mtime ? JSON.parse(fs.readFileSync(TENANTS_FILE, "utf8")) : { tenants: {} };
  const byId = new Map(), byKey = new Map();
  for (const [id, entry] of Object.entries(raw.tenants || {})) {
    const t = normalizeTenant(id, entry); // a broken entry stops the load: better than serving a half-valid registry
    if (byKey.has(t.publicKey)) throw new Error(`Duplicate publicKey for tenants ${byKey.get(t.publicKey).id} and ${id}`);
    byId.set(id, t);
    byKey.set(t.publicKey, t);
  }
  cache = { mtime, checkedAt: now, byId, byKey };
  return cache;
}

export function getTenant(id) {
  return load().byId.get(id) || null;
}

export function listTenants() {
  return [...load().byId.values()];
}

function tenantByKey(key) {
  if (typeof key !== "string" || !PUBLIC_KEY.test(key)) return null;
  return load().byKey.get(key) || null;
}

function originAllowed(tenant, origin) {
  if (!origin || typeof origin !== "string") return false;
  if (ALLOW_LOCALHOST && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  return tenant.allowedOrigins.includes(origin);
}

/** The one way a browser request is matched to a tenant: a known public key, an allowed Origin, an active tenant. */
export function resolveRequest(key, origin) {
  const tenant = tenantByKey(key);
  if (!tenant || !originAllowed(tenant, origin)) return { error: 403 };
  if (tenant.status !== "active") return { error: 423, tenant };
  return { tenant };
}

/** Settings the widget needs. Nothing secret, nothing about other tenants. */
export function publicConfig(t) {
  const base = `${PUBLIC_URL}/v1/t/${t.publicKey}`;
  return {
    name: t.name,
    title: t.assistant.title,
    botName: t.assistant.botName,
    greeting: t.assistant.greeting,
    color: t.assistant.color,
    contactUrl: t.assistant.contactUrl,
    mode: t.visitor.mode,
    maxQuestions: t.visitor.maxQuestions,
    askAt: t.visitor.askAt,
    consentText: t.visitor.consentText,
    consentVersion: t.visitor.consentVersion,
    defaultCountryCode: t.visitor.defaultCountryCode,
    recaptchaSiteKey: t.visitor.recaptchaSiteKey || "",
    linkHosts: [...new Set([...t.crawl.domains, ...t.crawl.paths.map((p) => p.host)])],
    endpoints: { config: `${base}/config`, chat: `${base}/chat`, otpSend: `${base}/otp/send`, otpVerify: `${base}/otp/verify` },
  };
}

export function generatePublicKey() {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  return "pk_" + Array.from({ length: 28 }, () => alphabet[crypto.randomInt(0, alphabet.length)]).join("");
}

/** The code a tenant pastes into their website, before </body>. */
export function embedSnippet(t, monogramUrl = PUBLIC_URL) {
  return `<!-- ${t.name} AI assistant (Monogram) -->
<script>
  window.MonogramConfig = {
    tenantKey: "${t.publicKey}",
    tenantUrl: "${originOf(t.tenantUrl)}",
    monogramUrl: "${monogramUrl}"
  };
</script>
<script src="${monogramUrl}/v1/monogram.js" async></script>`;
}

/** Admin CLI only: read-modify-write the registry under a lock, validating every tenant before saving. */
export async function updateRegistry(mutator) {
  return withFileLock(TENANTS_FILE, async () => {
    let raw = { tenants: {} };
    try { raw = JSON.parse(fs.readFileSync(TENANTS_FILE, "utf8")); } catch (e) { if (e.code !== "ENOENT") throw e; }
    raw.tenants ||= {};
    const result = await mutator(raw.tenants);
    const keys = new Set();
    for (const [id, entry] of Object.entries(raw.tenants)) {
      const t = normalizeTenant(id, entry);
      if (keys.has(t.publicKey)) throw new Error(`Duplicate publicKey in ${id}`);
      keys.add(t.publicKey);
    }
    await writeJsonAtomic(TENANTS_FILE, raw, { mode: 0o644 });
    cache.mtime = -1;
    return result;
  });
}
