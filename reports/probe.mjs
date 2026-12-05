import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 320, height: 800 } });
for (const u of ['/', '/services/search-engine-marketing/', '/careers/']) {
  await p.goto('http://localhost:4173' + u, { waitUntil: 'networkidle' });
  console.log(u, await p.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.right > innerWidth + 1 && !el.closest('.showcase')) {
        const kids = [...el.children].some((c) => c.getBoundingClientRect().right > innerWidth + 1);
        if (!kids) continue;
        out.push(`${el.tagName}.${el.className} w=${Math.round(r.width)} minw=${getComputedStyle(el).minWidth} grid=${getComputedStyle(el).gridTemplateColumns}`);
      }
    }
    return out.slice(0, 8);
  }));
}
await b.close();
