// WhatsApp OTP verification + lead storage.
// OTP_PROVIDER = interakt → Interakt WhatsApp API (matches compubrain-config.php / public/api/_shared.php)
//              = meta     → WhatsApp Cloud API with an approved "authentication" template
//              = twilio   → Twilio Verify, WhatsApp channel (Twilio generates and checks codes)
//              = console  → test mode: the code is printed in the server log, nothing is sent
import crypto from "node:crypto";
import fs from "node:fs/promises";

const PROVIDER = (process.env.OTP_PROVIDER || "console").toLowerCase();
const DEFAULT_CC = process.env.DEFAULT_COUNTRY_CODE || "91";
const pending = new Map(); // phone -> { hash, expires, tries, sentAt, sends, name, siteId }

export function normalizePhone(raw) {
  let d = String(raw || "").replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = DEFAULT_CC + d.replace(/^0+/, "");
  else if (d.length === 10) d = DEFAULT_CC + d;
  return /^\d{10,15}$/.test(d) ? d : null; // E.164 digits without "+"
}

const hash = (code, phone) => crypto.createHash("sha256").update(`${phone}:${code}:${process.env.OTP_SECRET || "change-me"}`).digest("hex");

async function sendInterakt(phone, code) {
  const {
    INTERAKT_API_KEY,
    INTERAKT_ENDPOINT = "https://api.interakt.ai/v1/public/message/",
    INTERAKT_OTP_TEMPLATE = "otp_verification",
    INTERAKT_OTP_LANG = "en",
    INTERAKT_OTP_BUTTON = "true",
  } = process.env;
  if (!INTERAKT_API_KEY) throw new Error("INTERAKT_API_KEY is not configured");

  const template = { name: INTERAKT_OTP_TEMPLATE, languageCode: INTERAKT_OTP_LANG, bodyValues: [code] };
  if (INTERAKT_OTP_BUTTON !== "false") template.buttonValues = { 0: [code] };

  const target =
    phone.startsWith(DEFAULT_CC) && phone.length === DEFAULT_CC.length + 10
      ? { countryCode: `+${DEFAULT_CC}`, phoneNumber: phone.slice(DEFAULT_CC.length) }
      : phone.length > 10
        ? { countryCode: `+${phone.slice(0, phone.length - 10)}`, phoneNumber: phone.slice(-10) }
        : { fullPhoneNumber: `+${phone}` };

  const res = await fetch(INTERAKT_ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Basic ${INTERAKT_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ...target, callbackData: "website-chatbot-otp", type: "Template", template }),
  });
  const raw = await res.text();
  let json = null;
  try { json = JSON.parse(raw); } catch {}
  if (!res.ok || json?.result !== true) {
    throw new Error(`Interakt API ${res.status}: ${raw.slice(0, 300)}`);
  }
}

async function sendMeta(phone, code) {
  const { WA_TOKEN, WA_PHONE_NUMBER_ID, WA_TEMPLATE = "otp_verification", WA_TEMPLATE_LANG = "en" } = process.env;
  const res = await fetch(`https://graph.facebook.com/v21.0/${WA_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${WA_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone,
      type: "template",
      template: {
        name: WA_TEMPLATE,
        language: { code: WA_TEMPLATE_LANG },
        components: [
          { type: "body", parameters: [{ type: "text", text: code }] },
          { type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: code }] },
        ],
      },
    }),
  });
  if (!res.ok) throw new Error(`WhatsApp API ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

function twilioAuth() {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: tok } = process.env;
  return "Basic " + Buffer.from(`${sid}:${tok}`).toString("base64");
}
async function twilio(path, params) {
  const res = await fetch(`https://verify.twilio.com/v2/Services/${process.env.TWILIO_VERIFY_SID}/${path}`, {
    method: "POST",
    headers: { Authorization: twilioAuth(), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Twilio ${res.status}: ${j.message || ""}`);
  return j;
}

const OTP_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const generateOtp = () => Array.from({ length: 6 }, () => OTP_CHARS[crypto.randomInt(0, OTP_CHARS.length)]).join("");

export async function sendOtp({ phone, name, siteId }) {
  const now = Date.now();
  const p = pending.get(phone);
  if (p && now - p.sentAt < 30_000) return { ok: false, error: "Please wait 30 seconds before asking for a new code." };
  if (p && p.sends >= 5 && now - p.firstSent < 3600_000) return { ok: false, error: "Too many codes for this number. Try again in an hour." };

  const entry = { name, siteId, sentAt: now, firstSent: p?.firstSent && now - p.firstSent < 3600_000 ? p.firstSent : now, sends: (p && now - p.firstSent < 3600_000 ? p.sends : 0) + 1, tries: 0, expires: now + 10 * 60_000 };
  if (PROVIDER === "twilio") {
    await twilio("Verifications", { To: `+${phone}`, Channel: "whatsapp" });
  } else {
    const code = generateOtp();
    entry.hash = hash(code, phone);
    if (PROVIDER === "meta") await sendMeta(phone, code);
    else if (PROVIDER === "interakt") await sendInterakt(phone, code);
    else console.log(`[OTP test mode] code for +${phone}: ${code}`);
  }
  pending.set(phone, entry);
  return { ok: true };
}

export async function verifyOtp({ phone, code }) {
  const p = pending.get(phone);
  if (!p || Date.now() > p.expires) return { ok: false, error: "That code has expired. Ask for a new one." };
  if (++p.tries > 5) { pending.delete(phone); return { ok: false, error: "Too many wrong tries. Ask for a new code." }; }
  code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  let good = false;
  if (PROVIDER === "twilio") good = (await twilio("VerificationCheck", { To: `+${phone}`, Code: code })).status === "approved";
  else good = !!p.hash && crypto.timingSafeEqual(Buffer.from(hash(code, phone)), Buffer.from(p.hash));
  if (!good) return { ok: false, error: "That code doesn't match. Check WhatsApp and try again." };
  pending.delete(phone);
  return { ok: true, name: p.name, siteId: p.siteId };
}

// Saves a verified lead to data/leads.jsonl and, if set, posts it to LEAD_WEBHOOK_URL (your CRM, DigiDend, Zapier, Google Sheet script...).
export async function saveLead(lead) {
  const row = { ...lead, verifiedAt: new Date().toISOString() };
  await fs.mkdir(new URL("./data/", import.meta.url), { recursive: true });
  await fs.appendFile(new URL("./data/leads.jsonl", import.meta.url), JSON.stringify(row) + "\n");
  if (process.env.LEAD_WEBHOOK_URL) {
    fetch(process.env.LEAD_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(row) }).catch((e) => console.error("lead webhook failed:", e.message));
  }
  console.log(`New verified lead: ${row.name} +${row.phone} (${row.siteId})`);
}

setInterval(() => { const now = Date.now(); for (const [k, v] of pending) if (now > v.expires + 3600_000) pending.delete(k); }, 15 * 60_000).unref();
