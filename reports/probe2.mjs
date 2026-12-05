import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
await p.goto('http://localhost:4173/saas/', { waitUntil: 'networkidle' });
console.log(await p.evaluate(() => { const i = document.querySelector('.rcard__media img'); const r = i.getBoundingClientRect(); return [i.currentSrc, getComputedStyle(i).objectPosition, getComputedStyle(i).objectFit, r.width, r.height, i.naturalWidth, i.naturalHeight]; }));
await b.close();
