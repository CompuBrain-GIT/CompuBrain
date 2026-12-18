const digits = (v) => v.replace(/\D/g, "");
const normaliseCode = (v) => "+" + digits(v).slice(0, 4);
const NAME_RE = /^\p{L}[\p{L}\p{M} .'-]*$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
function checkName(value) {
  const name = value.trim().replace(/\s+/g, " ");
  if (!name) return "Enter your name.";
  if (name.length < 2 || name.length > 60 || !NAME_RE.test(name)) return "Enter your full name (letters only).";
}
function checkEmail(value) {
  const email = value.trim();
  if (!email) return "Enter your email address.";
  if (email.length > 254 || !EMAIL_RE.test(email)) return "Enter a valid email address, e.g. name@company.com.";
}
function checkPhone(countryCode, mobile) {
  const cc = normaliseCode(countryCode);
  const n = digits(mobile);
  if (!/^\+[1-9]\d{0,3}$/.test(cc)) return { countryCode: "Enter a valid country code, e.g. +91." };
  if (!n) return { mobile: "Enter your mobile number." };
  const bad = cc === "+91" ? !/^[6-9]\d{9}$/.test(n) : !/^\d{6,14}$/.test(n) || cc.length - 1 + n.length > 15;
  if (bad) return { mobile: cc === "+91" ? "Enter a valid 10-digit mobile number." : "Enter a valid mobile number." };
  return {};
}
async function postForm(url, body, recaptchaAction) {
  for (let attempt = 0; ; attempt++) {
    if (recaptchaAction) {
      const { recaptchaToken } = await import("./recaptcha-D075Q4N9.js");
      const token = await recaptchaToken(recaptchaAction);
      if (body instanceof FormData) body.set("recaptchaToken", token);
      else body = { ...body, recaptchaToken: token };
    }
    const res = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      ...body instanceof FormData ? { body } : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
    });
    let result;
    try {
      result = await res.json();
    } catch {
      result = { ok: false, error: res.status === 413 ? "Your file is too large." : "" };
    }
    if (recaptchaAction && result.recaptcha === "expired" && attempt === 0) continue;
    return result;
  }
}
export {
  checkEmail as a,
  checkName as b,
  checkPhone as c,
  digits as d,
  normaliseCode as n,
  postForm as p
};
