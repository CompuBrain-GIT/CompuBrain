// Quick screenshot helper: node scripts/shot.mjs <url> <name> [width] [fullPage]
import { chromium } from 'playwright-core';
const [, , url, name, width = '1440', full = '1'] = process.argv;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage({ viewport: { width: +width, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const h = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < h; y += 600) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(60); }
await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
await page.screenshot({ path: `reports/${name}-${width}.png`, fullPage: full === '1' });
console.log(JSON.stringify({ title: await page.title(), overflow, height: h, errors: errors.slice(0, 5) }));
await browser.close();
