/**
 * Image pipeline (run with `npm run images`).
 *
 * 1. Converts every source photo in /assets-source/photos into AVIF + WebP at
 *    several responsive widths, with descriptive SEO-friendly filenames.
 * 2. Traces the official CompuBrain logo PNGs into crisp SVGs (potrace).
 * 3. Generates favicons (48, 96, 192, 512, Apple touch) and the OG share image.
 * 4. Writes src/data/images.generated.ts — the typed manifest used by <ResponsiveImage>.
 *
 * Source files are never shipped; only /public output is deployed.
 */
import sharp from 'sharp';
import potrace from 'potrace';
import fs from 'node:fs/promises';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'assets-source');
const OUT_IMG = path.join(root, 'public/images');
const OUT_BRAND = path.join(root, 'public/brand');
const trace = promisify(potrace.trace);

/**
 * Homepage hero cards: artwork supplied by the client in /HeroImage (656×784, 5 Dec 2026).
 * slug (matches src/data/hero-brands.ts) → source filename exactly as it is in the folder.
 * Several filenames differ from the brand name, so this map is explicit rather than derived.
 */
const HERO_SOURCES = {
  'lotte-india': ['Lotte india.jpg', 'fmcg'],
  'kandoi-bhogilal-mulchand': ['Kandoi Bhogilal Mulchand.jpg', 'food-beverage'],
  'sun-builders': ['Sun Builders.jpg', 'real-estate'],
  'zydus-life': ['Zydus Life.jpg', 'pharmaceutical'],
  'style-audit': ['Style Audit by Jaina Lalbhai.jpg', 'fashion'],
  'kbg-club': ['KBG Club.jpg', 'hospitality'],
  'sharpex': ['Sharpex.jpg', 'manufacturing'],
  'adani-spices': ['Adani Spices.jpg', 'fmcg'],
  'gujarat-police': ['GUJARAT POLICE.jpg', 'government'],
  'jyoti': ['Jyoti.jpg', 'engineering'],
  'rajoo': ['Rajoo.jpg', 'engineering'],
  'mamata': ['MAMATA.jpg', 'engineering'],
  'the-comedy-factory': ['The Comedy Factory.jpg', 'entertainment'],
  'pancham-na-garba': ['PACHAM NA GARBA.jpg', 'events'],
  'arvind-limited': ['Arvind Limited.jpg', 'manufacturing'],
  'suryam': ['Suryam.jpg', 'real-estate'],
  'patang-hotel': ['PATANG.jpg', 'hospitality'],
  'ama': ['AMA.jpg', 'education'],
  'mb-phenix': ['MB PHENIX.jpg', 'engineering'],
  'kd-hospital': ['KD Hospital.jpg', 'healthcare'],
  'zydus-hospital': ['Zydus Hospital.jpg', 'healthcare'],
  'messe-dusseldorf': ['Messe Düsseldorf.jpg', 'events'],
  'the-golden-time': ['The Golden Time.jpg', 'retail'],
  'raw-collabrative': ['Raw Collabrative.jpg', 'events'],
  'accur8-diamonds': ['Accur8 Diamonds.jpg', 'manufacturing'],
  'cid-crime-railways': ['CID Crime & Railways.jpg', 'government'],
  'hof': ['HOF.jpg', 'manufacturing'],
  'sheth-opticals': ['Sheth Opticals.jpg', 'retail'],
  'jannock-films': ['Jannock Films.jpg', 'entertainment'],
  'gala-infra': ['Gala Infra.jpg', 'real-estate'],
  'chitra': ['Chitra.jpg', 'media-advertising'],
  'parth-oza': ['Parth Oza.jpg', 'individual'],
  'indigo-art-museum': ['indigo art museum.jpg', 'not-for-profit'],
  'havmor': ['Havmor.jpg', 'food-beverage'],
  'pramukh-group': ['PRAMUKH Group.jpg', 'engineering'],
  'chiripal': ['Chiripal.jpg', 'engineering'],
  'balaji-waffers': ['balaji waffers.jpg', 'fmcg'],
  'cliantha-research': ['Cliantha Research.jpg', 'pharmaceutical'],
  'apex-hospital': ['Apex Hospital.jpg', 'healthcare'],
  'pensol': ['Pensol.jpg', 'manufacturing'],
  'big-box': ['BIG BOX.jpg', 'entertainment'],
  'madhubhan': ['Madhubhan.jpg', 'hospitality'],
  'metrotel': ['Metrotel.jpg', 'engineering'],
  'bharatiya-janata-party': ['Bharatiya Janata Party.jpg', 'not-for-profit'],
  'ratnaafin': ['Ratnaafin.jpg', 'finance'],
};

