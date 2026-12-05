import { jsxs, jsx } from "react/jsx-runtime";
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
async function postForm(url, body) {
  const res = await fetch(url, {
    method: "POST",
    credentials: "same-origin",
    ...body instanceof FormData ? { body } : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
  });
  try {
    return await res.json();
  } catch {
    return { ok: false, error: res.status === 413 ? "Your file is too large." : "" };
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
          placeholder: countryCode.trim() === "+91" ? "98765 43210" : "",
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
export {
  OtpField as O,
  PhoneField as P,
  checkEmail as a,
  checkName as b,
  checkPhone as c,
  digits as d,
  normaliseCode as n,
  postForm as p
};
