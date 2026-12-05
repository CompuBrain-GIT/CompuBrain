import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import { useState, useRef, useEffect } from "react";
import { R as ResponsiveImage } from "./ResponsiveImage-CDCN3eVX.js";
import { c as createLucideIcon, g as graph, w as webPageSchema, a as websiteSchema, o as organizationSchema } from "../entry-server.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import "react-dom/server";
import "react-router";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M7 7h10v10", key: "1tivn9" }],
  ["path", { d: "M7 17 17 7", key: "1vkiza" }]
];
const ArrowUpRight = createLucideIcon("arrow-up-right", __iconNode);
const heroBrands = [
  { slug: "lotte-india", name: "Lotte India", industry: "FMCG", url: "https://havmor.com/", image: "hero-brand-lotte-india", imageAlt: "Lotte Choco Pie pack on a red stage with the Lotte logo" },
  { slug: "style-audit", name: "Style Audit by Jaina Lalbhai", industry: "Fashion & Retail", url: "https://styleauditbyjainalalbhai.com/", image: "hero-brand-style-audit", imageAlt: "Style Audit by Jaina Lalbhai store interior with two women in saris" },
  { slug: "zydus-life", name: "Zydus Life", industry: "Pharmaceutical", url: "https://zyduslife.com/", image: "hero-brand-zydus-life", imageAlt: "Zydus building with its logo under a blue sky" },
  { slug: "pramukh-group", name: "Pramukh Group", industry: "Real Estate", url: "https://pramukh.com/", image: "hero-brand-pramukh-group", imageAlt: "Pramukh residential tower at dusk with the Pramukh logo" },
  { slug: "the-comedy-factory", name: "The Comedy Factory", industry: "Entertainment", url: "https://social.thecomedyfactory.in/", image: "hero-brand-comedy-factory", imageAlt: "The Comedy Factory comedians posing on a yellow background" },
  { slug: "arvind-limited", name: "Arvind Limited", industry: "Corporate", url: "https://www.arvind.com/", image: "hero-brand-arvind-limited", imageAlt: "Arvind logo above folds of indigo denim fabric" },
  { slug: "kbg-club", name: "KBG Club", industry: "Hospitality", url: "https://kbgclub.com/", image: "hero-brand-kbg-club", imageAlt: "KBG Club clubhouse and golf course at sunset" },
  { slug: "patang-hotel", name: "Patang Hotel", industry: "F&B", url: "https://www.patanghotel.com/", image: "hero-brand-patang-hotel", imageAlt: "Patang Hotel revolving tower in Ahmedabad at dusk" },
  { slug: "gujarat-police", name: "Gujarat Police", industry: "Government", url: "https://gujaratcybercrime.org/", image: "hero-brand-gujarat-police", imageAlt: "Gujarat Police emblem" },
  { slug: "jyoti", name: "Jyoti", industry: "Engineering", url: "https://jyoti.co.in/", image: "hero-brand-jyoti", imageAlt: "Jyoti CNC Automation building with the Jyoti logo" }
];
function StoryCard({ stories }) {
  const [i, setI] = useState(0);
  const paused = useRef(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      if (!paused.current && document.visibilityState === "visible") setI((n) => (n + 1) % stories.length);
    }, 7e3);
    return () => window.clearInterval(t);
  }, [stories.length]);
  const s = stories[i];
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "hero__story",
      onMouseEnter: () => paused.current = true,
      onMouseLeave: () => paused.current = false,
      onFocus: () => paused.current = true,
      onBlur: () => paused.current = false,
      children: [
        /* @__PURE__ */ jsxs("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", className: "story-card", "aria-live": "polite", children: [
          /* @__PURE__ */ jsx(ResponsiveImage, { image: s.image, alt: s.imageAlt, sizes: "(min-width: 1024px) 560px, 140vw", priority: i === 0 }, s.slug),
          /* @__PURE__ */ jsx("span", { className: "story-card__client", children: /* @__PURE__ */ jsx("span", { className: "mono-label", children: s.industry }) }),
          /* @__PURE__ */ jsxs("span", { className: "story-card__foot", children: [
            /* @__PURE__ */ jsxs("span", { className: "story-card__text", children: [
              s.name,
              /* @__PURE__ */ jsxs("span", { className: "visually-hidden", children: [
                " — ",
                s.industry,
                ", opens ",
                new URL(s.url).hostname.replace(/^www\./, ""),
                " in a new tab"
              ] })
            ] }),
            /* @__PURE__ */ jsx("span", { className: "story-card__arrow", "aria-hidden": "true", children: /* @__PURE__ */ jsx(ArrowUpRight, { size: 22, strokeWidth: 1.4 }) })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "story-pager", role: "group", "aria-label": "Featured projects", children: stories.map((st, n) => /* @__PURE__ */ jsx("button", { type: "button", "aria-label": `Show ${st.name}`, "aria-current": n === i, onClick: () => setI(n), children: /* @__PURE__ */ jsx("span", {}) }, st.slug)) })
      ]
    }
  );
}
const meta = {
  title: "CompuBrain: Digital Agency & Tech Consultancy in Ahmedabad",
  description: "CompuBrain is an Ahmedabad technology consultancy and digital agency since 2006: websites, hosting, SEO, ads, branding and products for 5,300+ clients.",
  path: "/"
};
function HomePage() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("section", { className: "hero container", "aria-labelledby": "hero-title", children: /* @__PURE__ */ jsxs("div", { className: "hero__grid", children: [
      /* @__PURE__ */ jsxs("h1", { id: "hero-title", className: "hero__title", children: [
        /* @__PURE__ */ jsx("span", { className: "hero__line", children: "Here to make" }),
        " ",
        /* @__PURE__ */ jsxs("span", { className: "hero__line", children: [
          "the ",
          /* @__PURE__ */ jsx("span", { className: "hero__mark", children: "internet" })
        ] }),
        " ",
        /* @__PURE__ */ jsxs("span", { className: "hero__line", children: [
          "a ",
          /* @__PURE__ */ jsx("span", { className: "hero__mark", children: "better" }),
          " place"
        ] })
      ] }),
      /* @__PURE__ */ jsx(StoryCard, { stories: heroBrands })
    ] }) }),
    /* @__PURE__ */ jsx(JsonLd, { data: graph(organizationSchema(), websiteSchema(), webPageSchema(meta)) })
  ] });
}
export {
  HomePage as default,
  meta
};
