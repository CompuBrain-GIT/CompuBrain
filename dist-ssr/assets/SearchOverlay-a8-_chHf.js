import { jsx, jsxs } from "react/jsx-runtime";
import { useState, useRef, useMemo, useEffect } from "react";
import { Link } from "react-router";
import { s as searchSite, X } from "./search-BCSTqHIA.js";
import { A as ArrowRight } from "../entry-server.js";
import "react-dom/server";
function SearchOverlay({ onClose }) {
  const [q, setQ] = useState("");
  const inputRef = useRef(null);
  const dialogRef = useRef(null);
  const results = useMemo(() => searchSite(q), [q]);
  useEffect(() => {
    const d = dialogRef.current;
    d?.showModal();
    inputRef.current?.focus();
    const onCancel = (e) => {
      e.preventDefault();
      onClose();
    };
    d?.addEventListener("cancel", onCancel);
    return () => d?.removeEventListener("cancel", onCancel);
  }, [onClose]);
  return /* @__PURE__ */ jsx("dialog", { ref: dialogRef, className: "search-dialog", "aria-label": "Site search", children: /* @__PURE__ */ jsxs("div", { className: "search-dialog__inner container", children: [
    /* @__PURE__ */ jsxs("div", { className: "search-dialog__bar", children: [
      /* @__PURE__ */ jsx("label", { htmlFor: "site-search", className: "visually-hidden", children: "Search CompuBrain" }),
      /* @__PURE__ */ jsx(
        "input",
        {
          ref: inputRef,
          id: "site-search",
          type: "search",
          placeholder: "Search services, products, industries…",
          value: q,
          onChange: (e) => setQ(e.target.value),
          autoComplete: "off"
        }
      ),
      /* @__PURE__ */ jsx("button", { type: "button", className: "icon-btn", onClick: onClose, "aria-label": "Close search", children: /* @__PURE__ */ jsx(X, { size: 22, strokeWidth: 1.5, "aria-hidden": "true" }) })
    ] }),
    /* @__PURE__ */ jsx("p", { className: "search-dialog__count mono-label", "aria-live": "polite", children: q ? `${results.length} result${results.length === 1 ? "" : "s"}` : "Popular: SEO, Shopify, WhatsApp, AWS, real estate" }),
    /* @__PURE__ */ jsx("ul", { className: "search-dialog__results", children: results.map((r) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, { to: r.href, onClick: onClose, children: [
      /* @__PURE__ */ jsx("span", { className: "mono-label", children: r.type }),
      /* @__PURE__ */ jsx("span", { className: "search-dialog__title", children: r.title }),
      /* @__PURE__ */ jsx("span", { className: "search-dialog__summary", children: r.summary }),
      /* @__PURE__ */ jsx(ArrowRight, { size: 18, strokeWidth: 1.4, "aria-hidden": "true" })
    ] }) }, r.href + r.title)) })
  ] }) });
}
export {
  SearchOverlay as default
};
