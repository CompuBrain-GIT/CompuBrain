/**
 * Loads every pre-rendered page at each required viewport in Chrome (via the preview server, so the
 * production CSP applies) and checks: no horizontal overflow, no console errors / CSP violations /
 * hydration mismatches, and a visible <h1>. Screenshots of key pages go to reports/responsive/.
 * Usage: npm run preview (in another terminal), then npm run test:responsive [baseUrl]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { withBase, deploy } from './deploy-config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origin = process.argv[2] ?? 'http://localhost:4173';
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const shots = new Set(['/', '/services/', '/services/website-development/', '/products/digidend/', '/careers/', '/contact/']);
const executablePath = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sitePrefix = deploy.siteUrl.replace(/\/$/, '') + (deploy.includeBasePathInCanonical ? deploy.basePath.replace(/\/$/, '') : '');
const sitemap = fs.readFileSync(path.join(root, 'dist/sitemap-pages.xml'), 'utf8');
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(sitePrefix, '') || '/');
fs.mkdirSync(path.join(root, 'reports/responsive'), { recursive: true });

const browser = await chromium.launch({ executablePath });
const problems = [];
let loads = 0;
for (const width of widths) {
  const context = await browser.newContext({ viewport: { width, height: width < 768 ? 800 : 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  let errs = [];
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  page.on('pageerror', (e) => errs.push(e.message));
  for (const p of paths) {
    errs = [];
    await page.goto(origin + withBase(p), { waitUntil: 'networkidle' });
    await page.waitForTimeout(150);
    const r = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      h1: !!document.querySelector('h1')?.getBoundingClientRect().height,
      wide: [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1 && getComputedStyle(el).position !== 'fixed' && !el.closest('[data-scroll-x], .showcase, .is-scroll-x, .table-wrap'))
        .slice(0, 3)
        .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`),
    }));
    loads++;
    if (r.overflow > 0) problems.push(`${width}px ${p}: horizontal overflow ${r.overflow}px (${r.wide.join(', ')})`);
    if (!r.h1) problems.push(`${width}px ${p}: h1 not visible`);
    for (const e of errs) problems.push(`${width}px ${p}: console error: ${e.slice(0, 200)}`);
    if (shots.has(p)) await page.screenshot({ path: path.join(root, `reports/responsive/${p.replace(/\//g, '_') || 'home'}-${width}.png`) });
  }
  await context.close();
  console.log(`${width}px: ${paths.length} pages checked`);
}
await browser.close();
console.log(`\n${loads} page loads across ${widths.length} viewports.`);
if (problems.length) {
  console.log(`Problems (${problems.length}):\n  ` + problems.join('\n  '));
  process.exit(1);
}
console.log('No overflow, console errors or missing headings.');
