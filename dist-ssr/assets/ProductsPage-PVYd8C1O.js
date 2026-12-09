import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { useState, useMemo } from "react";
import { saasHref, S as Search, saasProducts, g as graph, d as itemListSchema, w as webPageSchema, p as productsPath, e as breadcrumbSchema } from "../entry-server.js";
import { p as productBrand, a as productTheme } from "./product-brands-DjCjf-Td.js";
import { R as RevealCard } from "./RevealCard-DDW7YXzo.js";
import { P as PageHeading } from "./PageHeading-DVMIpbGq.js";
import { X, m as matches } from "./search-BCSTqHIA.js";
import { C as ContactCTA } from "./ContactCTA-DFwhEnn2.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import "react-dom/server";
import "react-router";
import "./ResponsiveImage-xnQMnp4k.js";
import "./card-accents-DCRPdWPv.js";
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