/**
 * Resolve a /HeroImage filename to the name actually on disk. Compared in Unicode NFC so that
 * "Messe Düsseldorf.jpg" matches whether the file system stores the "ü" composed or decomposed (macOS).
 */
function heroEntries() {
  const dir = path.join(root, 'HeroImage');
  const onDisk = new Map(readdirSync(dir).map((f) => [f.normalize('NFC'), f]));
  return Object.fromEntries(
    Object.entries(HERO_SOURCES).map(([slug, [file, industry]]) => {
      const actual = onDisk.get(file.normalize('NFC'));
      if (!actual) throw new Error(`HeroImage/${file} (hero brand "${slug}") not found`);
      return [`hero-brand-${slug}`, [`/HeroImage/${actual}`, `${slug}-${industry}-compubrain-client`, [400, 656]]];
    }),
  );
}

/** key → [source file, descriptive output basename, widths] */
const PHOTOS = {
  'work-arvind-store': ['featured-work_arvind-store.webp', 'the-arvind-store-website-design-compubrain', [400, 656]],
  'work-gujarat-cyber-crime': ['featured-work_gujarat-cyber-crime.webp', 'gujarat-cyber-crime-portal-development-compubrain', [400, 656]],
  'work-kbg-club': ['featured-work_kbg.webp', 'kbg-club-website-development-compubrain', [400, 656]],
  'work-patang-hotel': ['featured-work_patang-hotel.webp', 'patang-hotel-website-design-compubrain', [400, 656]],
  'work-zydus-lifesciences': ['featured-work_zydus-lifesciences.webp', 'zydus-lifesciences-website-development-compubrain', [400, 656]],
  // Homepage hero brands: live-site screenshots set into the featured-work laptop photo (26 Nov 2026)
  'work-lotte-india': ['featured-work_lotte-india.webp', 'lotte-india-website-compubrain', [400, 656]],
  'work-style-audit': ['featured-work_style-audit.webp', 'style-audit-jaina-lalbhai-website-compubrain', [400, 656]],
  'work-pramukh-group': ['featured-work_pramukh-group.webp', 'pramukh-group-real-estate-website-compubrain', [400, 656]],
  'work-lavari': ['featured-work_lavari.webp', 'lavari-comedy-factory-social-website-compubrain', [400, 656]],
  'work-arvind-limited': ['featured-work_arvind-limited.webp', 'arvind-limited-corporate-website-compubrain', [400, 656]],
  'work-jyoti': ['featured-work_jyoti.webp', 'jyoti-cnc-engineering-website-compubrain', [400, 656]],
  ...heroEntries(),
  'hero-arvind': ['slider_arvind-img.png', 'the-arvind-store-responsive-website-mockup', [480, 800, 1238]],
  'hero-gujarat-cyber-crime': ['slider_gujarat-cyber-crime-img.webp', 'gujarat-cyber-crime-mobile-portal-mockup', [480, 800, 1238]],
  'hero-kbg': ['slider_kbg-img.png', 'kbg-club-website-desktop-mockup', [480, 800, 1238]],
  'hero-zydus': ['slider_zydus-img.png', 'zydus-lifesciences-website-tablet-mockup', [480, 800, 1238]],
  'hero-weekend-window': ['slider_weekend-window-bg.webp', 'weekend-window-event-app-mockup', [480, 800, 1200]],
  'saas-commune': ['saas-products_compubrain-saas-products-commune.webp', 'commune-real-estate-document-locker-saas', [320, 640]],
  'saas-digidend': ['saas-products_compubrain-saas-products-digidend.webp', 'digidend-lead-management-crm-saas', [320, 640]],
  'saas-docbot': ['saas-products_compubrain-saas-products-doc-bot.webp', 'docbot-document-automation-saas', [320, 640]],
  'saas-networkking': ['saas-products_compubrain-saas-products-networkking.webp', 'networkking-bulk-whatsapp-sms-email-platform', [320, 640]],
  'saas-probroker': ['saas-products_compubrain-saas-products-pro-broker.webp', 'probroker-channel-partner-media-kit-saas', [320, 640]],
  'saas-ticket-window': ['saas-products_compubrain-saas-products-ticket-window.webp', 'ticket-window-ticketing-system-saas', [320, 640]],
  'saas-workwall': ['saas-products_compubrain-saas-products-workwall.webp', 'workwall-pre-sales-erp-saas', [320, 640]],
  'svc-drone': ['services_drone-shoot-compubrain.jpg', '360-degree-drone-photography-ahmedabad-compubrain', [400, 700]],
  'svc-hof-ecommerce': ['services_hof-ecommerce-website.jpg', 'hof-india-ecommerce-website-development-compubrain', [400, 700]],
  'svc-madhav-branding': ['services_madhav-branding.jpg', 'madhav-associate-brand-identity-design-compubrain', [400, 700]],
  'svc-mb-gbp': ['services_mb-phenix-google-business-listing.jpg', 'mb-group-google-business-profile-seo-compubrain', [400, 700]],
  'svc-navratna-mobile': ['services_navratna-mobile-first-website.jpg', 'navratna-mobile-first-website-compubrain', [400, 700]],
  'svc-parksafe-domain': ['services_parksafe-domain-buying-registration.jpg', 'parksafe-xyz-premium-domain-branding-compubrain', [400, 700]],
  'svc-patang-branding': ['services_patang-branding.jpg', 'patang-hotel-billboard-branding-campaign-compubrain', [400, 700]],
  'svc-performance-1': ['services_performance-marketing-1.jpg', 'plastindia-performance-marketing-campaign-results', [400, 700]],
  'svc-performance-2': ['services_performance-marketing-2.jpg', 'patang-hotel-performance-marketing-reach-report', [400, 700]],
  'svc-rajoo-custom': ['services_rajoo-custom-web-development.jpg', 'rajoo-engineers-custom-web-development-compubrain', [400, 700]],
  'svc-sastu-domain': ['services_sastu-domain-buying-registration.jpg', 'sastu-com-premium-domain-ecommerce-branding', [400, 700]],
  'svc-sun-page': ['services_sun-page-management-services.jpg', 'sun-builders-social-media-page-management', [400, 700]],
  'svc-sun-photography': ['services_sunbuilders-photography.jpg', 'sun-builders-interior-real-estate-photography', [400, 700]],
  'svc-tcr-instagram': ['services_tcr-instagram-marketing.jpg', 'the-chocolate-room-instagram-marketing-creatives', [400, 700]],
  'svc-zydus-gbp': ['services_zydus-hospital-google-business-listing.jpg', 'zydus-hospitals-google-business-listing-seo', [400, 700]],
  'svc-ecommerce': ['e-commerce.jpg', 'ecommerce-website-development-ahmedabad-compubrain', [480, 800, 1248]],
  'svc-web-development': ['web-development.jpg', 'website-design-development-ahmedabad-compubrain', [480, 800, 1248]],
  'svc-smm': ['smm.jpg', 'social-media-marketing-agency-ahmedabad-compubrain', [480, 800, 1248]],
  'saas-commune-dashboard': ['commune.jpg', 'commune-real-estate-document-hub-dashboard', [480, 800, 1248]],
  'video-kbg': ['video_kbg-video.webp', 'kbg-club-client-video-testimonial', [400, 812]],
  'video-kimana': ['video_kimana-towers-video.webp', 'kimana-towers-client-video-testimonial', [400, 812]],
  'video-lilamani': ['video_lilamani-group-video.webp', 'lilamani-group-live-here-microsite', [400, 812]],
  'video-patang': ['video_patang-hotel-video.webp', 'patang-hotel-client-video-testimonial', [400, 812]],
  'video-weekend-window': ['video_weekend-window-video.webp', 'weekend-window-client-video-testimonial', [400, 812]],
  'no-awards': ['we-do-not-buy-awards.png', 'compubrain-we-do-not-buy-awards-statement', [480, 800, 1400]],
  'monogram-3d': ['compubrain-monogram-3D.png', 'compubrain-orange-monogram-3d', [320, 640, 860]],
  'person-dushyant-goswami': ['dushyant-goswami.png', 'dushyant-goswami-md-suvidha-projects', [211]],
  'person-khushboo-doshi': ['khushboo-doshi.png', 'khushboo-doshi-md-rajoo-engineers', [211]],
};

