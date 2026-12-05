import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { Link } from "react-router";
import { saasHref, p as productsPath, departments, saasProducts, g as graph, j as faqSchema, l as softwareSchema, w as webPageSchema, t as telHref, SITE_URL } from "../entry-server.js";
import { p as productBrand, a as productTheme } from "./product-brands-DjCjf-Td.js";
import { I as InnerPageLayout, L as LandingBody, r as resolveRelated } from "./related-Bs2H2C92.js";
import { i as imageUrl } from "./ResponsiveImage-CDCN3eVX.js";
import "react";
import "react-dom/server";
import "./JsonLd-CHd-QimF.js";
import "./ContactCTA-DFwhEnn2.js";
import "./card-accents-DCRPdWPv.js";
import "./FaqList-8zLvuBYw.js";
function saasMeta(entry, c) {
  return {
    title: c.seo.title,
    description: c.seo.description,
    path: saasHref(entry.slug),
    image: entry.visual.image ? `${SITE_URL}${imageUrl(entry.visual.image)}` : void 0,
    imageAlt: entry.visual.imageAlt,
    ogType: "product"
  };
}
const offers = {
  "social-media-3-0": { price: "999", priceCurrency: "USD", description: "Yearly plan, paid in advance. Taxes as per current law." }
};
function ProductDetailPage({ entry, content: c }) {
  const path = saasHref(entry.slug);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Products", path: productsPath },
    { name: entry.name, path }
  ];
  const dept = departments.find((d) => d.id === "saas");
  const meta = saasMeta(entry, c);
  const others = saasProducts.filter((p) => p.slug !== entry.slug);
  const brand = productBrand(entry.slug);
  return /* @__PURE__ */ jsx(
    InnerPageLayout,
    {
      crumbs,
      back: { name: "Products", path: productsPath },
      identity: `Product · ${entry.category}`,
      product: { logo: brand.logo, theme: productTheme(entry.slug) },
      h1: c.h1,
      lede: c.lede,
      facts: c.facts,
      actions: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Link, { className: "btn btn--product btn--plain", to: `/contact/?topic=${encodeURIComponent(`${entry.name} demo`)}&dept=saas`, children: "Book a free demo" }),
        entry.externalUrl && /* @__PURE__ */ jsxs("a", { className: "btn btn--ghost btn--plain", href: entry.externalUrl, target: "_blank", rel: "noopener noreferrer", children: [
          "Visit ",
          entry.externalUrl.replace(/^https?:\/\/|\/$/g, "")
        ] }),
        /* @__PURE__ */ jsxs("a", { className: "btn btn--ghost btn--plain", href: "#more", children: [
          "More about ",
          entry.name
        ] })
      ] }),
      visual: { ...entry.visual, image: entry.visual.image, wordmark: entry.name, wordmarkSub: entry.tagline, imageAlt: entry.visual.imageAlt },
      moreTitle: `More about ${entry.name}`,
      aside: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "aside-card", children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label", children: "Free demo" }),
          /* @__PURE__ */ jsxs("p", { children: [
            "Products team",
            /* @__PURE__ */ jsx("br", {}),
            /* @__PURE__ */ jsx("a", { href: telHref(dept.phone), children: dept.phone })
          ] }),
          /* @__PURE__ */ jsx("p", { style: { color: "var(--text-muted)", fontSize: "var(--fs-small)" }, children: "Call or WhatsApp on the same number." })
        ] }),
        /* @__PURE__ */ jsxs("nav", { className: "aside-card", "aria-label": "Other products", children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label", children: "Other products" }),
          /* @__PURE__ */ jsx("ul", { children: others.map((p) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: saasHref(p.slug), children: p.name }) }, p.slug)) })
        ] })
      ] }),
      relatedTitle: "Other products and related services",
      related: resolveRelated(c.related),
      cta: { topic: `${entry.name} demo`, department: "saas", title: `See ${entry.name} in action.`, text: `Book a free ${entry.name} demo with the CompuBrain products team. We will walk through your workflow, not a generic script.` },
      jsonLd: graph(
        webPageSchema(meta),
        softwareSchema({
          name: entry.name,
          description: c.overview.answer,
          path,
          category: entry.category,
          features: c.features.map((f) => f.title),
          offer: offers[entry.slug]
        }),
        faqSchema(c.faqs, path)
      ),
      children: /* @__PURE__ */ jsx(LandingBody, { c, name: entry.name }, c.slug)
    }
  );
}
export {
  ProductDetailPage as default,
  saasMeta
};
