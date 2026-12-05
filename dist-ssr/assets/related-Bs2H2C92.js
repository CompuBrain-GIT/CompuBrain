import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import { Link } from "react-router";
import { c as createLucideIcon, e as breadcrumbSchema, A as ArrowRight, saasProducts, saasHref, industries, industryHref, allServices, coreServices, serviceHref } from "../entry-server.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import { R as ResponsiveImage } from "./ResponsiveImage-CDCN3eVX.js";
import { useRef, useState, useEffect } from "react";
import { C as ContactCTA } from "./ContactCTA-DFwhEnn2.js";
import { a as accentInk } from "./card-accents-DCRPdWPv.js";
import { F as FaqList } from "./FaqList-8zLvuBYw.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
  ["path", { d: "M19 12H5", key: "x3x0zl" }]
];
const ArrowLeft = createLucideIcon("arrow-left", __iconNode);
function Breadcrumb({ crumbs, back, schema = true }) {
  return /* @__PURE__ */ jsxs("div", { className: "page-nav container", children: [
    back && /* @__PURE__ */ jsxs(Link, { to: back.path, className: "back-link", children: [
      /* @__PURE__ */ jsx(ArrowLeft, { size: 16, strokeWidth: 1.5, "aria-hidden": "true" }),
      "Back to ",
      back.name
    ] }),
    /* @__PURE__ */ jsx("nav", { className: "breadcrumb", "aria-label": "Breadcrumb", children: /* @__PURE__ */ jsx("ol", { children: crumbs.map((c, i) => /* @__PURE__ */ jsx("li", { children: i === crumbs.length - 1 ? /* @__PURE__ */ jsx("span", { "aria-current": "page", children: c.name }) : /* @__PURE__ */ jsx(Link, { to: c.path, children: c.name }) }, c.path)) }) }),
    schema && /* @__PURE__ */ jsx(JsonLd, { data: { "@context": "https://schema.org", ...breadcrumbSchema(crumbs) } })
  ] });
}
function HorizontalShowcase({ label, children, autoScroll = false }) {
  const track = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => setEdges({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    let raf = 0;
    let paused = false;
    let carry = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pause = () => paused = true;
    const resume = () => paused = false;
    if (autoScroll && !reduced) {
      el.addEventListener("pointerenter", pause);
      el.addEventListener("pointerleave", resume);
      el.addEventListener("focusin", pause);
      el.addEventListener("focusout", resume);
      el.addEventListener("touchstart", pause, { passive: true });
      const tick = () => {
        if (!paused && document.visibilityState === "visible") {
          carry += 0.35;
          if (carry >= 1) {
            const step = Math.floor(carry);
            carry -= step;
            if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 1) el.scrollTo({ left: 0, behavior: "smooth" });
            else el.scrollLeft += step;
          }
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      el.removeEventListener("pointerenter", pause);
      el.removeEventListener("pointerleave", resume);
      el.removeEventListener("focusin", pause);
      el.removeEventListener("focusout", resume);
      el.removeEventListener("touchstart", pause);
    };
  }, [autoScroll]);
  const page = (dir) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return /* @__PURE__ */ jsxs("div", { className: "showcase", children: [
    /* @__PURE__ */ jsx("div", { className: "showcase__track", ref: track, role: "region", "aria-label": label, tabIndex: 0, children }),
    /* @__PURE__ */ jsxs("div", { className: "showcase__controls", children: [
      /* @__PURE__ */ jsx("button", { type: "button", onClick: () => page(-1), disabled: edges.start, "aria-label": "Scroll left", children: /* @__PURE__ */ jsx(ArrowLeft, { size: 18, strokeWidth: 1.5, "aria-hidden": "true" }) }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: () => page(1), disabled: edges.end, "aria-label": "Scroll right", children: /* @__PURE__ */ jsx(ArrowRight, { size: 18, strokeWidth: 1.5, "aria-hidden": "true" }) })
    ] })
  ] });
}
function RelatedContent({ title, items }) {
  if (!items.length) return null;
  return /* @__PURE__ */ jsxs("section", { className: "related", "aria-labelledby": "related-title", children: [
    /* @__PURE__ */ jsx("h2", { id: "related-title", className: "related__title", children: title }),
    /* @__PURE__ */ jsx(HorizontalShowcase, { label: title, children: items.map((it) => {
      const img = it.image ?? it.visual.image;
      return /* @__PURE__ */ jsxs(Link, { to: it.href, className: `showcase__item${img ? "" : ` is-text tone-${it.visual.tone}`}`, children: [
        img && /* @__PURE__ */ jsx(ResponsiveImage, { image: img, alt: "", sizes: "(min-width: 1440px) 334px, (min-width: 768px) 24vw, 220px" }),
        /* @__PURE__ */ jsxs("span", { className: "showcase__name", children: [
          /* @__PURE__ */ jsx("span", { className: "showcase__meta", style: img ? void 0 : { color: "inherit", opacity: 0.75 }, children: it.meta }),
          it.name
        ] })
      ] }, it.href);
    }) })
  ] });
}
function InnerPageLayout(p) {
  const { visual, product } = p;
  const logo = product?.logo;
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Breadcrumb, { crumbs: p.crumbs, back: p.back }),
    /* @__PURE__ */ jsx("div", { className: "container", children: /* @__PURE__ */ jsxs("div", { className: "profile", children: [
      /* @__PURE__ */ jsxs("section", { className: "profile__card", "aria-labelledby": "page-title", children: [
        /* @__PURE__ */ jsx("span", { className: "profile__identity mono-label", children: p.identity }),
        /* @__PURE__ */ jsx("h1", { id: "page-title", className: "profile__title", children: p.h1 }),
        /* @__PURE__ */ jsx("p", { className: "profile__lede", children: p.lede }),
        p.facts.length > 0 && /* @__PURE__ */ jsx("dl", { className: "profile__facts", children: p.facts.map((f) => /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("dt", { children: f.label }),
          f.values.map((v, j) => /* @__PURE__ */ jsx("dd", { children: v }, j))
        ] }, f.label)) }),
        /* @__PURE__ */ jsx("div", { className: "profile__actions", children: p.actions })
      ] }),
      /* @__PURE__ */ jsx(
        "figure",
        {
          className: logo ? "profile__visual profile__visual--product" : p.accent ? "profile__visual is-accent" : `profile__visual tone-${visual.tone}${visual.image ? " is-photo" : ""}`,
          style: logo || !p.accent ? { margin: 0 } : { margin: 0, background: p.accent, color: accentInk(p.accent) },
          children: logo ? /* @__PURE__ */ jsxs("figcaption", { className: "profile__brand", children: [
            /* @__PURE__ */ jsxs("span", { className: `profile__logo${logo.width / logo.height < 3 ? " is-mark" : ""}`, children: [
              /* @__PURE__ */ jsx("img", { className: "logo-light", src: logo.src, width: logo.width, height: logo.height, alt: `${visual.wordmark} logo`, decoding: "async" }),
              logo.darkSrc && /* @__PURE__ */ jsx("img", { className: "logo-dark", src: logo.darkSrc, width: logo.width, height: logo.height, alt: `${visual.wordmark} logo`, decoding: "async" })
            ] }),
            visual.wordmarkSub && /* @__PURE__ */ jsx("small", { children: visual.wordmarkSub })
          ] }) : visual.image && !p.accent ? /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(
              ResponsiveImage,
              {
                image: visual.image,
                alt: visual.imageAlt ?? visual.wordmark,
                sizes: "(min-width: 960px) 48vw, 100vw",
                priority: true
              }
            ),
            visual.caption && /* @__PURE__ */ jsx("figcaption", { className: "profile__caption", children: visual.caption })
          ] }) : /* @__PURE__ */ jsxs("figcaption", { className: "profile__wordmark", children: [
            visual.wordmark,
            visual.wordmarkSub && /* @__PURE__ */ jsx("small", { children: visual.wordmarkSub })
          ] })
        }
      )
    ] }) }),
    p.beforeMore,
    /* @__PURE__ */ jsxs(
      "section",
      {
        className: "more container",
        id: "more",
        "aria-labelledby": "more-title",
        style: p.accent ? { "--page-accent": p.accent } : void 0,
        children: [
          /* @__PURE__ */ jsx("h2", { id: "more-title", className: "more__title", children: p.moreTitle }),
          /* @__PURE__ */ jsxs("div", { className: "more__layout", children: [
            /* @__PURE__ */ jsx("div", { className: "more__main", children: p.children }),
            p.aside && /* @__PURE__ */ jsx("aside", { className: "more__aside", "aria-label": "Related links", children: p.aside })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsx(RelatedContent, { title: p.relatedTitle, items: p.related }),
    /* @__PURE__ */ jsx(ContactCTA, { ...p.cta }),
    /* @__PURE__ */ jsx(JsonLd, { data: p.jsonLd })
  ] });
  if (!product) return content;
  return /* @__PURE__ */ jsx("div", { className: `product-page${product.theme ? " is-themed" : ""}`, style: product.theme, children: content });
}
function LandingBody({ c, name }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("div", { className: "answer-box", "data-reveal": true, children: [
      /* @__PURE__ */ jsx("h2", { children: c.overview.question }),
      /* @__PURE__ */ jsx("p", { children: c.overview.answer })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "prose", "data-reveal": true, children: c.intro.map((p, i) => /* @__PURE__ */ jsx("p", { className: "lead-text", children: p }, i)) }),
    /* @__PURE__ */ jsxs("section", { id: "capabilities", "aria-labelledby": "capabilities-title", "data-reveal": true, children: [
      /* @__PURE__ */ jsx("h2", { id: "capabilities-title", className: "block-title", children: c.featuresHeading }),
      /* @__PURE__ */ jsx("ul", { className: "feature-grid", children: c.features.map((f, i) => /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("h3", { children: f.title }),
        /* @__PURE__ */ jsx("p", { children: f.text })
      ] }, i)) })
    ] }),
    c.useCases && /* @__PURE__ */ jsxs("section", { "aria-labelledby": "usecases-title", "data-reveal": true, children: [
      /* @__PURE__ */ jsx("h2", { id: "usecases-title", className: "block-title", children: c.useCases.heading }),
      /* @__PURE__ */ jsx("ul", { className: "feature-grid", children: c.useCases.items.map((f, i) => /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("h3", { children: f.title }),
        /* @__PURE__ */ jsx("p", { children: f.text })
      ] }, i)) })
    ] }),
    c.sections && c.sections.length > 0 && /* @__PURE__ */ jsx("div", { children: c.sections.map((s, i) => /* @__PURE__ */ jsxs("section", { className: "qa prose", "data-reveal": true, children: [
      /* @__PURE__ */ jsx("h2", { children: s.heading }),
      /* @__PURE__ */ jsx("p", { className: "qa__answer", children: s.answer }),
      s.paragraphs?.map((p, j) => /* @__PURE__ */ jsx("p", { children: p }, j)),
      s.bullets && /* @__PURE__ */ jsx("ul", { children: s.bullets.map((b, j) => /* @__PURE__ */ jsx("li", { children: b }, j)) })
    ] }, i)) }),
    c.process && /* @__PURE__ */ jsxs("section", { "aria-labelledby": "process-title", "data-reveal": true, children: [
      /* @__PURE__ */ jsx("h2", { id: "process-title", className: "block-title", children: c.process.heading }),
      /* @__PURE__ */ jsx("ol", { className: "steps", children: c.process.steps.map((s, i) => /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("h3", { children: s.title }),
        /* @__PURE__ */ jsx("p", { children: s.text })
      ] }, i)) })
    ] }),
    c.table && /* @__PURE__ */ jsxs("section", { "aria-labelledby": "table-title", "data-reveal": true, children: [
      /* @__PURE__ */ jsx("h2", { id: "table-title", className: "block-title", children: c.table.caption }),
      /* @__PURE__ */ jsx("div", { className: "table-wrap", children: /* @__PURE__ */ jsxs("table", { className: "data-table", children: [
        /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: c.table.columns.map((col) => /* @__PURE__ */ jsx("th", { scope: "col", children: col }, col)) }) }),
        /* @__PURE__ */ jsx("tbody", { children: c.table.rows.map((r, i) => /* @__PURE__ */ jsxs("tr", { children: [
          /* @__PURE__ */ jsx("th", { scope: "row", children: r[0] }),
          r.slice(1).map((cell, i2) => /* @__PURE__ */ jsx("td", { children: cell }, i2))
        ] }, i)) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs("section", { "aria-labelledby": "faq-title", "data-reveal": true, children: [
      /* @__PURE__ */ jsxs("h2", { id: "faq-title", className: "block-title", children: [
        "Frequently asked questions about ",
        name
      ] }),
      /* @__PURE__ */ jsx(FaqList, { faqs: c.faqs })
    ] })
  ] });
}
function resolveRelated(refs) {
  return refs.flatMap((ref) => {
    if (ref.startsWith("saas:")) {
      const p = saasProducts.find((x) => x.slug === ref.slice(5));
      return p ? [{ name: p.name, href: saasHref(p.slug), meta: p.category, visual: p.visual }] : [];
    }
    if (ref.startsWith("industry:")) {
      const i = industries.find((x) => x.slug === ref.slice(9));
      return i ? [{ name: i.name, href: industryHref(i.slug), meta: "Industry", visual: i.visual }] : [];
    }
    const s = allServices.find((x) => x.slug === ref && x.hasPage);
    if (!s) return [];
    const parent = coreServices.find((c) => c.slug === s.parent);
    return [{ name: s.name, href: serviceHref(s), meta: s.kind === "core" ? "Service line" : parent?.name ?? "Service", visual: s.visual }];
  });
}
const departmentFor = {
  "technology-consultancy": "sales",
  "domain-hosting-services": "website",
  "website-development": "website",
  "ecommerce-website-development": "ecommerce",
  "performance-marketing": "digital",
  "search-engine-marketing": "sem",
  "seo-services": "sem",
  branding: "sales",
  "photography-videography": "photography",
  "social-media-marketing": "digital",
  "influencer-marketing": "influencers",
  "broadcasting-services": "saas",
  "resource-hiring": "sales",
  "api-development-integration": "developers"
};
export {
  InnerPageLayout as I,
  LandingBody as L,
  departmentFor as d,
  resolveRelated as r
};
