import { jsx, jsxs } from "react/jsx-runtime";
function FaqList({ faqs, headingLevel = 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return /* @__PURE__ */ jsx("div", { className: "faq", children: faqs.map((f, i) => /* @__PURE__ */ jsxs("details", { open: i === 0, children: [
    /* @__PURE__ */ jsx("summary", { children: /* @__PURE__ */ jsx(H, { children: f.q }) }),
    /* @__PURE__ */ jsx("p", { className: "faq__answer", children: f.a })
  ] }, i)) });
}
export {
  FaqList as F
};
