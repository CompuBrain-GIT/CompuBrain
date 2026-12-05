import { c as createLucideIcon, allServices, serviceHref, saasProducts, saasHref, industries, industryHref, coreServices } from "../entry-server.js";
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
const coreName = (slug) => coreServices.find((c) => c.slug === slug)?.name ?? "";
const index = [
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
function searchSite(query) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return index.filter((r) => terms.every((t) => r.haystack.includes(t))).map((r) => ({ r, score: terms.reduce((s, t) => s + (r.title.toLowerCase().includes(t) ? 3 : 1), 0) })).sort((a, b) => b.score - a.score).slice(0, 24).map(({ r }) => r);
}
const matches = (haystack, query) => query.toLowerCase().trim().split(/\s+/).filter(Boolean).every((t) => haystack.toLowerCase().includes(t));
export {
  X,
  matches as m,
  searchSite as s
};
