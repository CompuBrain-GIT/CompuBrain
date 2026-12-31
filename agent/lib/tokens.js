// Visitor tokens, issued by this backend after a successful WhatsApp OTP check.
// Format: base64url(JSON payload) + "." + base64url(HMAC-SHA256(payload, per-tenant key)).
// Payload: { v: 2, tid, aud, lid (lead id), n (name), iat, exp }. No phone number in the token.
// A token is accepted only by the tenant it was issued for: the key is derived per tenant AND tid must match.
import crypto from "node:crypto";
import { deriveKey } from "./secrets.js";

const AUD = "monogram-chat";

const sign = (tenantId, payload) => crypto.createHmac("sha256", deriveKey("token", tenantId)).update(payload).digest();

export function issueToken(tenant, { leadId, name }, now = Date.now()) {
  const iat = Math.floor(now / 1000);
  const exp = iat + Math.round(tenant.visitor.tokenHours * 3600);
  const payload = Buffer.from(JSON.stringify({ v: 2, tid: tenant.id, aud: AUD, lid: leadId, n: String(name || "").slice(0, 80), iat, exp })).toString("base64url");
  return { token: `${payload}.${sign(tenant.id, payload).toString("base64url")}`, expiresAt: exp };
}

/** The token's claims when it is valid for this tenant, else null. */
export function verifyToken(tenant, token, now = Date.now()) {
  if (typeof token !== "string" || token.length > 1024) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  let got;
  try { got = Buffer.from(sig, "base64url"); } catch { return null; }
  const want = sign(tenant.id, payload);
  if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) return null;
  let data;
  try { data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")); } catch { return null; }
  if (!data || data.v !== 2 || data.tid !== tenant.id || data.aud !== AUD) return null;
  if (!Number.isFinite(data.exp) || data.exp * 1000 <= now) return null;
  if (!Number.isFinite(data.iat) || data.iat < (tenant.tokenEpoch || 0)) return null; // revoked by "admin.js token:revoke-all"
  if (typeof data.lid !== "string" || !data.lid) return null;
  return data;
}
