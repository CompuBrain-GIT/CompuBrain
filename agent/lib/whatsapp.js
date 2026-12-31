// WhatsApp message delivery through Interakt. A tenant's own Interakt key (set at registration or under Edit
// settings) takes precedence over the platform key INTERAKT_API_KEY in .env. "console" logs codes (local testing).
import { getSecret } from "./secrets.js";

function splitPhone(digits, defaultCc = "91") {
  if (digits.startsWith(defaultCc) && digits.length === defaultCc.length + 10) return { countryCode: `+${defaultCc}`, phoneNumber: digits.slice(defaultCc.length) };
  if (digits.length > 10) return { countryCode: `+${digits.slice(0, digits.length - 10)}`, phoneNumber: digits.slice(-10) };
  return { countryCode: `+${defaultCc}`, phoneNumber: digits };
}

// Automated tests capture codes here (console provider only, never used by a real provider).
let testSender = null;
export function setTestOtpSender(fn) {
  testSender = fn;
}

export function providerFor(tenant) {
  return (tenant.otp.provider || process.env.OTP_PROVIDER || "console").toLowerCase();
}

function interaktKey(tenant) {
  return getSecret(tenant.id, "interaktApiKey") || process.env.INTERAKT_API_KEY || "";
}

/** Sends an Interakt template message. Resolves { ok, status, detail }. */
export async function interaktTemplate(tenant, digits, template) {
  const key = interaktKey(tenant);
  if (!key) return { ok: false, status: 0, detail: "No Interakt API key configured" };
  const endpoint = process.env.INTERAKT_ENDPOINT || "https://api.interakt.ai/v1/public/message/";
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Basic ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ...splitPhone(digits, tenant.visitor.defaultCountryCode), callbackData: `monogram-${tenant.id}`, type: "Template", template }),
      signal: AbortSignal.timeout(15_000),
    });
    const raw = await res.text();
    let json = null;
    try { json = JSON.parse(raw); } catch {}
    return { ok: res.ok && json?.result === true, status: res.status, detail: raw.slice(0, 300) };
  } catch (e) {
    return { ok: false, status: 0, detail: e.message };
  }
}

export async function sendOtpMessage(tenant, digits, code) {
  const provider = providerFor(tenant);
  if (provider === "interakt") {
    const template = { name: tenant.otp.template || process.env.INTERAKT_OTP_TEMPLATE || "otp_verification", languageCode: tenant.otp.language || process.env.INTERAKT_OTP_LANG || "en", bodyValues: [code] };
    if (tenant.otp.button !== false && process.env.INTERAKT_OTP_BUTTON !== "false") template.buttonValues = { 0: [code] };
    const r = await interaktTemplate(tenant, digits, template);
    if (!r.ok) throw new Error(`Interakt ${r.status}: ${r.detail}`);
    return;
  }
  if (provider === "console") {
    if (testSender) return testSender(tenant, digits, code);
    console.log(`[OTP test mode] tenant ${tenant.id}, code for ...${digits.slice(-4)}: ${code}`);
    return;
  }
  throw new Error(`Unknown OTP provider "${provider}"`);
}
