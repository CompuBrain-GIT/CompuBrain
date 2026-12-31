import { jsxs, jsx } from "react/jsx-runtime";
import { i as images, b as withBase } from "../entry-server.js";
function ResponsiveImage({ image, alt, sizes, priority = false, className, title, loading, onError }) {
  const asset = images[image];
  const base = withBase(asset.base);
  const set = (ext) => asset.widths.map((w) => `${base}-${w}w.${ext} ${w}w`).join(", ");
  return /* @__PURE__ */ jsxs("picture", { className, children: [
    /* @__PURE__ */ jsx("source", { type: "image/avif", srcSet: set("avif"), sizes }),
    /* @__PURE__ */ jsx("source", { type: "image/webp", srcSet: set("webp"), sizes }),
    /* @__PURE__ */ jsx(
      "img",
      {
        src: `${base}-${asset.width}w.webp`,
        alt,
        title,
        width: asset.width,
        height: asset.height,
        loading: loading ?? (priority ? "eager" : "lazy"),
        decoding: priority ? "sync" : "async",
        fetchPriority: priority ? "high" : "auto",
        onError
      }
    )
  ] });
}
const imageUrl = (image) => {
  const a = images[image];
  return `${withBase(a.base)}-${a.width}w.webp`;
};
export {
  ResponsiveImage as R,
  imageUrl as i
};
