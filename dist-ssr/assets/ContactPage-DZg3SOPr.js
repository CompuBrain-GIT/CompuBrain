import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import { z as contactForm, company, departments, t as telHref, h as waHref, offices, D as mapsUrl, socials, S as SocialIcon, g as graph, o as organizationSchema, w as webPageSchema, f as breadcrumbSchema } from "../entry-server.js";
import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router";
import { n as normaliseCode, d as digits, c as checkPhone, a as checkEmail, b as checkName, p as postForm } from "./validation-Bse480ZJ.js";
import { P as PhoneField, O as OtpField, R as RecaptchaNotice } from "./RecaptchaNotice-DxuH_cey.js";
import { loadRecaptcha } from "./recaptcha-D075Q4N9.js";
import { P as PageHeading } from "./PageHeading-DVMIpbGq.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import "react-dom/server";
function validate(v) {
  const e = { name: checkName(v.name), email: checkEmail(v.email), ...checkPhone(v.countryCode, v.mobile) };
  const message = v.message.trim();
  if (!message) e.message = "Write a short message.";
  else if (message.length < 10) e.message = "Please add a little more detail (at least 10 characters).";
  else if (message.length > 1e3) e.message = "Please keep the message under 1,000 characters.";
  return Object.fromEntries(Object.entries(e).filter(([, x]) => x));
}
function EnquiryForm() {
  const [params] = useSearchParams();
  const [values, setValues] = useState({ name: "", email: "", countryCode: contactForm.defaultCountryCode, mobile: "", message: "" });
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("details");
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const honeypot = useRef(null);
  const otpInput = useRef(null);
  const inFlight = useRef(false);
  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn((n) => n - 1), 1e3);
    return () => window.clearTimeout(t);
  }, [resendIn]);
  useEffect(() => {
    if (step === "otp") otpInput.current?.focus();
  }, [step]);
  useEffect(() => {
    loadRecaptcha().catch(() => {
    });
  }, []);
  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: void 0 }));
  };
  const call = (action) => postForm(contactForm.endpoint, {
    action,
    name: values.name.trim().replace(/\s+/g, " "),
    email: values.email.trim(),
    countryCode: normaliseCode(values.countryCode),
    mobile: digits(values.mobile),
    message: values.message.trim(),
    otp: action === "verify" ? otp : void 0,
    topic: params.get("topic") ?? "",
    dept: params.get("dept") ?? "",
    page: window.location.pathname + window.location.search,
    website: honeypot.current?.value ?? ""
  }, "contact_form");
  const unreachable = `We could not reach our server. Please call ${company.phone} or WhatsApp ${company.whatsapp} instead.`;
  const sendCode = async () => {
    const e = validate(values);
    setErrors(e);
    if (Object.keys(e).length) {
      setNotice("");
      document.getElementById(`f-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setNotice("");
    try {
      const d = await call("send");
      if (d.ok) {
        setOtp("");
        setStep("otp");
        setResendIn(d.resendIn ?? 30);
        setNotice("");
        setInfo(`We have sent a ${contactForm.otpLength}-digit code on WhatsApp to ${normaliseCode(values.countryCode)} ${digits(values.mobile)}. It is valid for 5 minutes.`);
      } else {
        if (d.fields) setErrors(d.fields);
        if (d.retryAfter) setResendIn(d.retryAfter);
        setNotice(d.error || unreachable);
      }
    } catch {
      setNotice(unreachable);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const verify = async () => {
    if (!new RegExp(`^\\d{${contactForm.otpLength}}$`).test(otp)) {
      setErrors({ otp: `Enter the ${contactForm.otpLength}-digit code from WhatsApp.` });
      otpInput.current?.focus();
      return;
    }
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      const d = await call("verify");
      if (d.ok) {
        setStep("done");
        setNotice("");
      } else {
        if (d.expired || d.restart) {
          setOtp("");
          setResendIn(0);
        }
        if (d.fields?.otp && !d.expired) {
          setErrors({ otp: d.error || d.fields.otp });
          setNotice("");
        } else {
          setErrors({});
          setNotice(d.error || unreachable);
        }
      }
    } catch {
      setNotice(unreachable);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const onSubmit = (e) => {
    e.preventDefault();
    if (busy) return;
    if (step === "details") void sendCode();
    else if (step === "otp") void verify();
  };
  const changeNumber = () => {
    setStep("details");
    setOtp("");
    setErrors({});
    setNotice("");
    setInfo("");
    window.setTimeout(() => document.getElementById("f-mobile")?.focus(), 0);
  };
  if (step === "done") {
    return /* @__PURE__ */ jsxs("div", { className: "form form--done", role: "status", children: [
      /* @__PURE__ */ jsx("p", { className: "mono-label", children: "Enquiry sent" }),
      /* @__PURE__ */ jsxs("p", { className: "form__done-title", children: [
        "Thank you, ",
        values.name.trim().split(" ")[0],
        "."
      ] }),
      /* @__PURE__ */ jsxs("p", { children: [
        "Your mobile number is verified and your message has reached our team. We will reply on ",
        values.email.trim(),
        " or call you on",
        " ",
        normaliseCode(values.countryCode),
        " ",
        digits(values.mobile),
        "."
      ] })
    ] });
  }
  const locked = step === "otp";
  const err = (k) => errors[k] ? /* @__PURE__ */ jsx("span", { id: `f-${k}-error`, className: "field__error", children: errors[k] }) : null;
  const a11y = (k) => ({ "aria-invalid": errors[k] ? true : void 0, "aria-describedby": errors[k] ? `f-${k}-error` : void 0 });
  return /* @__PURE__ */ jsxs("form", { className: "form", onSubmit, noValidate: true, "aria-busy": busy, children: [
    /* @__PURE__ */ jsxs("div", { className: "field", children: [
      /* @__PURE__ */ jsx("label", { htmlFor: "f-name", children: "Name" }),
      /* @__PURE__ */ jsx("input", { id: "f-name", name: "name", autoComplete: "name", maxLength: 60, required: true, readOnly: locked, value: values.name, onChange: set("name"), ...a11y("name") }),
      err("name")
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "field", children: [
      /* @__PURE__ */ jsx("label", { htmlFor: "f-email", children: "Email" }),
      /* @__PURE__ */ jsx(
        "input",
        {
          id: "f-email",
          name: "email",
          type: "email",
          autoComplete: "email",
          inputMode: "email",
          maxLength: 254,
          required: true,
          readOnly: locked,
          value: values.email,
          onChange: set("email"),
          ...a11y("email")
        }
      ),
      err("email")
    ] }),
    /* @__PURE__ */ jsx(
      PhoneField,
      {
        idPrefix: "f",
        countryCode: values.countryCode,
        mobile: values.mobile,
        onCountryCode: (v) => set("countryCode")({ target: { value: v } }),
        onMobile: (v) => set("mobile")({ target: { value: v } }),
        errors: { countryCode: errors.countryCode, mobile: errors.mobile },
        readOnly: locked,
        hint: "We will send a one-time code on WhatsApp to verify this number."
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "field", children: [
      /* @__PURE__ */ jsx("label", { htmlFor: "f-message", children: "Message" }),
      /* @__PURE__ */ jsx("textarea", { id: "f-message", name: "message", rows: 4, maxLength: 1e3, required: true, readOnly: locked, value: values.message, onChange: set("message"), ...a11y("message") }),
      err("message")
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "visually-hidden", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsx("label", { htmlFor: "f-website", children: "Website" }),
      /* @__PURE__ */ jsx("input", { id: "f-website", name: "website", ref: honeypot, tabIndex: -1, autoComplete: "off" })
    ] }),
    step === "otp" && /* @__PURE__ */ jsx(
      OtpField,
      {
        id: "f-otp",
        inputRef: otpInput,
        length: contactForm.otpLength,
        value: otp,
        onChange: (v) => {
          setOtp(v);
          if (errors.otp) setErrors({});
        },
        error: errors.otp,
        resendIn,
        busy,
        onResend: () => void sendCode(),
        onEdit: changeNumber
      }
    ),
    /* @__PURE__ */ jsx(RecaptchaNotice, {}),
    info && step === "otp" && /* @__PURE__ */ jsx("p", { role: "status", className: "form__notice", children: info }),
    notice && /* @__PURE__ */ jsx("p", { role: "alert", className: "form__error", children: notice }),
    /* @__PURE__ */ jsx("div", { className: "btn-row", children: /* @__PURE__ */ jsx("button", { type: "submit", className: "btn btn--accent", disabled: busy, children: busy ? step === "otp" ? "Verifying…" : "Sending code…" : step === "otp" ? "Verify & send" : "Send OTP on WhatsApp" }) })
  ] });
}
const meta = {
  title: "Contact CompuBrain: Ahmedabad Office, Phone & WhatsApp",
  description: "Call +91 95121 50000 or WhatsApp CompuBrain. Lines for websites, SEO, ads, e-commerce, products, HR and photography; offices in Bodakdev and Maninagar.",
  path: "/contact/"
};
function ContactPage() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHeading, { title: "Contact", large: true, lede: "Every department has its own line ending in 50000. Call or WhatsApp on the same number." }),
    /* @__PURE__ */ jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsx("section", { className: "section--tight", "aria-labelledby": "enquiry-title", children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { id: "enquiry-title", className: "section__title", children: "Send an enquiry" }),
          /* @__PURE__ */ jsxs("ul", { className: "kv-list", style: { marginTop: 24 }, children: [
            /* @__PURE__ */ jsxs("li", { children: [
              /* @__PURE__ */ jsxs("span", { children: [
                "Main line",
                /* @__PURE__ */ jsx("span", { className: "muted", children: "Websites and general enquiries" })
              ] }),
              /* @__PURE__ */ jsx("a", { href: company.phoneHref, children: company.phone })
            ] }),
            /* @__PURE__ */ jsxs("li", { children: [
              /* @__PURE__ */ jsxs("span", { children: [
                "WhatsApp",
                /* @__PURE__ */ jsx("span", { className: "muted", children: "Chat with us" })
              ] }),
              /* @__PURE__ */ jsx("a", { href: company.whatsappHref, target: "_blank", rel: "noopener noreferrer", children: company.whatsapp })
            ] }),
            /* @__PURE__ */ jsxs("li", { children: [
              /* @__PURE__ */ jsxs("span", { children: [
                "Email",
                /* @__PURE__ */ jsx("span", { className: "muted", children: "We reply on working days" })
              ] }),
              /* @__PURE__ */ jsx("a", { href: `mailto:${company.email}`, children: company.email })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx(EnquiryForm, {})
      ] }) }),
      /* @__PURE__ */ jsx("section", { className: "section", "aria-labelledby": "departments-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Contact book" }),
          /* @__PURE__ */ jsx("h2", { id: "departments-title", className: "section__title", style: { marginTop: 12 }, children: "Department lines" })
        ] }),
        /* @__PURE__ */ jsx("ul", { className: "kv-list", children: departments.map((d) => /* @__PURE__ */ jsxs("li", { children: [
          /* @__PURE__ */ jsxs("span", { children: [
            d.name,
            /* @__PURE__ */ jsx("span", { className: "muted", children: d.topics })
          ] }),
          /* @__PURE__ */ jsxs("span", { className: "actions", children: [
            /* @__PURE__ */ jsx("a", { className: "btn btn--ghost btn--plain", href: telHref(d.phone), "aria-label": `Call ${d.name} on ${d.phone}`, children: d.phone }),
            /* @__PURE__ */ jsx(
              "a",
              {
                className: "btn btn--ghost",
                href: waHref(d.phone, "Hi, I contacted you through your website."),
                target: "_blank",
                rel: "noopener noreferrer",
                "aria-label": `WhatsApp ${d.name}`,
                children: "WhatsApp"
              }
            )
          ] })
        ] }, d.id)) })
      ] }) }),
      /* @__PURE__ */ jsx("section", { className: "section--tight", "aria-labelledby": "offices-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Locations" }),
          /* @__PURE__ */ jsx("h2", { id: "offices-title", className: "section__title", style: { marginTop: 12 }, children: "Two offices in Ahmedabad" })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "grid grid--2", children: offices.map((o) => /* @__PURE__ */ jsxs("div", { className: "aside-card", children: [
          /* @__PURE__ */ jsx("h3", { style: { fontSize: "var(--fs-h3)" }, children: o.name }),
          /* @__PURE__ */ jsxs("address", { children: [
            o.building,
            /* @__PURE__ */ jsx("br", {}),
            o.street,
            ", ",
            o.locality,
            /* @__PURE__ */ jsx("br", {}),
            o.city,
            ", ",
            o.region,
            " ",
            o.postalCode,
            ", India",
            /* @__PURE__ */ jsx("br", {}),
            "Plus Code ",
            o.plusCode
          ] }),
          /* @__PURE__ */ jsxs("a", { className: "link-arrow", href: mapsUrl(o), target: "_blank", rel: "noopener noreferrer", children: [
            "Directions to the ",
            o.name.toLowerCase()
          ] })
        ] }, o.id)) })
      ] }) }),
      /* @__PURE__ */ jsx("section", { className: "section--tight", "aria-labelledby": "online-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Online" }),
          /* @__PURE__ */ jsx("h2", { id: "online-title", className: "section__title", style: { marginTop: 12 }, children: "Meet online or follow us" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("p", { children: [
            "Online meeting rooms on Google Meet and Microsoft Teams:",
            " ",
            /* @__PURE__ */ jsx("a", { href: "https://compubrain.com/meet/", target: "_blank", rel: "noopener noreferrer", children: "CompuBrain meeting rooms" }),
            ". Office hours are not published — call or WhatsApp to confirm a time."
          ] }),
          /* @__PURE__ */ jsx("ul", { className: "tag-list tag-list--social", style: { marginTop: 20 }, children: socials.map((s) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", children: [
            /* @__PURE__ */ jsx(SocialIcon, { id: s.id }),
            /* @__PURE__ */ jsx("span", { children: s.label })
          ] }) }, s.id)) })
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ jsx(JsonLd, { data: graph(
      breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Contact", path: meta.path }]),
      webPageSchema(meta, "ContactPage"),
      organizationSchema()
    ) })
  ] });
}
export {
  ContactPage as default,
  meta
};
