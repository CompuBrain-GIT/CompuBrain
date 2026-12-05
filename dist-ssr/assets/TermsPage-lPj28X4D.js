import { jsxs, Fragment, jsx } from "react/jsx-runtime";
import { company, g as graph, w as webPageSchema, e as breadcrumbSchema } from "../entry-server.js";
import { P as PageHeading } from "./PageHeading-DVMIpbGq.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import { LEGAL_UPDATED } from "./PrivacyPage-CZuDwuEo.js";
import "react";
import "react-dom/server";
import "react-router";
const meta = {
  title: "Terms & Conditions | CompuBrain Private Limited",
  description: "Terms for using compubrain.com, the website of CompuBrain Private Limited, Ahmedabad: content, intellectual property, links, liability and governing law.",
  path: "/terms-and-conditions/"
};
function TermsPage() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHeading, { title: "Terms & Conditions", large: true, lede: `Last updated ${LEGAL_UPDATED}` }),
    /* @__PURE__ */ jsx("div", { className: "container section--tight", children: /* @__PURE__ */ jsxs("div", { className: "prose legal", children: [
      /* @__PURE__ */ jsxs("p", { className: "lead-text", children: [
        "These terms apply to your use of compubrain.com, operated by ",
        company.legalName,
        ", Ahmedabad, Gujarat, India. By using the website you agree to them. Services and products are supplied under separate written proposals or agreements."
      ] }),
      /* @__PURE__ */ jsx("h2", { children: "Website content" }),
      /* @__PURE__ */ jsx("p", { children: "Content on this website is general information about CompuBrain and its services. It is not a binding offer. Scope, timelines and prices are confirmed only in a written proposal." }),
      /* @__PURE__ */ jsx("h2", { children: "Intellectual property" }),
      /* @__PURE__ */ jsxs("p", { children: [
        "The CompuBrain name, logo, monogram, product names and website content belong to ",
        company.legalName,
        " unless stated otherwise. Client names and work samples are shown with reference to projects CompuBrain delivered and remain the property of their owners. Request the official logo kit through the brand manual rather than copying assets from this site."
      ] }),
      /* @__PURE__ */ jsx("h2", { children: "Acceptable use" }),
      /* @__PURE__ */ jsx("p", { children: "Do not misuse the website, attempt unauthorised access, or use it to send unlawful or harmful material." }),
      /* @__PURE__ */ jsx("h2", { children: "Third-party links" }),
      /* @__PURE__ */ jsx("p", { children: "We link to external services such as WhatsApp, Google Maps and social networks. We are not responsible for their content or practices." }),
      /* @__PURE__ */ jsx("h2", { children: "Liability" }),
      /* @__PURE__ */ jsx("p", { children: "The website is provided “as is”. To the extent permitted by law, CompuBrain is not liable for losses arising from use of the website or reliance on its general information." }),
      /* @__PURE__ */ jsx("h2", { children: "Governing law" }),
      /* @__PURE__ */ jsx("p", { children: "These terms are governed by the laws of India. Courts in Ahmedabad, Gujarat have jurisdiction." }),
      /* @__PURE__ */ jsx("h2", { children: "Contact" }),
      /* @__PURE__ */ jsxs("p", { children: [
        "Questions about these terms: ",
        /* @__PURE__ */ jsx("a", { href: `mailto:${company.email}`, children: company.email }),
        " or ",
        /* @__PURE__ */ jsx("a", { href: company.phoneHref, children: company.phone }),
        "."
      ] })
    ] }) }),
    /* @__PURE__ */ jsx(JsonLd, { data: graph(
      breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Terms & Conditions", path: meta.path }]),
      webPageSchema(meta)
    ) })
  ] });
}
export {
  TermsPage as default,
  meta
};
