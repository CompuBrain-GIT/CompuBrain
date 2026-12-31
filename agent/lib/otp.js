// WhatsApp OTP, generated and checked only by this backend, separately for every tenant.
// - 6-digit code from a CSPRNG; only an HMAC of it is kept (per-tenant key), compared in constant time.
// - Pending codes are keyed by tenant AND phone, so the same number on two tenants never interferes.
// - Limits: one code per 30 s, 5 per hour per number per tenant, 10 per hour per number across all tenants,
//   8 per hour per IP per tenant, a daily cap per tenant, 5 wrong tries, expiry (visitor.otpTtlSeconds).
// - Only country codes the tenant allows (visitor.allowedCountryCodes, ["*"] = any) can receive codes.
import crypto from "node:crypto";
import { deriveKey } from "./secrets.js";
import { allow, retryAfter } from "./ratelimit.js";
import { sendOtpMessage, providerFor } from "./whatsapp.js";
import { IS_PRODUCTION } from "./config.js";

const pending = new Map(); // `${tenantId}:${phone}` -> { hash, expires, tries, sentAt }
const RESEND_MS = 30_000;
const MAX_TRIES = 5;

export function normalizePhone(raw, defaultCc = "91") {
  let d = String(raw || "").replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = defaultCc + d.replace(/^0+/, "");
  else if (d.length === 10) d = defaultCc + d;
  return /^\d{10,15}$/.test(d) ? d : null; // E.164 digits without "+"
}

function countryAllowed(tenant, phone) {
  const list = tenant.visitor.allowedCountryCodes || [];
  if (list.includes("*")) return true;
  return list.some((cc) => phone.startsWith(String(cc)) && phone.length - String(cc).length >= 6);
}

const hashCode = (tenantId, phone, code) => crypto.createHmac("sha256", deriveKey("otp", tenantId)).update(`${phone}:${code}`).digest();

class OtpError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}
export { OtpError };

export async function sendOtp(tenant, { phone, ip }) {
  if (providerFor(tenant) === "console" && IS_PRODUCTION && process.env.OTP_ALLOW_CONSOLE !== "1") {
    throw new OtpError(503, "Mobile verification is not configured yet.");
  }
  if (!countryAllowed(tenant, phone)) throw new OtpError(400, "Sorry, we can't send codes to this country yet.");
  const key = `${tenant.id}:${phone}`;
  const now = Date.now();
  const p = pending.get(key);
  if (p && now - p.sentAt < RESEND_MS) {
    const wait = Math.ceil((RESEND_MS - (now - p.sentAt)) / 1000);
    throw new OtpError(429, `Please wait ${wait} seconds before asking for a new code.`, { retryAfter: wait });
  }
  const limits = [
    [`otp-ip:${tenant.id}:${ip}`, 8, 3600_000],
    [`otp-phone:${tenant.id}:${phone}`, 5, 3600_000],
    [`otp-phone-all:${phone}`, 10, 3600_000],
    [`otp-tenant:${tenant.id}`, tenant.limits.otpPerDay, 86_400_000],
  ];
  for (const [k, n, ms] of limits) {
    if (!allow(k, n, ms)) throw new OtpError(429, "Too many codes requested. Please try again later.", { retryAfter: retryAfter(k) });
  }
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await sendOtpMessage(tenant, phone, code); // throws on failure; nothing is stored then
  pending.set(key, { hash: hashCode(tenant.id, phone, code), expires: now + tenant.visitor.otpTtlSeconds * 1000, tries: 0, sentAt: now });
  return { expiresIn: tenant.visitor.otpTtlSeconds, resendIn: RESEND_MS / 1000 };
}

export function verifyOtp(tenant, { phone, code }) {
  const key = `${tenant.id}:${phone}`;
  const p = pending.get(key);
  if (!p) throw new OtpError(400, "Request a code for this number first.", { restart: true });
  if (Date.now() > p.expires) { pending.delete(key); throw new OtpError(400, "That code has expired. Ask for a new one.", { expired: true }); }
  if (p.tries >= MAX_TRIES) { pending.delete(key); throw new OtpError(429, "Too many wrong tries. Ask for a new code.", { expired: true }); }
  const clean = String(code || "").replace(/\D/g, "");
  p.tries++;
  const ok = clean.length === 6 && crypto.timingSafeEqual(hashCode(tenant.id, phone, clean), p.hash);
  if (!ok) {
    const left = MAX_TRIES - p.tries;
    if (left <= 0) pending.delete(key);
    throw new OtpError(400, left > 0 ? `That code doesn't match. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong tries. Ask for a new code.", { expired: left <= 0 });
  }
  pending.delete(key);
  return true;
}

export function resetOtpState() {
  pending.clear();
}

export function forgetOtps(tenantId) {
  for (const k of pending.keys()) if (k.startsWith(`${tenantId}:`)) pending.delete(k);
}

setInterval(() => { const now = Date.now(); for (const [k, v] of pending) if (now > v.expires + 3600_000) pending.delete(k); }, 15 * 60_000).unref();
