/**
 * Lab Core Web Vitals on the preview server: mobile viewport, 4× CPU slowdown and a fast-4G-like
 * network (CDP throttling). Reports LCP, CLS, TBT (long tasks over 50 ms) and transfer size.
 * Lab numbers approximate field data; confirm in PageSpeed Insights / CrUX after launch.
 * Usage: npm run preview, then node scripts/test-vitals.mjs [baseUrl]
 */
import { chromium } from 'playwright-core';
import { withBase } from './deploy-config.mjs';

const origin = process.argv[2] ?? 'http://localhost:4173';
const pages = ['/', '/services/', '/services/website-development/', '/products/', '/products/digidend/', '/industries/real-estate/', '/careers/', '/contact/'];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const rows = [];
for (const p of pages) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await page.addInitScript(() => {
    window.__v = { lcp: 0, cls: 0, tbt: 0 };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__v.lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__v.cls += e.value))).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__v.tbt += Math.max(0, e.duration - 50)))).observe({ type: 'longtask', buffered: true });
  });
  await page.goto(origin + withBase(p), { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const v = await page.evaluate(() => ({
    ...window.__v,
    fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0,
    kb: performance.getEntriesByType('resource').reduce((a, r) => a + r.transferSize, 0) / 1024 + performance.getEntriesByType('navigation')[0].transferSize / 1024,
  }));
  rows.push({ page: p, 'FCP ms': Math.round(v.fcp), 'LCP ms': Math.round(v.lcp), CLS: v.cls.toFixed(3), 'TBT ms': Math.round(v.tbt), 'KB': Math.round(v.kb) });
  await ctx.close();
}
await browser.close();
console.table(rows);
const bad = rows.filter((r) => r['LCP ms'] > 2500 || Number(r.CLS) > 0.1 || r['TBT ms'] > 200);
console.log(bad.length ? `Over budget (LCP 2.5 s / CLS 0.1 / TBT 200 ms): ${bad.map((r) => r.page).join(', ')}` : 'All pages within LCP ≤ 2.5 s, CLS ≤ 0.1, TBT ≤ 200 ms (lab).');
