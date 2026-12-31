import { jsxs, jsx } from "react/jsx-runtime";
import { C as recaptcha$1 } from "../entry-server.js";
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
      const { recaptchaToken: recaptchaToken2 } = await Promise.resolve().then(() => recaptcha);
      const token = await recaptchaToken2(recaptchaAction);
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
function PhoneField({
  idPrefix,
  label = "Mobile",
  countryCode,
  mobile,
  onCountryCode,
  onMobile,
  errors,
  readOnly,
  hint
}) {
  const ccId = `${idPrefix}-countryCode`;
  const mId = `${idPrefix}-mobile`;
  const describedBy = [errors.countryCode && `${ccId}-error`, errors.mobile && `${mId}-error`, hint && `${mId}-hint`].filter(Boolean).join(" ") || void 0;
  return /* @__PURE__ */ jsxs("div", { className: "field", children: [
    /* @__PURE__ */ jsx("label", { htmlFor: mId, children: label }),
    /* @__PURE__ */ jsxs("div", { className: "phone-input", children: [
      /* @__PURE__ */ jsx(
        "input",
        {
          id: ccId,
          name: "countryCode",
          type: "tel",
          "aria-label": "Country code",
          autoComplete: "tel-country-code",
          inputMode: "tel",
          maxLength: 5,
          required: true,
          readOnly,
          value: countryCode,
          onChange: (e) => onCountryCode(e.target.value && !e.target.value.startsWith("+") ? "+" + e.target.value : e.target.value),
          "aria-invalid": errors.countryCode ? true : void 0,
          "aria-describedby": errors.countryCode ? `${ccId}-error` : void 0
        }
      ),
      /* @__PURE__ */ jsx(
        "input",
        {
          id: mId,
          name: "mobile",
          type: "tel",
          autoComplete: "tel-national",
          inputMode: "numeric",
          maxLength: 15,
          required: true,
          readOnly,
          value: mobile,
          onChange: (e) => onMobile(e.target.value),
          "aria-invalid": errors.mobile ? true : void 0,
          "aria-describedby": describedBy
        }
      )
    ] }),
    errors.countryCode && /* @__PURE__ */ jsx("span", { id: `${ccId}-error`, className: "field__error", children: errors.countryCode }),
    errors.mobile && /* @__PURE__ */ jsx("span", { id: `${mId}-error`, className: "field__error", children: errors.mobile }),
    hint && /* @__PURE__ */ jsx("span", { id: `${mId}-hint`, className: "field__hint", children: hint })
  ] });
}
function OtpField({
  id,
  inputRef,
  length,
  value,
  onChange,
  error,
  resendIn,
  busy,
  onResend,
  onEdit
}) {
  return /* @__PURE__ */ jsxs("div", { className: "field otp-field", children: [
    /* @__PURE__ */ jsx("label", { htmlFor: id, children: "WhatsApp code" }),
    /* @__PURE__ */ jsx(
      "input",
      {
        id,
        ref: inputRef,
        name: "otp",
        inputMode: "numeric",
        autoComplete: "one-time-code",
        pattern: "\\d*",
        maxLength: length,
        placeholder: "•".repeat(length),
        value,
        onChange: (e) => onChange(digits(e.target.value).slice(0, length)),
        "aria-invalid": error ? true : void 0,
        "aria-describedby": error ? `${id}-error` : void 0
      }
    ),
    error && /* @__PURE__ */ jsx("span", { id: `${id}-error`, className: "field__error", children: error }),
    /* @__PURE__ */ jsxs("span", { className: "otp-field__actions", children: [
      /* @__PURE__ */ jsx("button", { type: "button", className: "link-button", onClick: onResend, disabled: busy || resendIn > 0, children: resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code" }),
      /* @__PURE__ */ jsx("button", { type: "button", className: "link-button", onClick: onEdit, disabled: busy, children: "Change details" })
    ] })
  ] });
}
function RecaptchaNotice() {
  return /* @__PURE__ */ jsxs("p", { className: "form__recaptcha", children: [
    "This site is protected by reCAPTCHA and the Google",
    " ",
    /* @__PURE__ */ jsx("a", { href: "https://policies.google.com/privacy", target: "_blank", rel: "noopener noreferrer", children: "Privacy Policy" }),
    " ",
    "and",
    " ",
    /* @__PURE__ */ jsx("a", { href: "https://policies.google.com/terms", target: "_blank", rel: "noopener noreferrer", children: "Terms of Service" }),
    " ",
    "apply."
  ] });
}
let loading = null;
function loadRecaptcha() {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const done = () => window.grecaptcha.ready(() => resolve(window.grecaptcha));
    if (window.grecaptcha?.execute) return done();
    const s = document.createElement("script");
    s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(recaptcha$1.siteKey)}`;
    s.async = true;
    s.defer = true;
    s.onload = done;
    s.onerror = () => {
      loading = null;
      reject(new Error("reCAPTCHA failed to load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}
async function recaptchaToken(action) {
  try {
    const g = await loadRecaptcha();
    return await g.execute(recaptcha$1.siteKey, { action });
  } catch {
    return "";
  }
}
const recaptcha = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  loadRecaptcha,
  recaptchaToken
}, Symbol.toStringTag, { value: "Module" }));
export {
  OtpField as O,
  PhoneField as P,
  RecaptchaNotice as R,
  checkEmail as a,
  checkName as b,
  checkPhone as c,
  digits as d,
  loadRecaptcha as l,
  normaliseCode as n,
  postForm as p
};
