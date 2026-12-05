import { jsxs, jsx } from "react/jsx-runtime";
import { Link } from "react-router";
import { coreServices, serviceHref } from "../entry-server.js";
import "react";
import "react-dom/server";
const meta = {
  title: "Page not found | CompuBrain",
  description: "The page you were looking for does not exist or has moved. Find CompuBrain services, products and contact details here.",
  path: "/404/",
  noindex: true
};
function NotFoundPage() {
  return /* @__PURE__ */ jsxs("div", { className: "container not-found", children: [
    /* @__PURE__ */ jsx("p", { className: "mono-label", style: { color: "var(--label)" }, children: "Error 404" }),
    /* @__PURE__ */ jsx("h1", { className: "page-heading__title", style: { fontSize: "var(--fs-display)", fontWeight: 300, lineHeight: 1.12 }, children: "This page doesn’t exist." }),
    /* @__PURE__ */ jsx("p", { className: "lead-text", style: { color: "var(--text-muted)", maxWidth: "38rem" }, children: "It may have moved when we rebuilt compubrain.com. Use the search button at the bottom right, or start from one of these pages." }),
    /* @__PURE__ */ jsxs("div", { className: "btn-row", children: [
      /* @__PURE__ */ jsx(Link, { className: "btn btn--accent", to: "/", children: "Go to the homepage" }),
      /* @__PURE__ */ jsx(Link, { className: "btn btn--ghost", to: "/services/", children: "Browse services" }),
      /* @__PURE__ */ jsx(Link, { className: "btn btn--ghost", to: "/products/", children: "See our products" }),
      /* @__PURE__ */ jsx(Link, { className: "btn btn--ghost", to: "/contact/", children: "Contact CompuBrain" })
    ] }),
    /* @__PURE__ */ jsx("nav", { "aria-label": "Popular services", children: /* @__PURE__ */ jsx("ul", { className: "tag-list", style: { marginTop: 16 }, children: coreServices.map((s) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: serviceHref(s), children: s.name }) }, s.slug)) }) })
  ] });
}
export {
  NotFoundPage as default,
  meta
};
