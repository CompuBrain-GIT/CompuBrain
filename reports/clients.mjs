import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
await p.goto('http://localhost:4173/clients/', { waitUntil: 'networkidle' });
await p.screenshot({ path: 'reports/clients-top.png' });
const c = p.locator('.rcard').nth(3); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(1000); await c.hover(); await p.waitForTimeout(600);
const box = await c.boundingBox();
await p.screenshot({ path: 'reports/clients-hover.png', clip: { x: 0, y: Math.max(0, box.y - 120), width: 1440, height: 760 } });
await b.close();
