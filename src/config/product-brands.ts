/**
 * Product brand system — the ONE place to set each product's brand colour and logo.
 *
 * `color` is a controlled accent: card hover bars and borders, the product page's identity panel,
 * key highlights, primary CTA and interactive states. It is never used as a full-page background.
 * Set `color: null` until a colour is confirmed; the page then falls back to the CompuBrain accent.
 * Readable text colours on top of the accent, and a visible variant for dark mode, are derived
 * automatically (see `productTheme` below), so any hex value can be dropped in.
 *
 * Logos are the supplied artwork, copied unmodified to public/brand/products/<slug>.svg.
 * `width`/`height` are the SVG viewBox, used only to reserve space (no stretching or cropping).
 * `darkSrc` is the dark-mode version (lettering #DDDDDD, monogram white), generated from the
 * original by scripts/dark-logos.mjs into public/brand/products/dark/.
 */
import { withBase } from '@/lib/base-path';

export interface ProductLogo {
  src: string;
  darkSrc: string;
  width: number;
  height: number;
}

export interface ProductBrand {
  /** brand colour as #rrggbb, or null while it is still to be confirmed */
  color: string | null;
  logo: ProductLogo | null;
}

const logo = (slug: string, width: number, height: number): ProductLogo => ({
  src: withBase(`/brand/products/${slug}.svg`),
  darkSrc: withBase(`/brand/products/dark/${slug}.svg`),
  width,
  height,
});

export const productBrands: Record<string, ProductBrand> = {
  workwall: { color: '#000000', logo: logo('workwall', 576.07, 67.45) },
  commune: { color: '#FF652B', logo: logo('commune', 548.37, 68.12) },
  care: { color: null, logo: logo('care', 248.99, 69.52) }, // colour to be shared
  footfall: { color: '#BEFA49', logo: logo('footfall', 514.97, 68.4) },
  digidend: { color: '#FF652B', logo: logo('digidend', 501.4, 67.31) },
  'social-media-3-0': { color: '#000000', logo: logo('social-media-3-0', 1692.83, 1323.67) },
  cortal: { color: '#FF2C1F', logo: logo('cortal', 393.67, 69.52) },
  probroker: { color: '#AAF55F', logo: logo('probroker', 606.88, 64.51) },
  docbot: { color: '#FFC638', logo: logo('docbot', 439.49, 66.7) },
  networkking: { color: '#00D36E', logo: logo('networkking', 789.5, 69.32) },
  'ticket-window': { color: '#282828', logo: logo('ticket-window', 882.23, 71.31) },
};

export const productBrand = (slug: string): ProductBrand => productBrands[slug] ?? { color: null, logo: null };

/* ---------- derived theme ---------- */

const rgb = (hex: string) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

/**
 * CSS custom properties for a product, applied as an inline style on the product's card or page:
 * --product          the brand colour (bars, borders, fills)
 * --product-ink      black or white, whichever reads better on the brand colour
 * --product-text     the brand colour when it is readable as text on white, else near-black
 * --product-on-dark  the brand colour, or a light neutral when the brand colour would vanish on black
 * --product-text-dark the brand colour when readable on the dark theme background, else near-white
 * Without a confirmed colour nothing is set and the CompuBrain accent applies.
 */
export function productTheme(slug: string): Record<string, string> | undefined {
  const color = productBrand(slug).color;
  if (!color) return undefined;
  const ink = contrast(color, '#000000') >= contrast(color, '#ffffff') ? '#000000' : '#ffffff';
  return {
    '--product': color,
    '--product-ink': ink,
    '--product-text': contrast(color, '#ffffff') >= 4.5 ? color : '#111110',
    '--product-on-dark': contrast(color, '#0d0d0c') >= 3 ? color : '#e9e9e6',
    '--product-text-dark': contrast(color, '#161615') >= 4.5 ? color : '#f3f3f1',
  };
}
