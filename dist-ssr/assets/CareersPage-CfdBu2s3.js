import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import { z as contactForm, B as careers, departments, metrics, r as team, t as telHref, h as waHref, g as graph, w as webPageSchema, f as breadcrumbSchema } from "../entry-server.js";
import { useState, useRef, useEffect } from "react";
import { n as normaliseCode, d as digits, p as postForm, c as checkPhone, a as checkEmail, b as checkName } from "./validation-Bse480ZJ.js";
import { P as PhoneField, O as OtpField, R as RecaptchaNotice } from "./RecaptchaNotice-DxuH_cey.js";
import { loadRecaptcha } from "./recaptcha-D075Q4N9.js";
import { P as PageHeading } from "./PageHeading-DVMIpbGq.js";
import { C as ContactCTA } from "./ContactCTA-Mg1Wj7xO.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import "react-dom/server";
import "react-router";
const GRADUATION = ["Under Graduation", "Graduation", "Post Graduation"];
const hr$1 = departments.find((d) => d.id === "hr");
const maxBytes = careers.resumeMaxMb * 1024 * 1024;
const typeList = "PDF, DOC, DOCX, JPG or PNG";
const formatSize = (bytes) => bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
function ApplicationForm() {
  const [v, setV] = useState({
    name: "",
    email: "",
    countryCode: contactForm.defaultCountryCode,
    mobile: "",
    department: "",
    experience: "fresher",
    expr: "",
    curdesg: "",
    curcompany: "",
    curctc: "",
    graduation: "",
    qualification: "",
    university: ""
  });
  const [resume, setResume] = useState(null);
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
  const fileInput = useRef(null);
  const experienced = v.experience === "experienced";
  const locked = step === "otp";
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
  const set = (k) => (value) => {
    setV((x) => ({ ...x, [k]: value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: void 0 }));
  };
  const checkResume = (f) => {
    if (!f) return "Upload your CV.";
    const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
    if (!careers.resumeTypes.includes(ext)) return `Upload a ${typeList} file.`;
    if (f.size === 0) return "This file is empty.";
    if (f.size > maxBytes) return `This file is ${formatSize(f.size)}. Please upload a file up to ${careers.resumeMaxMb} MB.`;
  };
  const validate = () => {
    const between = (s, min, max) => s.trim().length >= min && s.trim().length <= max;
    const e = {
      name: checkName(v.name),
      email: checkEmail(v.email),
      ...checkPhone(v.countryCode, v.mobile),
      department: careers.departments.includes(v.department) ? void 0 : "Choose the department you are interested in.",
      graduation: GRADUATION.includes(v.graduation) ? void 0 : "Choose your graduation level.",
      qualification: between(v.qualification, 2, 80) ? void 0 : "Enter your qualification.",
      university: between(v.university, 2, 120) ? void 0 : "Enter your institution.",
      resume: checkResume(resume)
    };
    if (experienced) {
      e.expr = /^\d{1,2}(\.\d{1,2})?$/.test(v.expr.trim()) ? void 0 : "Enter years and months as YY.MM, e.g. 03.06.";
      e.curdesg = between(v.curdesg, 2, 80) ? void 0 : "Enter your current designation.";
      e.curcompany = between(v.curcompany, 2, 100) ? void 0 : "Enter your current company.";
      e.curctc = between(v.curctc, 1, 40) ? void 0 : "Enter your current CTC.";
    }
    return Object.fromEntries(Object.entries(e).filter(([, x]) => x));
  };
  const person = () => ({
    name: v.name.trim().replace(/\s+/g, " "),
    email: v.email.trim(),
    countryCode: normaliseCode(v.countryCode),
    mobile: digits(v.mobile),
    department: v.department,
    website: honeypot.current?.value ?? ""
  });
  const unreachable = `We could not reach our server. Please WhatsApp HR on ${hr$1.phone} instead.`;
  const sendCode = async () => {
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      setNotice("Please check the highlighted fields.");
      document.getElementById(`c-${first}`)?.focus();
      return;
    }
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setNotice("");
    try {
      const d = await postForm(careers.endpoint, { action: "send", ...person() }, "career_form");
      if (d.ok) {
        setOtp("");
        setStep("otp");
        setResendIn(d.resendIn ?? 30);
        setInfo(`We have sent a ${contactForm.otpLength}-digit code on WhatsApp to ${normaliseCode(v.countryCode)} ${digits(v.mobile)}. It is valid for 5 minutes.`);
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
  const apply = async () => {
    if (!new RegExp(`^\\d{${contactForm.otpLength}}$`).test(otp)) {
      setErrors({ otp: `Enter the ${contactForm.otpLength}-digit code from WhatsApp.` });
      otpInput.current?.focus();
      return;
    }
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setNotice("");
    try {
      const fd = new FormData();
      fd.set("action", "apply");
      Object.entries({ ...person(), ...v, ...person() }).forEach(([k, x]) => fd.set(k, String(x).trim()));
      fd.set("otp", otp);
      fd.set("resume", resume);
      const d = await postForm(careers.endpoint, fd, "career_form");
      if (d.ok) {
        setStep("done");
      } else if (d.fields?.otp && !d.expired) {
        setErrors({ otp: d.error || d.fields.otp });
      } else {
        if (d.expired || d.restart) {
          setOtp("");
          setResendIn(0);
        }
        if (d.fields && !d.fields.otp) {
          setErrors(d.fields);
          setStep("details");
        }
        setNotice(d.error || unreachable);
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
    else if (step === "otp") void apply();
  };
  const edit = () => {
    setStep("details");
    setOtp("");
    setErrors({});
    setNotice("");
    setInfo("");
  };
  if (step === "done") {
    return /* @__PURE__ */ jsxs("div", { className: "form form--done", role: "status", children: [
      /* @__PURE__ */ jsx("p", { className: "mono-label", children: "Application sent" }),
      /* @__PURE__ */ jsxs("p", { className: "form__done-title", children: [
        "Thank you, ",
        v.name.trim().split(" ")[0],
        "."
      ] }),
      /* @__PURE__ */ jsxs("p", { children: [
        "Your application for ",
        v.department,
        " and your CV are with the CompuBrain HR team. We will contact you on ",
        v.email.trim(),
        " or",
        " ",
        normaliseCode(v.countryCode),
        " ",
        digits(v.mobile),
        " if there is a fit."
      ] })
    ] });
  }
  const err = (k) => errors[k] ? /* @__PURE__ */ jsx("span", { id: `c-${k}-error`, className: "field__error", children: errors[k] }) : null;
  const a11y = (k) => ({ "aria-invalid": errors[k] ? true : void 0, "aria-describedby": errors[k] ? `c-${k}-error` : void 0 });
  const text = (k, label, props = {}) => /* @__PURE__ */ jsxs("div", { className: "field", children: [
    /* @__PURE__ */ jsx("label", { htmlFor: `c-${k}`, children: label }),
    /* @__PURE__ */ jsx("input", { id: `c-${k}`, name: k, readOnly: locked, value: v[k], onChange: (e) => set(k)(e.target.value), ...props, ...a11y(k) }),
    err(k)
  ] });
  return /* @__PURE__ */ jsxs("form", { className: "form careers-form", onSubmit, noValidate: true, "aria-busy": busy, "aria-describedby": "apply-note", children: [
    /* @__PURE__ */ jsxs("fieldset", { className: "careers-form__group", children: [
      /* @__PURE__ */ jsx("legend", { className: "mono-label", children: "About you" }),
      text("name", "Name *", { autoComplete: "name", maxLength: 60, required: true }),
      text("email", "Email *", { type: "email", autoComplete: "email", inputMode: "email", maxLength: 254, required: true }),
      /* @__PURE__ */ jsx(
        PhoneField,
        {
          idPrefix: "c",
          label: "Phone number *",
          countryCode: v.countryCode,
          mobile: v.mobile,
          onCountryCode: set("countryCode"),
          onMobile: set("mobile"),
          errors: { countryCode: errors.countryCode, mobile: errors.mobile },
          readOnly: locked,
          hint: "We will send a one-time code on WhatsApp to verify this number."
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "field", children: [
        /* @__PURE__ */ jsx("label", { htmlFor: "c-department", children: "Department you are interested in *" }),
        /* @__PURE__ */ jsxs("select", { id: "c-department", name: "department", required: true, disabled: locked, value: v.department, onChange: (e) => set("department")(e.target.value), ...a11y("department"), children: [
          /* @__PURE__ */ jsx("option", { value: "", disabled: true, children: "Select a department" }),
          careers.departments.map((d) => /* @__PURE__ */ jsx("option", { value: d, children: d }, d))
        ] }),
        err("department")
      ] })
    ] }),
    /* @__PURE__ */ jsxs("fieldset", { className: "careers-form__group", disabled: locked, children: [
      /* @__PURE__ */ jsx("legend", { className: "mono-label", children: "Work experience *" }),
      /* @__PURE__ */ jsx("div", { className: "choice-row", role: "radiogroup", "aria-label": "Work experience", children: ["fresher", "experienced"].map((x) => /* @__PURE__ */ jsxs("label", { className: "choice", children: [
        /* @__PURE__ */ jsx("input", { type: "radio", name: "experience", value: x, checked: v.experience === x, onChange: () => set("experience")(x) }),
        x === "fresher" ? "Fresher" : "Experienced"
      ] }, x)) }),
      experienced && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "form__row", children: [
          text("expr", "Experience (YY.MM) *", { inputMode: "decimal", placeholder: "e.g. 03.06", maxLength: 5 }),
          text("curdesg", "Current designation *", { autoComplete: "organization-title", maxLength: 80 })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "form__row", children: [
          text("curcompany", "Current company *", { autoComplete: "organization", maxLength: 100 }),
          text("curctc", "Current CTC *", { placeholder: "e.g. 1.5 lacs per year", maxLength: 40 })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("fieldset", { className: "careers-form__group", disabled: locked, children: [
      /* @__PURE__ */ jsx("legend", { className: "mono-label", children: "Education *" }),
      /* @__PURE__ */ jsx("div", { className: "choice-row", role: "radiogroup", "aria-label": "Graduation level", "aria-describedby": errors.graduation ? "c-graduation-error" : void 0, children: GRADUATION.map((g, i) => /* @__PURE__ */ jsxs("label", { className: "choice", children: [
        /* @__PURE__ */ jsx("input", { id: i === 0 ? "c-graduation" : void 0, type: "radio", name: "graduation", value: g, checked: v.graduation === g, onChange: () => set("graduation")(g) }),
        g
      ] }, g)) }),
      err("graduation"),
      /* @__PURE__ */ jsxs("div", { className: "form__row", children: [
        text("qualification", "Qualification *", { placeholder: "e.g. B.E. IT", maxLength: 80 }),
        text("university", "Institution *", { placeholder: "e.g. Gujarat University", maxLength: 120 })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("fieldset", { className: "careers-form__group", disabled: locked, children: [
      /* @__PURE__ */ jsx("legend", { className: "mono-label", children: "Your CV *" }),
      /* @__PURE__ */ jsxs("div", { className: "field", children: [
        /* @__PURE__ */ jsx("label", { htmlFor: "c-resume", children: "Upload CV" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            id: "c-resume",
            ref: fileInput,
            name: "resume",
            type: "file",
            accept: careers.resumeAccept,
            onChange: (e) => {
              const f = e.target.files?.[0] ?? null;
              setResume(f);
              setErrors((x) => ({ ...x, resume: f ? checkResume(f) : void 0 }));
            },
            ...a11y("resume")
          }
        ),
        resume && !errors.resume && /* @__PURE__ */ jsxs("span", { className: "field__hint", children: [
          resume.name,
          " · ",
          formatSize(resume.size)
        ] }),
        err("resume"),
        /* @__PURE__ */ jsxs("span", { className: "field__hint", children: [
          typeList,
          " — up to ",
          careers.resumeMaxMb,
          " MB."
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "visually-hidden", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsx("label", { htmlFor: "c-website", children: "Website" }),
      /* @__PURE__ */ jsx("input", { id: "c-website", name: "website", ref: honeypot, tabIndex: -1, autoComplete: "off" })
    ] }),
    step === "otp" && /* @__PURE__ */ jsx(
      OtpField,
      {
        id: "c-otp",
        inputRef: otpInput,
        length: contactForm.otpLength,
        value: otp,
        onChange: (x) => {
          setOtp(x);
          if (errors.otp) setErrors({});
        },
        error: errors.otp,
        resendIn,
        busy,
        onResend: () => void sendCode(),
        onEdit: edit
      }
    ),
    /* @__PURE__ */ jsx(RecaptchaNotice, {}),
    info && step === "otp" && /* @__PURE__ */ jsx("p", { role: "status", className: "form__notice", children: info }),
    notice && /* @__PURE__ */ jsx("p", { role: "alert", className: "form__error", children: notice }),
    /* @__PURE__ */ jsx("div", { className: "btn-row", children: /* @__PURE__ */ jsx("button", { type: "submit", className: "btn btn--accent", disabled: busy, children: busy ? step === "otp" ? "Submitting…" : "Sending code…" : step === "otp" ? "Verify & submit application" : "Send OTP on WhatsApp" }) }),
    /* @__PURE__ */ jsx("p", { id: "apply-note", className: "field__hint", children: "Your details and CV go only to the CompuBrain HR team and are used to assess your application." })
  ] });
}
const meta = {
  title: "Careers at CompuBrain: Jobs in Ahmedabad for Tech & Creative",
  description: "Join 116 CompuBrainers in Ahmedabad. Apply online for developer, design, content, SEO, social media and video roles — freshers and experienced professionals.",
  path: "/careers/"
};
const categories = [
  { title: "Engineering", text: "Developers and programmers for websites, e-commerce, APIs and CompuBrain’s own products." },
  { title: "Design", text: "Graphic and UI designers for brands, websites, campaigns and packaging." },
  { title: "Content & copy", text: "Copy and content writers for websites, SEO, social media and brand books." },
  { title: "Search & performance", text: "SEO specialists and ad managers for Google, Meta and AI search." },
  { title: "Social media", text: "Social media and influencer specialists who run 300+ client accounts." },
  { title: "Business analysis", text: "Business analysts and Ideators who scope and plan client work." },
  { title: "Photo & video", text: "Photographers and videographers for product, infrastructure, drone and film shoots." },
  { title: "IT & hosting", text: "IT specialists for servers, domains, email and client infrastructure." }
];
const perks = [
  { title: "Competitive, deserving pay", text: "Salary packages that reflect your skill and the work you deliver." },
  { title: "Health benefits", text: "Health cover that looks after you, not just your output." },
  { title: "Like-minded co-workers", text: "A team of curious people who become good friends — a sense of humour helps." },
  { title: "Mentoring and training", text: "Stewardship is one of our values: we mentor, train and grow every CompuBrainer." }
];
const hr = departments.find((d) => d.id === "hr");
function CareersPage() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHeading, { title: "Careers", large: true, lede: "Become a CompuBrainer. Help make the internet a better place — from Ahmedabad." }),
    /* @__PURE__ */ jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsx("section", { className: "section--tight", "aria-labelledby": "why-title", children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Join CompuBrain" }),
        /* @__PURE__ */ jsxs("div", { className: "prose", children: [
          /* @__PURE__ */ jsx("h2", { id: "why-title", className: "section__title", children: "Where innovation is the goal, hard work is expected and creativity is rewarded." }),
          /* @__PURE__ */ jsxs("p", { className: "lead-text", children: [
            "Our approach to recruitment is different from the average firm’s. We look for brilliant people with enthusiasm and true spirit — and in return we offer real career progression on live client projects, hosting for ",
            metrics.domains.value,
            " domains and our own in-house products."
          ] }),
          /* @__PURE__ */ jsx("p", { children: "Whether you are a seasoned professional, a recent graduate or a student, we know how much it matters to join an organisation that gives you certainty about your growth. Applications are open year-round." })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx("section", { className: "section--tight", "aria-labelledby": "perks-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Life at CompuBrain" }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { id: "perks-title", className: "section__title", children: "What CompuBrainers get" }),
          /* @__PURE__ */ jsx("ul", { className: "feature-grid", style: { marginTop: 28 }, children: perks.map((p) => /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("h3", { children: p.title }),
            /* @__PURE__ */ jsx("p", { children: p.text })
          ] }, p.title)) }),
          /* @__PURE__ */ jsxs("ul", { className: "stat-row", "aria-label": "The team today", children: [
            /* @__PURE__ */ jsxs("li", { children: [
              /* @__PURE__ */ jsx("strong", { children: metrics.team.value }),
              /* @__PURE__ */ jsx("span", { children: metrics.team.label })
            ] }),
            team.slice(0, 3).map((t) => /* @__PURE__ */ jsxs("li", { children: [
              /* @__PURE__ */ jsx("strong", { children: t.value }),
              /* @__PURE__ */ jsx("span", { children: t.label })
            ] }, t.label))
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx("section", { className: "section", "aria-labelledby": "roles-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Job categories" }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { id: "roles-title", className: "section__title", children: "Where you could fit" }),
          /* @__PURE__ */ jsx("ul", { className: "feature-grid", style: { marginTop: 28 }, children: categories.map((c) => /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("h3", { children: c.title }),
            /* @__PURE__ */ jsx("p", { children: c.text })
          ] }, c.title)) }),
          /* @__PURE__ */ jsx("p", { className: "notice", style: { marginTop: 20 }, children: "CompuBrain does not publish individual job openings. Send an open application and HR will match you to current needs." })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx("section", { className: "section--tight", "aria-labelledby": "process-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "How it works" }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { id: "process-title", className: "section__title", children: "Apply in three steps" }),
          /* @__PURE__ */ jsxs("ol", { className: "steps", style: { marginTop: 28 }, children: [
            /* @__PURE__ */ jsxs("li", { children: [
              /* @__PURE__ */ jsx("h3", { children: "Fill in the application" }),
              /* @__PURE__ */ jsx("p", { children: "Tell us about yourself and the department you are interested in, add your experience and qualification, upload your CV and verify your phone number on WhatsApp." })
            ] }),
            /* @__PURE__ */ jsxs("li", { children: [
              /* @__PURE__ */ jsx("h3", { children: "HR reviews your profile" }),
              /* @__PURE__ */ jsx("p", { children: "The Human Relationship team matches your skills to open needs across departments." })
            ] }),
            /* @__PURE__ */ jsxs("li", { children: [
              /* @__PURE__ */ jsx("h3", { children: "Meet the team" }),
              /* @__PURE__ */ jsx("p", { children: "Shortlisted candidates meet the team in Ahmedabad or online." })
            ] })
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx("section", { id: "apply", className: "section", "aria-labelledby": "apply-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Application form" }),
          /* @__PURE__ */ jsx("h2", { id: "apply-title", className: "section__title", style: { marginTop: 12 }, children: "Apply to CompuBrain" }),
          /* @__PURE__ */ jsxs("div", { className: "aside-card", style: { marginTop: 24 }, children: [
            /* @__PURE__ */ jsx("p", { className: "mono-label", children: "Talk to HR" }),
            /* @__PURE__ */ jsxs("p", { children: [
              hr.name,
              /* @__PURE__ */ jsx("br", {}),
              /* @__PURE__ */ jsx("a", { href: telHref(hr.phone), children: hr.phone })
            ] }),
            /* @__PURE__ */ jsx("p", { style: { color: "var(--text-muted)", fontSize: "var(--fs-small)" }, children: "Call or WhatsApp on the same number." }),
            /* @__PURE__ */ jsx("p", { children: /* @__PURE__ */ jsx("a", { className: "link-arrow", href: waHref(hr.phone, "Hi CompuBrain HR, I would like to apply for a role."), target: "_blank", rel: "noopener noreferrer", children: "WhatsApp HR" }) })
          ] })
        ] }),
        /* @__PURE__ */ jsx(ApplicationForm, {})
      ] }) })
    ] }),
    /* @__PURE__ */ jsx(ContactCTA, { title: "Hiring for your team instead?", text: "Our resource hiring service gives you dedicated CompuBrain developers, designers and specialists.", topic: "resource hiring", department: "sales" }),
    /* @__PURE__ */ jsx(JsonLd, { data: graph(breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Careers", path: meta.path }]), webPageSchema(meta)) })
  ] });
}
export {
  CareersPage as default,
  meta
};
