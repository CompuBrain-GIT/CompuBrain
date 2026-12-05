import { jsxs, jsx } from "react/jsx-runtime";
function PageHeading({ title, count, lede, large, children }) {
  return /* @__PURE__ */ jsxs("div", { className: `page-heading container${large ? " page-heading--large" : ""}`, children: [
    /* @__PURE__ */ jsxs("div", { className: "page-heading__row", children: [
      /* @__PURE__ */ jsxs("h1", { className: "page-heading__title", children: [
        title,
        count !== void 0 && /* @__PURE__ */ jsxs("span", { className: "count", children: [
          "(",
          count,
          ")"
        ] })
      ] }),
      lede && /* @__PURE__ */ jsx("p", { className: "page-heading__lede", children: lede })
    ] }),
    children
  ] });
}
export {
  PageHeading as P
};
