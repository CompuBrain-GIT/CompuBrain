import { b as withBase } from "../entry-server.js";
const logo = (slug, width, height) => ({
  src: withBase(`/brand/products/${slug}.svg`),
  darkSrc: withBase(`/brand/products/dark/${slug}.svg`),
  width,
  height
});
const productBrands = {
  workwall: { color: "#000000", logo: logo("workwall", 576.07, 67.45) },
  commune: { color: "#FF652B", logo: logo("commune", 548.37, 68.12) },
  care: { color: null, logo: logo("care", 248.99, 69.52) },
  // colour to be shared
  footfall: { color: "#BEFA49", logo: logo("footfall", 514.97, 68.4) },
  digidend: { color: "#FF652B", logo: logo("digidend", 501.4, 67.31) },
  "social-media-3-0": { color: "#000000", logo: logo("social-media-3-0", 1692.83, 1323.67) },
  cortal: { color: "#FF2C1F", logo: logo("cortal", 393.67, 69.52) },
  probroker: { color: "#AAF55F", logo: logo("probroker", 606.88, 64.51) },
  docbot: { color: "#FFC638", logo: logo("docbot", 439.49, 66.7) },
  networkking: { color: "#00D36E", logo: logo("networkking", 789.5, 69.32) },
  "ticket-window": { color: "#282828", logo: logo("ticket-window", 882.23, 71.31) }
};
const productBrand = (slug) => productBrands[slug] ?? { color: null, logo: null };
const rgb = (hex) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
};
const luminance = (hex) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
function productTheme(slug) {
  const color = productBrand(slug).color;
  if (!color) return void 0;
  const ink = contrast(color, "#000000") >= contrast(color, "#ffffff") ? "#000000" : "#ffffff";
  return {
    "--product": color,
    "--product-ink": ink,
    "--product-text": contrast(color, "#ffffff") >= 4.5 ? color : "#111110",
    "--product-on-dark": contrast(color, "#0d0d0c") >= 3 ? color : "#e9e9e6",
    "--product-text-dark": contrast(color, "#161615") >= 4.5 ? color : "#f3f3f1"
  };
}
export {
  productTheme as a,
  productBrand as p
};
