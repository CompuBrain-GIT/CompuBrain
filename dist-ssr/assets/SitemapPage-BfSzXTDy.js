import { jsxs, Fragment, jsx } from "react/jsx-runtime";
import { Link } from "react-router";
import { p as productsPath, saasProducts, saasHref, n as industriesPath, industries, industryHref, coreServices, childrenOf, serviceHref, b as withBase, g as graph, w as webPageSchema, f as breadcrumbSchema } from "../entry-server.js";
import { P as PageHeading } from "./PageHeading-DVMIpbGq.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import "react";
import "react-dom/server";
const meta = {
  title: "Sitemap: All Pages on compubrain.com | CompuBrain",
  description: "Every page on compubrain.com in one place: CompuBrain digital marketing and technology services, SaaS products, industries served and company pages.",
  path: "/sitemap/"
};
const companyPages = [
  { label: "Home", href: "/" },
  { label: "About CompuBrain", href: "/about/" },
  { label: "Insights & FAQs", href: "/insights/" },
  { label: "Careers", href: "/careers/" },
  { label: "Contact", href: "/contact/" },
  { label: "Privacy Policy", href: "/privacy-policy/" },
  { label: "Terms & Conditions", href: "/terms-and-conditions/" }
];
function SitemapPage() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHeading, { title: "Sitemap", large: true, lede: "Every page on compubrain.com, grouped by section." }),
    /* @__PURE__ */ jsx("div", { className: "container section--tight", children: /* @__PURE__ */ jsxs("div", { className: "sitemap", children: [
      /* @__PURE__ */ jsxs("section", { "aria-labelledby": "sm-company", children: [
        /* @__PURE__ */ jsx("h2", { id: "sm-company", children: "Company" }),
        /* @__PURE__ */ jsx("ul", { children: companyPages.map((p) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: p.href, children: p.label }) }, p.href)) })
      ] }),
      /* @__PURE__ */ jsxs("section", { "aria-labelledby": "sm-products", children: [
        /* @__PURE__ */ jsx("h2", { id: "sm-products", children: /* @__PURE__ */ jsx(Link, { to: productsPath, children: "Products" }) }),
        /* @__PURE__ */ jsx("ul", { children: saasProducts.map((p) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: saasHref(p.slug), children: p.name }) }, p.slug)) })
      ] }),
      /* @__PURE__ */ jsxs("section", { "aria-labelledby": "sm-industries", children: [
        /* @__PURE__ */ jsx("h2", { id: "sm-industries", children: /* @__PURE__ */ jsx(Link, { to: industriesPath, children: "Industries" }) }),
        /* @__PURE__ */ jsx("ul", { children: industries.map((i) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: industryHref(i.slug), children: i.name }) }, i.slug)) })
      ] }),
      /* @__PURE__ */ jsxs("section", { "aria-labelledby": "sm-services", className: "sitemap__wide", children: [
        /* @__PURE__ */ jsx("h2", { id: "sm-services", children: /* @__PURE__ */ jsx(Link, { to: "/services/", children: "Services" }) }),
        /* @__PURE__ */ jsx("div", { className: "sitemap__groups", children: coreServices.filter((c) => c.hasPage).map((c) => {
          const kids = childrenOf(c.slug).filter((s) => s.hasPage && s.slug !== c.slug);
          return /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h3", { children: /* @__PURE__ */ jsx(Link, { to: serviceHref(c), children: c.name }) }),
            kids.length > 0 && /* @__PURE__ */ jsx("ul", { children: kids.map((s) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: serviceHref(s), children: s.name }) }, s.slug)) })
          ] }, c.slug);
        }) })
      ] }),
      /* @__PURE__ */ jsxs("section", { "aria-labelledby": "sm-files", className: "sitemap__wide", children: [
        /* @__PURE__ */ jsx("h2", { id: "sm-files", children: "For search engines" }),
        /* @__PURE__ */ jsxs("ul", { className: "sitemap__inline", children: [
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", { href: withBase("/sitemap.xml"), children: "XML sitemap" }) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", { href: withBase("/robots.txt"), children: "robots.txt" }) })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx(JsonLd, { data: graph(breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Sitemap", path: meta.path }]), webPageSchema(meta)) })
  ] });
}
export {
  SitemapPage as default,
  meta
};
