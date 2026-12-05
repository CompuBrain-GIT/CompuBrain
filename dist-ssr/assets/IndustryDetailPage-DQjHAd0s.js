import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { Link } from "react-router";
import { industryHref, g as graph, j as faqSchema, O as ORG_ID, w as webPageSchema, industries, n as absoluteUrl, SITE_URL } from "../entry-server.js";
import { I as InnerPageLayout, L as LandingBody, r as resolveRelated } from "./related-hHAezu1q.js";
import { i as imageUrl } from "./ResponsiveImage-xnQMnp4k.js";
import "react";
import "react-dom/server";
import "./JsonLd-CHd-QimF.js";
import "./ContactCTA-DFwhEnn2.js";
import "./card-accents-DCRPdWPv.js";
import "./FaqList-8zLvuBYw.js";
function industryMeta(entry, c) {
  return {
    title: c.seo.title,
    description: c.seo.description,
    path: industryHref(entry.slug),
    image: entry.visual.image ? `${SITE_URL}${imageUrl(entry.visual.image)}` : void 0
  };
}
function IndustryDetailPage({ entry, content: c }) {
  const path = industryHref(entry.slug);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Industries", path: "/industries/" },
    { name: entry.name, path }
  ];
  const meta = industryMeta(entry, c);
  return /* @__PURE__ */ jsx(
    InnerPageLayout,
    {
      crumbs,
      back: { name: "Industries", path: "/industries/" },
      identity: "Industry",
      h1: c.h1,
      lede: c.lede,
      facts: c.facts,
      actions: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Link, { className: "btn btn--dark btn--plain", to: `/contact/?topic=${encodeURIComponent(entry.name)}&dept=sales`, children: "Discuss your project" }),
        /* @__PURE__ */ jsxs("a", { className: "btn btn--ghost btn--plain", href: "#more", children: [
          "More about ",
          entry.name
        ] })
      ] }),
      visual: { ...entry.visual, wordmark: entry.name, imageAlt: `${entry.name} by CompuBrain` },
      moreTitle: `CompuBrain for ${entry.name}`,
      aside: /* @__PURE__ */ jsxs("nav", { className: "aside-card", "aria-label": "Other industries", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label", children: "Other industries" }),
        /* @__PURE__ */ jsx("ul", { children: industries.filter((i) => i.slug !== entry.slug).map((i) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: industryHref(i.slug), children: i.name }) }, i.slug)) })
      ] }),
      relatedTitle: "Services and products for this industry",
      related: resolveRelated(c.related),
      cta: { topic: entry.name, department: "sales", title: `Let's talk ${entry.name.split(/[,&]/)[0].trim().toLowerCase()}.` },
      jsonLd: graph(
        { ...webPageSchema(meta), about: [{ "@id": ORG_ID }, { "@type": "Thing", name: entry.name }], url: absoluteUrl(path) },
        faqSchema(c.faqs, path)
      ),
      children: /* @__PURE__ */ jsx(LandingBody, { c, name: entry.name }, c.slug)
    }
  );
}
export {
  IndustryDetailPage as default,
  industryMeta
};
