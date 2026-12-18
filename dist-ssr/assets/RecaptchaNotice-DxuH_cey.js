import { jsxs, jsx } from "react/jsx-runtime";
import { d as digits } from "./validation-Bse480ZJ.js";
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
export {
  OtpField as O,
  PhoneField as P,
  RecaptchaNotice as R
};
