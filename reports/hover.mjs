import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
for (const [u, n] of [['/services/', 'services'], ['/saas/', 'saas'], ['/industries/', 'industries'], ['/work/', 'work'], ['/', 'home']]) {
  await p.goto('http://localhost:4173' + u, { waitUntil: 'networkidle' });
  const cards = p.locator('.rcard');
  const i = Math.min(1, (await cards.count()) - 1);
  const c = cards.nth(i);
  await c.scrollIntoViewIfNeeded();
  await p.evaluate(() => window.scrollBy(0, 250));
  await c.hover();
  await p.waitForTimeout(600);
  const box = await c.boundingBox();
  await p.screenshot({ path: `reports/hover-${n}.png`, clip: { x: 0, y: Math.max(0, box.y - 60), width: 1440, height: 760 } });
}
await b.close();
