import { jsxs, Fragment, jsx } from "react/jsx-runtime";
import { offices, company, g as graph, w as webPageSchema, e as breadcrumbSchema } from "../entry-server.js";
import { P as PageHeading } from "./PageHeading-DVMIpbGq.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import "react";
import "react-dom/server";
import "react-router";
const meta = {
  title: "Privacy Policy | CompuBrain Private Limited",
  description: "How CompuBrain Private Limited handles information on compubrain.com: what we collect, why, how long we keep it, your rights and how to contact us.",
  path: "/privacy-policy/"
};
const LEGAL_UPDATED = "20 November 2026";
function PrivacyPage() {
  const o = offices[0];
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHeading, { title: "Privacy Policy", large: true, lede: `Last updated ${LEGAL_UPDATED}` }),
    /* @__PURE__ */ jsx("div", { className: "container section--tight", children: /* @__PURE__ */ jsxs("div", { className: "prose legal", children: [
      /* @__PURE__ */ jsxs("p", { className: "lead-text", children: [
        "This policy explains how ",
        company.legalName,
        " (“CompuBrain”, “we”) handles information when you use compubrain.com. It covers this website only; client projects and products are governed by their own agreements."
      ] }),
      /* @__PURE__ */ jsx("h2", { children: "What we collect" }),
      /* @__PURE__ */ jsx("p", { children: "This website does not use advertising or analytics cookies and does not ask you to create an account. We receive personal information only when you choose to contact us — by phone, WhatsApp, email or the enquiry form. The form does not store your details on our website: it opens WhatsApp or your email app with your message, and we receive what you send there (typically your name, company, phone number and message)." }),
      /* @__PURE__ */ jsx("p", { children: "Our hosting provider may record standard server logs (IP address, browser type, pages requested and time) for security and reliability." }),
      /* @__PURE__ */ jsx("h2", { children: "Why we use it" }),
      /* @__PURE__ */ jsxs("ul", { children: [
        /* @__PURE__ */ jsx("li", { children: "To reply to your enquiry and provide quotes, demos or services you request." }),
        /* @__PURE__ */ jsx("li", { children: "To keep the website secure and working." }),
        /* @__PURE__ */ jsx("li", { children: "To meet legal, tax and accounting obligations." })
      ] }),
      /* @__PURE__ */ jsx("p", { children: "We do not sell personal information. We do not share it with third parties except service providers who help us operate (such as email, messaging and hosting providers), or where the law requires it." }),
      /* @__PURE__ */ jsx("h2", { children: "Third-party services" }),
      /* @__PURE__ */ jsx("p", { children: "Links to WhatsApp, Google Maps, social networks and other websites take you to services with their own privacy policies. Messages you send through WhatsApp are also subject to WhatsApp’s terms." }),
      /* @__PURE__ */ jsx("h2", { children: "How long we keep it" }),
      /* @__PURE__ */ jsx("p", { children: "We keep enquiry information for as long as needed to respond and maintain the business relationship, and longer only where the law requires." }),
      /* @__PURE__ */ jsx("h2", { children: "Your rights" }),
      /* @__PURE__ */ jsx("p", { children: "Subject to applicable Indian law, including the Digital Personal Data Protection Act, 2023, you may ask to access, correct or erase personal data we hold about you, or withdraw consent. Write to us using the details below." }),
      /* @__PURE__ */ jsx("h2", { children: "Security" }),
      /* @__PURE__ */ jsx("p", { children: "This website is served over HTTPS with modern security headers. No method of transmission is perfectly secure, but we take reasonable measures to protect information." }),
      /* @__PURE__ */ jsx("h2", { children: "Contact" }),
      /* @__PURE__ */ jsxs("address", { children: [
        company.legalName,
        /* @__PURE__ */ jsx("br", {}),
        o.building,
        ", ",
        o.street,
        ", ",
        o.locality,
        ", ",
        o.city,
        ", ",
        o.region,
        " ",
        o.postalCode,
        ", India",
        /* @__PURE__ */ jsx("br", {}),
        "Email: ",
        /* @__PURE__ */ jsx("a", { href: `mailto:${company.email}`, children: company.email }),
        " · Phone: ",
        /* @__PURE__ */ jsx("a", { href: company.phoneHref, children: company.phone })
      ] }),
      /* @__PURE__ */ jsx("h2", { children: "Changes" }),
      /* @__PURE__ */ jsx("p", { children: "We may update this policy. The date at the top shows the latest version." })
    ] }) }),
    /* @__PURE__ */ jsx(JsonLd, { data: graph(
      breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Privacy Policy", path: meta.path }]),
      webPageSchema(meta)
    ) })
  ] });
}
export {
  LEGAL_UPDATED,
  PrivacyPage as default,
  meta
};
