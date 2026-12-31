// WhatsApp alerts to a tenant's own team when a visitor requests a code (UNVERIFIED) and when they verify
// (VERIFIED). Recipients and templates come only from that tenant's "notify" settings: there is no global
// fallback that could send one tenant's lead to another. Alerts go only through the tenant's own Interakt
// account (never the platform key). Failures are logged and never block the visitor.
import { interaktTemplate } from "./whatsapp.js";
import { getSecret } from "./secrets.js";
import { log, maskPhone } from "./log.js";

// As chat.php: VERIFIED is sent every time (a code works once, so each verification is a new event); UNVERIFIED
// is not repeated when the visitor only asks for the code again within a few minutes.
const sentRecently = new Map(); // `${tenantId}:UNVERIFIED:${phone}` -> time
const DEDUPE_MS = 15 * 60_000;

export async function notifyTeam(tenant, status, { name, phone, page, message }) {
  const n = tenant.notify;
  if (!n.numbers?.length || !n.template) return 0; // no numbers entered: no alerts
  if (!getSecret(tenant.id, "interaktApiKey")) {
    log.warn("team alert skipped: the tenant has no Interakt key of its own", { tenant: tenant.id, status });
    return 0;
  }
  const key = `${tenant.id}:${status}:${phone}`;
  if (status === "UNVERIFIED" && Date.now() - (sentRecently.get(key) || 0) < DEDUPE_MS) return 0;
  // As chat.php shows it: "+91 9909979222" (country code, space, last 10 digits).
  const digitsOnly = String(phone).replace(/\D/g, "");
  const shown = digitsOnly.length > 10 ? `+${digitsOnly.slice(0, -10)} ${digitsOnly.slice(-10)}` : `+${digitsOnly}`;
  let reached = 0;
  for (const raw of n.numbers) {
    const to = String(raw).replace(/\D/g, "");
    if (to.length < 10) continue;
    const digits = to.length === 10 ? `${tenant.visitor.defaultCountryCode}${to}` : to;
    // Template body: {{1}} status, {{2}} name, {{3}} phone, {{4}} email, {{5}} page, {{6}} message
    let r = await interaktTemplate(tenant, digits, { name: n.template, languageCode: n.language || "en", bodyValues: [status, name, shown, "Not provided (chatbot)", page, message] });
    if (!r.ok && n.fallbackTemplate) {
      r = await interaktTemplate(tenant, digits, { name: n.fallbackTemplate, languageCode: n.language || "en", bodyValues: [name, shown, "Not provided (chatbot)", page] });
    }
    if (r.ok) reached++;
    else log.warn("team alert failed", { tenant: tenant.id, status, to: maskPhone(digits), http: r.status });
  }
  if (reached && status === "UNVERIFIED") sentRecently.set(key, Date.now());
  if (!reached) log.warn("team alert reached no number", { tenant: tenant.id, status });
  return reached;
}

setInterval(() => { const now = Date.now(); for (const [k, t] of sentRecently) if (now - t > DEDUPE_MS) sentRecently.delete(k); }, 3600_000).unref();
