import { jsx } from "react/jsx-runtime";
import { allServices } from "../entry-server.js";
import { R as RevealCard } from "./RevealCard-DDW7YXzo.js";
const entryFor = (href) => allServices.find((s) => s.hasPage && href === `/services/${s.slug}/`);
function ServiceCards({ items, headingLevel = 3 }) {
  return /* @__PURE__ */ jsx("ul", { className: "card-grid", children: items.map((i) => {
    const e = entryFor(i.href);
    return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
      RevealCard,
      {
        href: i.href,
        name: i.label,
        summary: e?.summary ?? "",
        facts: e && e.tags.length ? [{ label: "Includes", values: e.tags.slice(0, 3) }] : [],
        cta: "View service",
        headingLevel
      }
    ) }, i.label);
  }) });
}
export {
  ServiceCards as S
};
