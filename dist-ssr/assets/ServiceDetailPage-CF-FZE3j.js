import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import { Link } from "react-router";
import { h as getCore, serviceHref, departments, childrenOf, s as serviceCategories, b as categoryItems, g as graph, j as faqSchema, k as serviceSchema, w as webPageSchema, coreServices, t as telHref, SITE_URL } from "../entry-server.js";
import { S as ServiceCards } from "./ServiceCards-C6t_USdk.js";
import { c as cardAccent } from "./card-accents-DCRPdWPv.js";
import { d as departmentFor, I as InnerPageLayout, L as LandingBody, r as resolveRelated } from "./related-hHAezu1q.js";
import { i as imageUrl } from "./ResponsiveImage-xnQMnp4k.js";
import "react";
import "react-dom/server";
import "./RevealCard-DDW7YXzo.js";
import "./JsonLd-CHd-QimF.js";
import "./ContactCTA-DFwhEnn2.js";
import "./FaqList-8zLvuBYw.js";
function serviceMeta(entry, c) {
  return {
    title: c.seo.title,
    description: c.seo.description,
    path: `/services/${entry.slug}/`,
    image: entry.visual.image ? `${SITE_URL}${imageUrl(entry.visual.image)}` : void 0,
    imageAlt: entry.visual.image ? `${entry.name} by CompuBrain` : void 0
  };
}
function ServiceDetailPage({ entry, content: c }) {
  const isCore = entry.kind === "core";
  const parent = getCore(entry.parent);
  const path = `/services/${entry.slug}/`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services/" },
    ...isCore ? [] : [{ name: parent.name, path: serviceHref(parent) }],
    { name: entry.name, path }
  ];
  const deptId = departmentFor[entry.slug] ?? departmentFor[entry.parent] ?? "website";
  const dept = departments.find((d) => d.id === deptId);
  const family = isCore ? childrenOf(entry.slug) : childrenOf(parent.slug).filter((s) => s.slug !== entry.slug);
  const meta = serviceMeta(entry, c);
  const category = isCore ? serviceCategories.find((k) => k.href === path) : void 0;
  const subCards = category ? categoryItems(category) : isCore ? family.filter((s) => s.hasPage).map((s) => ({ label: s.name, href: serviceHref(s) })) : [];
  const subSection = subCards.length > 0 && /* @__PURE__ */ jsxs("section", { className: "container svc-section svc-section--page", "aria-labelledby": "specialisms-title", children: [
    /* @__PURE__ */ jsx("div", { className: "svc-section__head", children: /* @__PURE__ */ jsxs("h2", { id: "specialisms-title", className: "svc-section__title", children: [
      entry.name,
      " services ",
      /* @__PURE__ */ jsxs("span", { className: "count", children: [
        "(",
        subCards.length,
        ")"
      ] })
    ] }) }),
    category?.groups ? category.groups.map((g) => /* @__PURE__ */ jsxs("div", { className: "svc-group", children: [
      /* @__PURE__ */ jsxs("h3", { className: "svc-group__title", children: [
        g.label,
        " ",
        /* @__PURE__ */ jsxs("span", { className: "count", children: [
          "(",
          g.items.length,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ jsx(ServiceCards, { items: g.items })
    ] }, g.label)) : /* @__PURE__ */ jsx(ServiceCards, { items: subCards })
  ] });
  return /* @__PURE__ */ jsx(
    InnerPageLayout,
    {
      crumbs,
      back: isCore ? { name: "Services", path: "/services/" } : { name: parent.name, path: serviceHref(parent) },
      identity: isCore ? "Service line" : parent.name,
      h1: c.h1,
      lede: c.lede,
      facts: c.facts,
      actions: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Link, { className: "btn btn--dark btn--plain", to: `/contact/?topic=${encodeURIComponent(entry.name)}&dept=${dept.id}`, children: "Get a proposal" }),
        /* @__PURE__ */ jsxs("a", { className: "btn btn--ghost btn--plain", href: "#more", children: [
          "More about ",
          entry.name
        ] })
      ] }),
      accent: cardAccent(serviceHref(entry)),
      visual: { ...entry.visual, wordmark: entry.name, wordmarkSub: isCore ? "CompuBrain service line" : parent.name, imageAlt: `${entry.name} by CompuBrain` },
      moreTitle: `More about ${entry.name}`,
      beforeMore: subSection || void 0,
      aside: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { className: "aside-card", children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label", children: "Talk to the team" }),
          /* @__PURE__ */ jsxs("p", { children: [
            dept.name,
            /* @__PURE__ */ jsx("br", {}),
            /* @__PURE__ */ jsx("a", { href: telHref(dept.phone), children: dept.phone })
          ] }),
          /* @__PURE__ */ jsx("p", { style: { color: "var(--text-muted)", fontSize: "var(--fs-small)" }, children: "Call or WhatsApp on the same number." })
        ] }),
        family.length > 0 && /* @__PURE__ */ jsxs("nav", { className: "aside-card", "aria-label": isCore ? `${entry.name} specialisms` : `More in ${parent.name}`, children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label", children: isCore ? "Specialisms" : `More in ${parent.name}` }),
          /* @__PURE__ */ jsxs("ul", { children: [
            !isCore && /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, { to: serviceHref(parent), children: [
              parent.name,
              " overview"
            ] }) }),
            family.filter((s) => s.hasPage).map((s) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: serviceHref(s), children: s.name }) }, s.slug))
          ] })
        ] }),
        isCore && /* @__PURE__ */ jsxs("div", { className: "aside-card", children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label", children: "Also includes" }),
          /* @__PURE__ */ jsx("ul", { className: "tag-list", children: entry.tags.map((t) => /* @__PURE__ */ jsx("li", { children: t }, t)) })
        ] })
      ] }),
      relatedTitle: isCore ? "Other CompuBrain services" : `Related services`,
      related: resolveRelated(c.related.length ? c.related : coreServices.filter((s) => s.slug !== entry.slug).map((s) => s.slug)),
      cta: { topic: entry.name, department: dept.id, title: `Talk to us about ${entry.name.replace(/\s*\(.*\)/, "")}.` },
      jsonLd: graph(
        webPageSchema(meta),
        serviceSchema({ name: entry.name, description: c.overview.answer, path, serviceType: c.seo.primaryKeyword, parentName: isCore ? void 0 : parent.name }),
        faqSchema(c.faqs, path)
      ),
      children: /* @__PURE__ */ jsx(LandingBody, { c, name: entry.name }, c.slug)
    }
  );
}
export {
  ServiceDetailPage as default,
  serviceMeta
};
