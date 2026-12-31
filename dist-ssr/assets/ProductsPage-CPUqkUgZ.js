import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { useState, useMemo } from "react";
import { c as createLucideIcon, saasHref, allServices, serviceHref, saasProducts, industries, industryHref, coreServices, g as graph, e as itemListSchema, w as webPageSchema, p as productsPath, f as breadcrumbSchema } from "../entry-server.js";
import { p as productBrand, a as productTheme } from "./product-brands-2-FswCuH.js";
import { R as RevealCard } from "./RevealCard-LI8uz5nf.js";
import { P as PageHeading } from "./PageHeading-DVMIpbGq.js";
import { C as ContactCTA } from "./ContactCTA-Mg1Wj7xO.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import "react-dom/server";
import "react-router";
import "./ResponsiveImage-Dv_1UW7i.js";
import "./card-accents-DCRPdWPv.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
];
const Search = createLucideIcon("search", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
];
const X = createLucideIcon("x", __iconNode);
function ProductCard({ product, headingLevel = 3 }) {
  const brand = productBrand(product.slug);
  return /* @__PURE__ */ jsx(
    RevealCard,
    {
      href: saasHref(product.slug),
      name: product.name,
      summary: product.summary,
      facts: [
        { label: "Category", values: [product.category] },
        { label: "Built for", values: [product.audience] }
      ],
      cta: "View product",
      headingLevel,
      brand: { logo: brand.logo, style: productTheme(product.slug) }
    }
  );
}
function SearchBar({ value, onChange, label, placeholder, id = "listing-search" }) {
  return /* @__PURE__ */ jsxs("div", { className: "searchbar", role: "search", children: [
    /* @__PURE__ */ jsx("label", { htmlFor: id, className: "visually-hidden", children: label }),
    /* @__PURE__ */ jsx(Search, { size: 18, strokeWidth: 1.5, "aria-hidden": "true" }),
    /* @__PURE__ */ jsx(
      "input",
      {
        id,
        type: "search",
        value,
        placeholder: placeholder ?? label,
        onChange: (e) => onChange(e.target.value),
        autoComplete: "off",
        enterKeyHint: "search"
      }
    ),
    value && /* @__PURE__ */ jsx("button", { type: "button", className: "icon-btn searchbar__clear", onClick: () => onChange(""), "aria-label": "Clear search", children: /* @__PURE__ */ jsx(X, { size: 16, strokeWidth: 1.5, "aria-hidden": "true" }) })
  ] });
}
const coreName = (slug) => coreServices.find((c) => c.slug === slug)?.name ?? "";
[
  ...allServices.map((s) => ({
    type: s.kind === "core" ? "Service" : coreName(s.parent),
    title: s.name,
    summary: s.summary,
    href: serviceHref(s),
    haystack: [s.name, s.summary, ...s.tags, coreName(s.parent)].join(" ").toLowerCase()
  })),
  ...saasProducts.map((p) => ({
    type: "Product",
    title: p.name,
    summary: p.summary,
    href: saasHref(p.slug),
    haystack: [p.name, p.category, p.summary, p.tagline, p.audience, "product saas"].join(" ").toLowerCase()
  })),
  ...industries.map((i) => ({
    type: "Industry",
    title: i.name,
    summary: i.summary,
    href: industryHref(i.slug),
    haystack: [i.name, i.summary, ...i.focus].join(" ").toLowerCase()
  })),
  { type: "Company", title: "About CompuBrain", summary: "History, team, values and approach.", href: "/about/", haystack: "about company history founder bijoy patel team values" },
  { type: "Company", title: "Careers", summary: "Work with 116 CompuBrainers in Ahmedabad.", href: "/careers/", haystack: "careers jobs hiring internship hr apply application resume cv" },
  { type: "Company", title: "Contact book", summary: "Department phone and WhatsApp lines, offices.", href: "/contact/", haystack: "contact phone whatsapp email address office map department" },
  { type: "Company", title: "Insights & FAQs", summary: "Answers about services, products and working with CompuBrain.", href: "/insights/", haystack: "insights faq questions answers knowledge" }
];
const matches = (haystack, query) => query.toLowerCase().trim().split(/\s+/).filter(Boolean).every((t) => haystack.toLowerCase().includes(t));
const meta = {
  title: "Products for Leads, Documents, Care & Messaging | CompuBrain",
  description: "CompuBrain’s in-house products: WorkWall, Commune, Care, FootFall, DigiDend, Social Media 3.0, Cortal, ProBroker, DocBot, NetworkKing, Ticket Window.",
  path: productsPath
};
function ProductsPage() {
  const [q, setQ] = useState("");
  const results = useMemo(
    () => saasProducts.filter((p) => matches([p.name, p.category, p.summary, p.tagline, p.audience].join(" "), q)),
    [q]
  );
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      PageHeading,
      {
        title: "Products",
        large: true,
        count: saasProducts.length,
        lede: "CompuBrain has built 11 in-house products to take manual work and data loss out of sales, documents, messaging, customer care and support. Every product offers a free demo."
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsxs("div", { className: "listing-toolbar", children: [
        /* @__PURE__ */ jsx(SearchBar, { value: q, onChange: setQ, label: "Search products", placeholder: "Search products, e.g. leads, WhatsApp, documents" }),
        /* @__PURE__ */ jsxs("p", { className: "result-count", "aria-live": "polite", children: [
          results.length,
          " of ",
          saasProducts.length,
          " products"
        ] })
      ] }),
      results.length ? /* @__PURE__ */ jsx("ul", { className: "card-grid", children: results.map((p) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(ProductCard, { product: p, headingLevel: 2 }) }, p.slug)) }) : /* @__PURE__ */ jsxs("div", { className: "empty-state", children: [
        /* @__PURE__ */ jsxs("p", { className: "lead-text", children: [
          "No products match “",
          q,
          "”."
        ] }),
        /* @__PURE__ */ jsx("button", { type: "button", className: "btn btn--dark", onClick: () => setQ(""), children: "Clear search" })
      ] }),
      /* @__PURE__ */ jsx("section", { className: "section--tight", "aria-labelledby": "stack-title", style: { marginTop: "var(--section)" }, "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("h2", { id: "stack-title", className: "section__title", children: "How the products work together" }),
        /* @__PURE__ */ jsxs("div", { className: "prose", children: [
          /* @__PURE__ */ jsx("p", { className: "lead-text", children: "Several CompuBrain products connect into one lead-to-close flow, used most by real-estate developers." }),
          /* @__PURE__ */ jsxs("ol", { children: [
            /* @__PURE__ */ jsx("li", { children: "FootFall captures visitors at site visits, showrooms and events." }),
            /* @__PURE__ */ jsx("li", { children: "DigiDend collects every enquiry — website, Facebook, Instagram, Google Ads — in one dashboard." }),
            /* @__PURE__ */ jsx("li", { children: "WorkWall tracks each lead’s timeline, transactions and follow-ups." }),
            /* @__PURE__ */ jsx("li", { children: "DocBot generates the agreements; Commune stores and shares them with buyers." }),
            /* @__PURE__ */ jsx("li", { children: "Care logs and tracks every buyer complaint from pre-possession to society handover." }),
            /* @__PURE__ */ jsx("li", { children: "ProBroker keeps channel partners informed; NetworkKing and Cortal handle broadcasts and personalised messages." }),
            /* @__PURE__ */ jsx("li", { children: "Ticket Window resolves after-sales support requests." })
          ] })
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ jsx(ContactCTA, { title: "See a product in action.", text: "Every CompuBrain product offers a free demo. Tell us your workflow and we will show you the parts that matter.", department: "saas", topic: "a product demo" }),
    /* @__PURE__ */ jsx(
      JsonLd,
      {
        data: graph(
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Products", path: meta.path }]),
          webPageSchema(meta, "CollectionPage"),
          itemListSchema("CompuBrain products", saasProducts.map((p) => ({ name: p.name, path: saasHref(p.slug) })))
        )
      }
    )
  ] });
}
export {
  ProductsPage as default,
  meta
};
