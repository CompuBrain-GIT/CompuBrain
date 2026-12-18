import { jsxs, Fragment, jsx } from "react/jsx-runtime";
import { Link } from "react-router";
import { s as serviceCategories, d as categoryItems, A as ArrowRight, g as graph, e as itemListSchema, w as webPageSchema, f as breadcrumbSchema } from "../entry-server.js";
import { S as ServiceCards } from "./ServiceCards-BrcgA-iz.js";
import { P as PageHeading } from "./PageHeading-DVMIpbGq.js";
import { C as ContactCTA } from "./ContactCTA-Mg1Wj7xO.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import "react";
import "react-dom/server";
import "./RevealCard-LI8uz5nf.js";
import "./ResponsiveImage-Dv_1UW7i.js";
import "./card-accents-DCRPdWPv.js";
const meta = {
  title: "Digital & Technology Services in Ahmedabad | CompuBrain",
  description: "Explore every CompuBrain service: consulting, domains and hosting, websites, e-commerce, Google and Meta ads, SEO, AEO, branding, social media and video.",
  path: "/services/"
};
const subcategoryCount = serviceCategories.reduce((n, c) => n + categoryItems(c).length, 0);
function ServicesPage() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      PageHeading,
      {
        title: "Services",
        large: true,
        count: serviceCategories.length,
        lede: `${serviceCategories.length} service lines and ${subcategoryCount} specialisms — consulting, hosting, websites, marketing, branding, social media, broadcasting and resource hiring — from one Ahmedabad team.`
      }
    ),
    /* @__PURE__ */ jsx("div", { className: "container service-directory", children: serviceCategories.map((c) => {
      const items = categoryItems(c);
      return /* @__PURE__ */ jsxs("section", { id: c.slug, className: "svc-section", "aria-labelledby": `${c.slug}-title`, children: [
        /* @__PURE__ */ jsxs("div", { className: "svc-section__head", children: [
          /* @__PURE__ */ jsxs("h2", { id: `${c.slug}-title`, className: "svc-section__title", children: [
            c.name,
            " ",
            /* @__PURE__ */ jsxs("span", { className: "count", children: [
              "(",
              items.length,
              ")"
            ] })
          ] }),
          /* @__PURE__ */ jsxs(Link, { to: c.href, className: "svc-section__link", children: [
            "Explore ",
            c.name,
            " expertise",
            /* @__PURE__ */ jsx(ArrowRight, { size: 16, strokeWidth: 1.5, "aria-hidden": "true" })
          ] })
        ] }),
        c.groups ? c.groups.map((g) => /* @__PURE__ */ jsxs("div", { className: "svc-group", children: [
          /* @__PURE__ */ jsxs("h3", { className: "svc-group__title", children: [
            /* @__PURE__ */ jsx(Link, { to: g.href, children: g.label }),
            " ",
            /* @__PURE__ */ jsxs("span", { className: "count", children: [
              "(",
              g.items.length,
              ")"
            ] })
          ] }),
          /* @__PURE__ */ jsx(ServiceCards, { items: g.items })
        ] }, g.label)) : /* @__PURE__ */ jsx(ServiceCards, { items: c.items })
      ] }, c.slug);
    }) }),
    /* @__PURE__ */ jsx(ContactCTA, { title: "Not sure which service you need?", text: "Describe the problem. We will tell you which of our teams should own it — or if you need us at all.", topic: "which service fits" }),
    /* @__PURE__ */ jsx(
      JsonLd,
      {
        data: graph(
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Services", path: meta.path }]),
          webPageSchema(meta, "CollectionPage"),
          itemListSchema(
            "CompuBrain services",
            serviceCategories.flatMap((c) => categoryItems(c).map((i) => ({ name: i.label, path: i.href })))
          )
        )
      }
    )
  ] });
}
export {
  ServicesPage as default,
  meta
};
