// Optional reCAPTCHA v3 check before sending an OTP, for tenants that set visitor.recaptchaSiteKey and store
// their secret with: node admin.js secret:set <tenant> recaptchaSecret <secret>
import { getSecret } from "./secrets.js";
import { log } from "./log.js";

/** "" when the visitor passes (or the tenant doesn't use reCAPTCHA), else a reason. */
export async function recaptchaProblem(tenant, token, ip) {
  if (!tenant.visitor.recaptchaSiteKey) return "";
  const secret = getSecret(tenant.id, "recaptchaSecret");
  if (!secret) {
    log.warn("recaptcha site key set but no secret stored; check skipped", { tenant: tenant.id });
    return "";
  }
  if (typeof token !== "string" || !token) return "missing";
  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip || "" }),
      signal: AbortSignal.timeout(6000),
    });
    const j = await res.json();
    if (!j.success) return (j["error-codes"] || []).includes("timeout-or-duplicate") ? "expired" : "failed";
    if (j.action && j.action !== "monogram_otp") return "failed";
    if (typeof j.score === "number" && j.score < tenant.visitor.recaptchaMinScore) return "low_score";
    return "";
  } catch (e) {
    log.warn("recaptcha unreachable; allowed", { tenant: tenant.id, error: e.message });
    return "";
  }
}
