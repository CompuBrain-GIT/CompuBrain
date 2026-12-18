// Verifies the chat token issued by the website after WhatsApp verification (public/api/chat.php).
// Format: base64url(JSON {rid, ph, n, exp}) + "." + base64url(HMAC-SHA256(payload, CHAT_TOKEN_SECRET)).
// CHAT_TOKEN_SECRET must be the same value as chat_token_secret in the website's compubrain-config.php.
import crypto from "node:crypto";

const SECRET = process.env.CHAT_TOKEN_SECRET || "";
export const tokenSecretConfigured = SECRET.length > 0;

/** Returns the token's data ({ rid, ph, n, exp }) when the signature matches and it hasn't expired, else null. */
export function readChatToken(token) {
  if (!SECRET || typeof token !== "string" || token.length > 2048) return null;
  const [payload, sig, extra] = token.split(".");
  if (!payload || !sig || extra !== undefined) return null;
  const want = crypto.createHmac("sha256", SECRET).update(payload).digest();
  let got;
  try {
    got = Buffer.from(sig, "base64url");
  } catch {
    return null;
  }
  if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data && typeof data === "object" && Number(data.exp) * 1000 > Date.now() ? data : null;
  } catch {
    return null;
  }
}

// Without CHAT_TOKEN_SECRET, the website checks the token (public/api/chat.php, action "check").
// Valid answers are cached so a visitor's later questions don't wait on the website.
const remoteCache = new Map(); // token -> { data, until }
setInterval(() => { const now = Date.now(); for (const [k, v] of remoteCache) if (v.until < now) remoteCache.delete(k); }, 10 * 60_000).unref();

/**
 * Resolves to the token data when valid, null when invalid, or "unavailable" when the website
 * can't be reached (the caller refuses the question rather than skipping verification).
 */
export async function checkChatToken(token, verifyUrl) {
  if (SECRET) return readChatToken(token);
  if (!verifyUrl || typeof token !== "string" || !token || token.length > 2048) return null;
  const hit = remoteCache.get(token);
  if (hit && hit.until > Date.now()) return hit.data;
  try {
    const res = await fetch(verifyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": "compubrain-chat-server" },
      body: JSON.stringify({ action: "check", token }),
      signal: AbortSignal.timeout(6000),
    });
    if (res.status === 401) return null;
    const body = await res.json().catch(() => null);
    if (!res.ok || !body?.ok) {
      console.error(`token check at ${verifyUrl} failed: HTTP ${res.status} ${body?.error || ""}`);
      return "unavailable";
    }
    const data = { n: String(body.name || ""), exp: Number(body.exp) || 0 };
    remoteCache.set(token, { data, until: Math.min(Date.now() + 15 * 60_000, data.exp * 1000) });
    return data;
  } catch (e) {
    console.error(`token check at ${verifyUrl} failed:`, e.message);
    return "unavailable";
  }
}
