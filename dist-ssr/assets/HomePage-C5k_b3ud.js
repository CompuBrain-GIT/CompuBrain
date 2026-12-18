import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import { useState, useRef, useEffect, useCallback } from "react";
import { R as ResponsiveImage } from "./ResponsiveImage-Dv_1UW7i.js";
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
const LIST = [
  ["lotte-india", "Lotte India", "FMCG", "https://www.lotteindia.com/"],
  ["kandoi-bhogilal-mulchand", "Kandoi Bhogilal Mulchand", "Food & Beverage", "https://kandoisweets.com/"],
  ["sun-builders", "Sun Builders", "Real Estate", "https://sunbuilders.in/"],
  ["zydus-life", "Zydus Life", "Pharmaceutical", "https://zyduslife.com/"],
  ["style-audit", "Style Audit by Jaina Lalbhai", "Fashion", "https://styleauditbyjainalalbhai.com/"],
  ["kbg-club", "KBG Club", "Hospitality", "https://www.kbgclub.com/"],
  ["sharpex", "Sharpex", "Manufacturing", "https://sharpex.com/"],
  ["adani-spices", "Adani Spices", "FMCG", "https://www.adanispices.com/"],
  ["gujarat-police", "Gujarat Police", "Government", "https://gujaratcybercrime.org/"],
  ["jyoti", "Jyoti", "Engineering", "https://jyoti.co.in/"],
  ["rajoo", "Rajoo", "Engineering", "https://rajoo.com/"],
  ["mamata", "Mamata", "Engineering", "https://www.mamata.com/"],
  ["the-comedy-factory", "The Comedy Factory", "Entertainment", "https://social.thecomedyfactory.in/"],
  ["pancham-na-garba", "Pancham Na Garba", "Events", "https://pinwheelconcepts.in/paancham-na-garba.html"],
  ["arvind-limited", "Arvind Limited", "Manufacturing", "https://www.arvind.com/"],
  ["suryam", "Suryam", "Real Estate", "https://suryam.in/"],
  ["patang-hotel", "Patang Hotel", "Hospitality", "https://www.patanghotel.com/"],
  ["ama", "AMA", "Education", "https://www.amaindia.org/"],
  ["mb-phenix", "MB Phenix", "Engineering", "https://mbphenix.com/"],
  ["kd-hospital", "KD Hospital", "Healthcare", "https://kdhospital.co.in/"],
  ["zydus-hospital", "Zydus Hospital", "Healthcare", "https://zydushospitals.com/"],
  ["messe-dusseldorf", "Messe Düsseldorf", "Events", "https://plastfocus.org/"],
  ["the-golden-time", "The Golden Time", "Retail", "https://luxurytime.in/"],
  ["raw-collabrative", "Raw Collabrative", "Events", "https://www.rawcollaborative.com/"],
  ["accur8-diamonds", "Accur8 Diamonds", "Manufacturing", "https://accur8diamonds.com/"],
  ["cid-crime-railways", "CID Crime & Railways", "Government", "https://gujaratcybercrime.org/"],
  ["hof", "HOF", "Manufacturing", "https://hofindia.com/"],
  ["sheth-opticals", "Sheth Opticals", "Retail", "https://www.shethopticals.com/"],
  ["jannock-films", "Jannock Films", "Entertainment", "https://jannockfilms.com/"],
  ["gala-infra", "Gala Infra", "Real Estate", "https://galainfra.com/"],
  ["chitra", "Chitra", "Media & Advertising", "https://chitrapublicity.com/"],
  ["parth-oza", "Parth Oza", "Individual", "https://www.instagram.com/parthoza25/"],
  ["indigo-art-museum", "Indigo Art Museum", "Not For Profit", "https://www.indigoartmuseum.org/"],
  ["havmor", "Havmor", "Food & Beverage", "https://havmor.com/"],
  ["pramukh-group", "Pramukh Group", "Engineering", "https://pramukh.com/"],
  ["chiripal", "Chiripal", "Engineering", "https://cplppf.com/"],
  ["balaji-waffers", "Balaji Waffers", "FMCG", "https://www.balajiwafers.com/"],
  ["cliantha-research", "Cliantha Research", "Pharmaceutical", "https://www.cliantha.com/"],
  ["apex-hospital", "Apex Hospital", "Healthcare", "https://www.apexheart.in/"],
  ["pensol", "Pensol", "Manufacturing", "https://pensol.com/"],
  ["big-box", "Big Box", "Entertainment", "https://bigboxseries.com/"],
  ["madhubhan", "Madhubhan", "Hospitality", "https://madhubhanresortandspa.com/"],
  ["metrotel", "Metrotel", "Engineering", "https://metrotelworks.com/"],
  ["bharatiya-janata-party", "Bharatiya Janata Party", "Not For Profit", "https://bjpgujarat.org/"],
  ["ratnaafin", "Ratnaafin", "Finance", "https://www.ratnaafin.com/"]
];
const heroBrands = LIST.map(([slug, name, industry, url]) => ({
  slug,
  name,
  industry,
  url,
  image: `hero-brand-${slug}`,
  imageAlt: `${name}, ${industry}: brand artwork`
}));
const HERO_SLIDE_COUNT = 5;
const STORAGE_KEY = "cb-hero-rotation-v1";
function shuffle(arr, rand) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function selectBrands(brands, count, state, rand = Math.random) {
  const seen = new Set(state.seen);
  const last = new Set(state.last);
  const tier = (b) => !seen.has(b.slug) ? 0 : last.has(b.slug) ? 2 : 1;
  const ordered = shuffle(brands, rand).sort((a, b) => tier(a) - tier(b));
  const picked = [];
  const perIndustry = /* @__PURE__ */ new Map();
  const target = Math.min(count, brands.length);
  while (picked.length < target) {
    let best;
    let bestScore = Infinity;
    for (const b of ordered) {
      if (picked.includes(b)) continue;
      const score = (perIndustry.get(b.industry) ?? 0) * 10 + tier(b);
      if (score < bestScore) {
        best = b;
        bestScore = score;
      }
    }
    if (!best) break;
    picked.push(best);
    perIndustry.set(best.industry, (perIndustry.get(best.industry) ?? 0) + 1);
  }
  return shuffle(picked, rand);
}
function nextState(brands, state, picked) {
  const valid = new Set(brands.map((b) => b.slug));
  const seen = new Set(state.seen.filter((s) => valid.has(s)));
  picked.forEach((b) => seen.add(b.slug));
  const pickedSlugs = picked.map((b) => b.slug);
  return { seen: seen.size >= valid.size ? pickedSlugs : [...seen], last: pickedSlugs };
}
function readState() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (raw && Array.isArray(raw.seen) && Array.isArray(raw.last)) {
      return { seen: raw.seen.filter((s) => typeof s === "string"), last: raw.last.filter((s) => typeof s === "string") };
    }
  } catch {
  }
  return { seen: [], last: [] };
}
function writeState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
  }
}
let cached;
function pickHeroBrands(brands, count) {
  if (cached) return cached;
  const state = readState();
  const picked = selectBrands(brands, count, state);
  writeState(nextState(brands, state, picked));
  cached = picked;
  return picked;
}
const ROTATE_MS = 7e3;
const SWIPE_PX = 40;
const AXIS_LOCK_PX = 8;
const GAP_PX = 12;
const offsetOf = (n, i, len) => {
  const d = ((n - i) % len + len) % len;
  return d > len / 2 ? d - len : d;
};
function StoryCard({ brands, count }) {
  const [stories, setStories] = useState(null);
  const [pos, setPos] = useState({ i: 0, from: 0 });
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [mounted, setMounted] = useState(() => /* @__PURE__ */ new Set());
  const [failed, setFailed] = useState(() => /* @__PURE__ */ new Set());
  const paused = useRef({ hover: false, focus: false });
  const gesture = useRef(null);
  const suppressClick = useRef(false);
  const len = stories?.length ?? count;
  const { i, from } = pos;
  useEffect(() => setStories(pickHeroBrands(brands, count)), [brands, count]);
  const go = useCallback((n) => setPos((p) => ({ i: (n % len + len) % len, from: p.i })), [len]);
  useEffect(() => {
    if (!stories) return;
    setMounted((m) => m.has(i) && m.has((i + 1) % len) && m.has((i - 1 + len) % len) ? m : /* @__PURE__ */ new Set([...m, i, (i + 1) % len, (i - 1 + len) % len]));
  }, [stories, i, len]);
  useEffect(() => {
    if (!stories || stories.length < 2 || dragging) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      const p = paused.current;
      if (!p.hover && !p.focus && document.visibilityState === "visible") go(i + 1);
    }, ROTATE_MS);
    return () => window.clearInterval(t);
  }, [stories, i, dragging, go]);
  const endGesture = () => {
    gesture.current = null;
    setDrag(0);
    setDragging(false);
  };
  const onPointerDown = (e) => {
    suppressClick.current = false;
    if (e.pointerType === "mouse" || !stories || stories.length < 2) return;
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, axis: null };
  };
  const onPointerMove = (e) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.axis) {
      if (Math.abs(dx) < AXIS_LOCK_PX && Math.abs(dy) < AXIS_LOCK_PX) return;
      g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (g.axis === "y") return;
      setDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (g.axis === "x") setDrag(dx);
  };
  const onPointerUp = (e) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    if (g.axis === "x") {
      suppressClick.current = true;
      const dx = e.clientX - g.x;
      if (dx <= -SWIPE_PX) go(i + 1);
      else if (dx >= SWIPE_PX) go(i - 1);
    }
    endGesture();
  };
  const onPointerCancel = (e) => {
    if (gesture.current?.id === e.pointerId) endGesture();
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "hero__story",
      onPointerEnter: (e) => e.pointerType === "mouse" && (paused.current.hover = true),
      onPointerLeave: (e) => e.pointerType === "mouse" && (paused.current.hover = false),
      onFocus: (e) => paused.current.focus = e.target.matches(":focus-visible"),
      onBlur: () => paused.current.focus = false,
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            className: `story-viewport${dragging ? " is-dragging" : ""}`,
            "aria-live": "polite",
            onPointerDown,
            onPointerMove,
            onPointerUp,
            onPointerCancel,
            onClickCapture: (e) => {
              if (suppressClick.current) {
                e.preventDefault();
                e.stopPropagation();
                suppressClick.current = false;
              }
            },
            children: stories ? stories.map((s, n) => {
              const off = offsetOf(n, i, len);
              const was = offsetOf(n, from, len);
              const current = off === 0;
              const animate = !dragging && (Math.abs(off) <= 1 || Math.abs(was) <= 1);
              return /* @__PURE__ */ jsxs(
                "a",
                {
                  href: s.url,
                  target: "_blank",
                  rel: "noopener noreferrer",
                  className: "story-card",
                  draggable: false,
                  "aria-hidden": !current,
                  inert: !current,
                  style: {
                    transform: `translate3d(calc(${off * 100}% + ${off * GAP_PX + drag}px), 0, 0)`,
                    transition: animate ? void 0 : "none"
                  },
                  children: [
                    mounted.has(n) && !failed.has(s.slug) && /* @__PURE__ */ jsx(
                      ResponsiveImage,
                      {
                        image: s.image,
                        alt: s.imageAlt,
                        sizes: "(min-width: 1024px) 560px, 140vw",
                        priority: n === 0,
                        loading: "eager",
                        onError: () => setFailed((f) => new Set(f).add(s.slug))
                      }
                    ),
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
                  ]
                },
                s.slug
              );
            }) : (
              // pre-rendered placeholder: same size and colour as a card, replaced on hydration
              /* @__PURE__ */ jsx("div", { className: "story-card", "aria-hidden": "true" })
            )
          }
        ),
        /* @__PURE__ */ jsx("div", { className: "story-pager", role: "group", "aria-label": "Featured projects", children: stories ? stories.map((st, n) => /* @__PURE__ */ jsx("button", { type: "button", "aria-label": `Show ${st.name}`, "aria-current": n === i, onClick: () => go(n), children: /* @__PURE__ */ jsx("span", {}) }, st.slug)) : Array.from({ length: count }, (_, n) => /* @__PURE__ */ jsx("button", { type: "button", "aria-hidden": "true", tabIndex: -1, "aria-current": n === 0, disabled: true, children: /* @__PURE__ */ jsx("span", {}) }, n)) })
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
        /* @__PURE__ */ jsx("span", { className: "hero__line", children: "We're here to" }),
        " ",
        /* @__PURE__ */ jsxs("span", { className: "hero__line", children: [
          "make the ",
          /* @__PURE__ */ jsx("span", { className: "hero__mark", children: " internet" })
        ] }),
        " ",
        /* @__PURE__ */ jsxs("span", { className: "hero__line", children: [
          "a ",
          /* @__PURE__ */ jsx("span", { className: "hero__mark", children: "better" }),
          " place"
        ] })
      ] }),
      /* @__PURE__ */ jsx(StoryCard, { brands: heroBrands, count: HERO_SLIDE_COUNT })
    ] }) }),
    /* @__PURE__ */ jsx(JsonLd, { data: graph(organizationSchema(), websiteSchema(), webPageSchema(meta)) })
  ] });
}
export {
  HomePage as default,
  meta
};
