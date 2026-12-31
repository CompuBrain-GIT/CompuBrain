/**
 * Static pre-rendering (SSG): renders every URL in `prerenderPaths` to dist/<path>/index.html,
 * so crawlers and AI bots receive complete HTML (content, head tags, JSON-LD) without running JS.
 * Also writes dist/404.html for the host to serve with a real HTTP 404 status.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { withBase } from './deploy-config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const { render, prerenderPaths } = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href);

let template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');

// Preload the body font (Poppins 300) so text renders without a late font swap (LCP/CLS).
const assets = await fs.readdir(path.join(dist, 'assets'));
const bodyFont = assets.find((f) => /poppins-latin-300-normal.*\.woff2$/.test(f));
if (bodyFont) {
  template = template.replace(
    '<!--app-head-->',
    `<link rel="preload" href="${withBase(`/assets/${bodyFont}`)}" as="font" type="font/woff2" crossorigin />\n    <!--app-head-->`,
  );
}

const write = async (file, html) => {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, html);
};
// data-ssr records which URL the markup was rendered for; entry-client.tsx only hydrates when it
// matches the address being viewed (a host fallback serving another page's HTML is re-rendered instead).
const page = (head, html, url) =>
  template.replace('<!--app-head-->', head).replace('<div id="root"><!--app-html-->', `<div id="root" data-ssr="${url}">${html}`);

const results = [];
for (const url of prerenderPaths) {
  const { html, head, status } = await render(url);
  if (status !== 200) throw new Error(`${url} rendered with status ${status}`);
  const out = path.join(dist, url, 'index.html');
  await write(out, page(head, html, url));
  results.push(url);
}

const nf = await render('/404/');
await write(path.join(dist, '404.html'), page(nf.head, nf.html, '/404/'));

console.log(`Pre-rendered ${results.length} pages + 404.html`);
