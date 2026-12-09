/**
 * Favicons from the CompuBrain "S" mark (assets-source/brand/compubrain-favicon-mark.png,
 * supplied 9 Dec 2026). Run on its own with `node scripts/favicons.mjs`; also called by
 * scripts/optimize-images.mjs.
 *
 * - Browser-tab icons (favicon.svg, favicon.ico, 48, 96): the mark alone on a transparent
 *   square, filling it edge to edge (small inset) so it reads at 16–32px. The SVG turns the
 *   mark white in dark browser themes so it never disappears on a dark tab strip.
 * - App icons (192, 512, apple-touch-icon): the mark centred on a white tile inside the
 *   maskable safe zone, because home screens need an opaque square.
 */
import sharp from 'sharp';
import potrace from 'potrace';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'assets-source/brand/compubrain-favicon-mark.png');
const PUB = path.join(root, 'public');
const trace = promisify(potrace.trace);

async function traceMark() {
  // Trim transparent margins first, so the mark is sized by its real bounds.
  const trimmed = await sharp(SRC).trim().toBuffer();
  const { data, info } = await sharp(trimmed).flatten({ background: '#ffffff' }).resize({ width: 1200 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const mask = Buffer.alloc(info.width * info.height);
  for (let i = 0; i < mask.length; i++) mask[i] = data[i * 3] < 128 && data[i * 3 + 1] < 128 && data[i * 3 + 2] < 128 ? 0 : 255;
  const png = await sharp(mask, { raw: { width: info.width, height: info.height, channels: 1 } }).png().toBuffer();
  const svg = await trace(png, { threshold: 128, turdSize: 8, optTolerance: 0.2 });
  return { d: svg.match(/ d="([^"]+)"/)[1], w: info.width, h: info.height };
}

/** Square SVG: the mark centred, occupying `fill` of the side; optional tile background. */
function iconSvg(mark, { size, fill, bg, radius = 0, darkAware = false }) {
  const side = Math.max(mark.w, mark.h) / fill;
  const tx = (side - mark.w) / 2;
  const ty = (side - mark.h) / 2;
  const style = darkAware
    ? '<style>path{fill:#111110}@media (prefers-color-scheme: dark){path{fill:#ffffff}}</style>'
    : '';
  const tile = bg ? `<rect width="${side}" height="${side}" rx="${radius * side}" fill="${bg}"/>` : '';
  const fillAttr = darkAware ? '' : ' fill="#111110"';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${side.toFixed(1)} ${side.toFixed(1)}">${style}${tile}` +
    `<path fill-rule="evenodd"${fillAttr} transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)})" d="${mark.d}"/></svg>`;
}

export async function buildFavicons() {
  const mark = await traceMark();
  await fs.writeFile(path.join(PUB, 'favicon.svg'), iconSvg(mark, { size: 64, fill: 0.94, darkAware: true }));
  const tab = (s) => sharp(Buffer.from(iconSvg(mark, { size: s, fill: 0.94 }))).png();
  const app = (s) => sharp(Buffer.from(iconSvg(mark, { size: s, fill: 0.62, bg: '#ffffff' }))).flatten({ background: '#ffffff' }).png();
  await tab(48).toFile(path.join(PUB, 'favicon-48x48.png'));
  await tab(96).toFile(path.join(PUB, 'favicon-96x96.png'));
  await app(192).toFile(path.join(PUB, 'favicon-192x192.png'));
  await app(512).toFile(path.join(PUB, 'favicon-512x512.png'));
  await app(180).toFile(path.join(PUB, 'apple-touch-icon.png'));
  // favicon.ico: a PNG-in-ICO container (32px + 48px, both transparent).
  const pngs = await Promise.all([32, 48].map((s) => tab(s).toBuffer()));
  await fs.writeFile(path.join(PUB, 'favicon.ico'), toIco(pngs, [32, 48]));
}

function toIco(pngs, sizes) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
  const dir = Buffer.alloc(16 * pngs.length);
  let offset = 6 + dir.length;
  pngs.forEach((png, i) => {
    const o = i * 16;
    dir.writeUInt8(sizes[i] % 256, o); dir.writeUInt8(sizes[i] % 256, o + 1);
    dir.writeUInt16LE(1, o + 4); dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(png.length, o + 8); dir.writeUInt32LE(offset, o + 12);
    offset += png.length;
  });
  return Buffer.concat([header, dir, ...pngs]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await buildFavicons();
  console.log('favicons written to /public');
}
