import { jsx } from "react/jsx-runtime";
function JsonLd({ data }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return /* @__PURE__ */ jsx("script", { type: "application/ld+json", dangerouslySetInnerHTML: { __html: json } });
}
export {
  JsonLd as J
};
