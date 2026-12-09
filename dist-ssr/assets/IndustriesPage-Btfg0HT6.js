import { jsxs, Fragment, jsx } from "react/jsx-runtime";
import { industries, industryHref, g as graph, d as itemListSchema, w as webPageSchema, m as industriesPath, e as breadcrumbSchema } from "../entry-server.js";
import { R as RevealCard } from "./RevealCard-DDW7YXzo.js";
import { P as PageHeading } from "./PageHeading-DVMIpbGq.js";
import { C as ContactCTA } from "./ContactCTA-DFwhEnn2.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import "react";
import "react-dom/server";
import "react-router";
import "./ResponsiveImage-xnQMnp4k.js";
import "./card-accents-DCRPdWPv.js";
const meta = {
  title: `Industries We Serve: ${industries.length} Sectors | CompuBrain`,
  description: `Websites, marketing, branding, CRM and automation for ${industries.length} industries — from media and agriculture to real estate, retail, healthcare and travel.`,
  path: industriesPath
};
function IndustriesPage() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      PageHeading,
      {
        title: "Industries",
        large: true,
        count: industries.length,
        lede: "The sectors CompuBrain works in, and the technology, digital, marketing and business solutions we bring to each."
      }
    ),
    /* @__PURE__ */ jsx("div", { className: "container", children: /* @__PURE__ */ jsx("ul", { className: "card-grid listing-grid", "aria-label": "Industries", children: industries.map((i) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
      RevealCard,
      {
        id: i.slug,
        href: industryHref(i.slug),
        name: i.name,
        summary: i.summary,
        facts: [{ label: "Key services", values: i.focus }],
        cta: "Explore industry",
        headingLevel: 2
      }
    ) }, i.slug)) }) }),
    /* @__PURE__ */ jsx(ContactCTA, { title: "Your industry, our playbook.", text: "Tell us your sector and goals. We will share relevant work and the team that has done it before.", topic: "our industry", department: "sales" }),
    /* @__PURE__ */ jsx(
      JsonLd,
      {
        data: graph(
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Industries", path: meta.path }]),
          webPageSchema(meta, "CollectionPage"),
          itemListSchema("Industries served by CompuBrain", industries.map((i) => ({ name: i.name, path: industryHref(i.slug) })))
        )
      }
    )
  ] });
}
export {
  IndustriesPage as default,
  meta
};