async function processPhotos() {
  await fs.mkdir(OUT_IMG, { recursive: true });
  const manifest = {};
  for (const [key, [file, base, widths]] of Object.entries(PHOTOS)) {
    // a leading '/' means a path from the project root (e.g. the client-supplied /HeroImage folder)
    const input = file.startsWith('/') ? path.join(root, file) : path.join(SRC, 'photos', file);
    const meta = await sharp(input, { animated: false }).metadata();
    const ratio = meta.height / meta.width;
    const usable = widths.filter((w) => w <= meta.width);
    const variants = [];
    for (const w of usable) {
      const h = Math.round(w * ratio);
      const pipeline = () => sharp(input, { animated: false }).resize(w, h, { fit: 'cover' });
      await pipeline().webp({ quality: 74, effort: 5 }).toFile(path.join(OUT_IMG, `${base}-${w}w.webp`));
      await pipeline().avif({ quality: 52, effort: 4 }).toFile(path.join(OUT_IMG, `${base}-${w}w.avif`));
      variants.push(w);
    }
    const max = variants[variants.length - 1];
    manifest[key] = { base: `/images/${base}`, widths: variants, width: max, height: Math.round(max * ratio) };
  }
  return manifest;
}

/** Trace a mask (pixels matching `test`) into an SVG path string. */
async function tracePath(input, test, width) {
  const { data, info } = await sharp(input).flatten({ background: '#ffffff' }).resize({ width }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const mask = Buffer.alloc(info.width * info.height);
  for (let i = 0; i < info.width * info.height; i++) {
    const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
    mask[i] = test(r, g, b) ? 0 : 255; // black = foreground for potrace
  }
  const png = await sharp(mask, { raw: { width: info.width, height: info.height, channels: 1 } }).png().toBuffer();
  const svg = await trace(png, { threshold: 128, turdSize: 4, optTolerance: 0.3 });
  return { d: svg.match(/ d="([^"]+)"/)[1], w: info.width, h: info.height };
}

async function processBrand() {
  await fs.mkdir(OUT_BRAND, { recursive: true });
  const logoSrc = path.join(SRC, 'brand/compubrain-logo-black-on-white.png');
  const isDark = (r, g, b) => r < 90 && g < 90 && b < 90;
  const isOrange = (r, g, b) => r > 200 && g > 70 && g < 150 && b < 80;
  const word = await tracePath(logoSrc, isDark, 1000);
  const bar = await tracePath(logoSrc, isOrange, 1000);
  // Crop the empty top area: the artwork starts ~y=80 at 1000px width.
  const vb = `0 76 ${word.w} ${word.h - 76}`;
  const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="CompuBrain"><path fill-rule=\"evenodd\" fill="currentColor" d="${word.d}"/><path fill-rule=\"evenodd\" fill="#F26A21" d="${bar.d}"/></svg>`;
  await fs.writeFile(path.join(OUT_BRAND, 'compubrain-logo.svg'), logo);
  // Also expose the raw path data to React (inline SVG avoids an extra request and inherits colour).
  const mono = await tracePath(path.join(SRC, 'brand/compubrain-monogram-black.png'), isDark, 600);
  const monoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${mono.w} ${mono.h}"><path fill-rule=\"evenodd\" fill="currentColor" d="${mono.d}"/></svg>`;
  await fs.writeFile(path.join(OUT_BRAND, 'compubrain-monogram.svg'), monoSvg);

  // Favicons: orange monogram on near-black rounded tile.
  const iconSvg = (size, radius) => Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${mono.w} ${mono.w}">` +
      `<rect width="${mono.w}" height="${mono.w}" rx="${radius * mono.w}" fill="#111110"/>` +
      `<g transform="translate(${mono.w * 0.17} ${(mono.w - mono.h * 0.66) / 2}) scale(0.66)"><path fill-rule=\"evenodd\" fill="#F26A21" d="${mono.d}"/></g></svg>`,
  );
  const faviconSvg = iconSvg(64, 0.2).toString();
  await fs.writeFile(path.join(root, 'public/favicon.svg'), faviconSvg);
  for (const s of [48, 96, 192, 512]) {
    await sharp(iconSvg(s, 0.2)).png().toFile(path.join(root, `public/favicon-${s}x${s}.png`));
  }
  await sharp(iconSvg(180, 0)).png().toFile(path.join(root, 'public/apple-touch-icon.png'));
  await sharp(iconSvg(48, 0.2)).png().toFile(path.join(root, 'public/favicon.ico.png'));
  await fs.rename(path.join(root, 'public/favicon.ico.png'), path.join(root, 'public/favicon.ico'));

  // Open Graph share image 1200x630: white logo on black with tagline.
  const ogLogo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="760"><path fill-rule=\"evenodd\" fill="#ffffff" d="${word.d}"/><path fill-rule=\"evenodd\" fill="#F26A21" d="${bar.d}"/></svg>`;
  const logoPng = await sharp(Buffer.from(ogLogo)).png().toBuffer();
  const tagline = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><text x="80" y="540" font-family="Helvetica, Arial, sans-serif" font-size="34" fill="#cfcfcf" letter-spacing="1">Business <tspan fill="#F26A21">|</tspan> Technology <tspan fill="#F26A21">|</tspan> Innovations</text><text x="80" y="110" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#8a8a8a">Ahmedabad, Gujarat, India · Est. 2006</text></svg>`,
  );
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#0d0d0c' } })
    .composite([{ input: logoPng, left: 80, top: 190 }, { input: tagline, left: 0, top: 0 }])
    .jpeg({ quality: 84 })
    .toFile(path.join(OUT_IMG, 'compubrain-technology-consultancy-ahmedabad-og.jpg'));

  return { logoViewBox: vb, logoWordPath: word.d, logoBarPath: bar.d, monoViewBox: `0 0 ${mono.w} ${mono.h}`, monoPath: mono.d };
}

const manifest = await processPhotos();
const brand = await processBrand();
const ts = `/* AUTO-GENERATED by scripts/optimize-images.mjs — do not edit by hand. */
export interface ImageAsset { base: string; widths: number[]; width: number; height: number }
export const images = ${JSON.stringify(manifest, null, 2)} satisfies Record<string, ImageAsset>;
export type ImageKey = keyof typeof images;
export const brandPaths = ${JSON.stringify(brand)} as const;
`;
await fs.writeFile(path.join(root, 'src/data/images.generated.ts'), ts);
console.log(`Processed ${Object.keys(manifest).length} photos + brand assets.`);
