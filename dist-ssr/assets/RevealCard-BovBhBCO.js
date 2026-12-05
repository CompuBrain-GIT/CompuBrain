import { jsxs, jsx } from "react/jsx-runtime";
import { Link } from "react-router";
import { R as ResponsiveImage } from "./ResponsiveImage-CDCN3eVX.js";
import { c as cardAccent } from "./card-accents-DCRPdWPv.js";
import { A as ArrowRight } from "../entry-server.js";
function RevealCard({ name, summary, facts = [], href, cta, media, footer, id, headingLevel = 3, brand }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const logo = brand?.logo;
  const isMark = logo ? logo.width / logo.height < 3 : false;
  const style = brand ? brand.style : { "--card-accent": cardAccent(href ?? id ?? name) };
  const cls = `rcard${media ? " rcard--media" : ""}${brand ? " rcard--product" : ""}${brand?.style ? " is-themed" : ""}${logo ? " has-logo" : ""}${isMark ? " has-mark" : ""}`;
  const body = /* @__PURE__ */ jsxs("div", { className: "rcard__panel", children: [
    media && /* @__PURE__ */ jsx("div", { className: "rcard__media-wrap", children: /* @__PURE__ */ jsxs("figure", { className: `rcard__media tone-${media.visual.tone}${media.fit === "contain" ? " rcard__media--contain" : ""}`, children: [
      media.visual.image ? /* @__PURE__ */ jsx(ResponsiveImage, { image: media.visual.image, alt: media.alt, sizes: media.sizes }) : /* @__PURE__ */ jsx("span", { className: "rcard__initial", "aria-hidden": "true", children: name.charAt(0) }),
      media.caption && /* @__PURE__ */ jsx("figcaption", { className: "visually-hidden", children: media.caption })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "rcard__head", children: [
      logo && /* @__PURE__ */ jsxs("span", { className: "rcard__logo", children: [
        /* @__PURE__ */ jsx("img", { className: "logo-light", src: logo.src, width: logo.width, height: logo.height, alt: "", loading: "lazy", decoding: "async" }),
        logo.darkSrc && /* @__PURE__ */ jsx("img", { className: "logo-dark", src: logo.darkSrc, width: logo.width, height: logo.height, alt: "", loading: "lazy", decoding: "async" })
      ] }),
      /* @__PURE__ */ jsx(H, { className: "rcard__name", children: name })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "rcard__more", children: /* @__PURE__ */ jsxs("div", { className: "rcard__inner", children: [
      /* @__PURE__ */ jsx("p", { className: "rcard__summary", children: summary }),
      facts.length > 0 && /* @__PURE__ */ jsx("dl", { className: "rcard__facts", children: facts.map((f) => /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("dt", { children: f.label }),
        f.values.map((v, j) => /* @__PURE__ */ jsx("dd", { children: v }, j))
      ] }, f.label)) }),
      footer,
      cta && /* @__PURE__ */ jsxs("span", { className: "rcard__cta", children: [
        cta,
        /* @__PURE__ */ jsx(ArrowRight, { size: 16, strokeWidth: 1.5, "aria-hidden": "true" })
      ] })
    ] }) })
  ] });
  return href ? /* @__PURE__ */ jsx(Link, { to: href, className: cls, id, style, children: body }) : /* @__PURE__ */ jsx("article", { className: cls, id, style, children: body });
}
export {
  RevealCard as R
};
