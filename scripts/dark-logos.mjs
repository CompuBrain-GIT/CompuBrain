/**
 * Builds the dark-mode product logos from the supplied artwork (public/brand/products/*.svg →
 * public/brand/products/dark/*.svg). The originals are never edited.
 *
 * In the supplied SVGs the lettering uses class "cls-1" and the monogram glyph (e.g. the Λ in CARE,
 * the W in WORKWALL) is the unclassed shape. Dark versions only recolour by role — no geometry changes:
 *   lettering → #DDDDDD, monogram → #FFFFFF  (a logo with no lettering class, like 3.0, is all monogram)
 * Re-run after replacing any logo:  node scripts/dark-logos.mjs
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEXT = '#DDDDDD';
const MONOGRAM = '#FFFFFF';
const src = fileURLToPath(new URL('../public/brand/products/', import.meta.url));
const out = join(src, 'dark');
mkdirSync(out, { recursive: true });

for (const file of readdirSync(src).filter((f) => f.endsWith('.svg'))) {
  let svg = readFileSync(join(src, file), 'utf8');
  const style = `.cls-1 { fill: ${TEXT}; } path:not(.cls-1), polygon:not(.cls-1), rect:not(.cls-1), circle:not(.cls-1), polyline:not(.cls-1) { fill: ${MONOGRAM}; }`;
  if (/<style>[\s\S]*?<\/style>/.test(svg)) {
    svg = svg.replace(/<style>[\s\S]*?<\/style>/, `<style>${style}</style>`);
  } else {
    svg = svg.replace(/(<svg[^>]*>)/, `$1<defs><style>${style}</style></defs>`);
  }
  writeFileSync(join(out, file), svg);
  console.log('dark/' + file);
}
