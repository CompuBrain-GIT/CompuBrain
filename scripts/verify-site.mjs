/**
 * Verifies the built site in dist/ against the SEO / semantic-HTML requirements.
 * Static checks on every pre-rendered page, plus HTTP checks against a running preview server
 * (start it with `npm run preview`; pass a different base URL as the first argument).
 * Exit code 1 if any check fails.
 */
import fs from 'node:fs';
import path from 'node:path';
import { root, deploy, BASE_ROOT, withBase, withoutBase } from './deploy-config.mjs';

const dist = path.join(root, 'dist');
const origin = process.argv[2] ?? 'http://localhost:4173';
const SITE = deploy.siteUrl.replace(/\/$/, '');
const CANONICAL_BASE = `${SITE}${deploy.includeBasePathInCanonical ? deploy.basePath.replace(/\/$/, '') : ''}`;

const pages = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (f === 'index.html') pages.push('/' + path.relative(dist, dir).split(path.sep).join('/') + (dir === dist ? '' : '/'));
  }
})(dist);
const known = new Set(pages.map((p) => p.replace('//', '/')));

const errors = [];
const warnings = [];
const basePrefix = BASE_ROOT ? `${BASE_ROOT}/` : '/';
const fail = (url, msg) => errors.push(`${url}: ${msg}`);
const warn = (url, msg) => warnings.push(`${url}: ${msg}`);
const titles = new Map();
const descs = new Map();
const text = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').trim();
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

for (const url of known) {
  const html = fs.readFileSync(path.join(dist, url, 'index.html'), 'utf8');
  if (!/<html lang="en(?:-IN)?">/.test(html)) fail(url, 'html lang is not en/en-IN');

  const h1s = html.match(/<h1[\s>]/g) ?? [];
  if (h1s.length !== 1) fail(url, `${h1s.length} <h1> elements`);

  const title = text(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  if (!title) fail(url, 'missing <title>');
  else if (title.length < 30 || title.length > 65) warn(url, `title length ${title.length}: "${title}"`);
  titles.set(title, [...(titles.get(title) ?? []), url]);

  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  if (!desc) fail(url, 'missing meta description');
  else if (desc.length < 120 || desc.length > 160) warn(url, `description length ${desc.length}`);
  descs.set(desc, [...(descs.get(desc) ?? []), url]);

  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (canonical !== `${CANONICAL_BASE}${url}`) fail(url, `canonical ${canonical} ≠ ${CANONICAL_BASE}${url}`);
  if (!html.includes('max-image-preview:large, max-snippet:-1, max-video-preview:-1')) fail(url, 'robots meta incomplete');
  for (const t of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card', 'twitter:image'])
    if (!html.includes(`"${t}"`)) fail(url, `missing ${t}`);

  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!ld.length) fail(url, 'no JSON-LD');
  if (url !== '/' && !ld.some(([, j]) => j.includes('"BreadcrumbList"'))) fail(url, 'no BreadcrumbList');
  for (const [, json] of ld) {
    try {
      JSON.parse(json);
      if (/aggregateRating|"review"/i.test(json)) fail(url, 'JSON-LD contains ratings/reviews');
    } catch (e) {
      fail(url, `invalid JSON-LD: ${e.message}`);
    }
  }

  // Every root-relative URL emitted by Vite/SSR must include the deployment folder.
  for (const [tag] of html.matchAll(/<(?:a|img|link|script|source)\b[^>]*>/g)) {
    for (const name of ['href', 'src']) {
      const value = attr(tag, name);
      if (
        value?.startsWith('/') &&
        !value.startsWith('//') &&
        value !== BASE_ROOT &&
        !value.startsWith(basePrefix)
      )
        fail(url, `root-relative ${name} without base path: ${value}`);
    }
  }

  for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
    if (attr(img, 'alt') === undefined) fail(url, `img without alt: ${img.slice(0, 80)}`);
    if (!attr(img, 'width') || !attr(img, 'height')) fail(url, `img without width/height: ${img.slice(0, 80)}`);
  }

  for (const [a] of html.matchAll(/<a\b[^>]*>/g)) {
    const href = attr(a, 'href');
    if (!href) continue;
    if (/^https?:\/\//.test(href) && !href.startsWith(SITE)) {
      const rel = attr(a, 'rel') ?? '';
      if (!rel.includes('noopener') || !rel.includes('noreferrer')) fail(url, `external link without rel="noopener noreferrer": ${href}`);
    } else if (href.startsWith('/') && !href.startsWith('//')) {
      const local = withoutBase(href.split('#')[0].split('?')[0]);
      if (!local || local === '/') continue;
      if (path.extname(local)) { if (!fs.existsSync(path.join(dist, local))) fail(url, `broken asset link ${href}`); }
      else if (!known.has(local)) fail(url, `broken internal link ${href}`);
    }
  }
}
for (const [t, urls] of titles) if (urls.length > 1) fail(urls.join(', '), `duplicate title "${t}"`);
for (const [d, urls] of descs) if (urls.length > 1) fail(urls.join(', '), `duplicate description`);

for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt', '404.html', 'site.webmanifest', 'favicon.ico', 'favicon-96x96.png', 'favicon-192x192.png', 'apple-touch-icon.png', '_headers', '_redirects', '.htaccess'])
  if (!fs.existsSync(path.join(dist, f))) fail('/', `missing ${f}`);
const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
for (const b of ['Googlebot', 'GPTBot', 'OAI-SearchBot', 'Google-Extended', 'ClaudeBot', 'PerplexityBot'])
  if (!robots.includes(`User-agent: ${b}`)) fail('/robots.txt', `no rule for ${b}`);
// sitemap.xml is an index; the page URLs live in the per-section files it points to
const sitemapFiles = (fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').match(/sitemap-[a-z]+\.xml/g) ?? []);
const sitemapCount = sitemapFiles.reduce((n, f) => n + (fs.readFileSync(path.join(dist, f), 'utf8').match(/<loc>/g) ?? []).length, 0);
if (sitemapCount !== known.size) fail('/sitemap.xml', `${sitemapCount} URLs vs ${known.size} pages`);

/* ---------- HTTP checks against the preview server ---------- */
let http = 'skipped (server not running)';
try {
  const get = (p) => fetch(origin + withBase(p), { redirect: 'manual' });
  const home = await get('/');
  const h = home.headers;
  for (const k of ['content-security-policy', 'x-content-type-options', 'referrer-policy', 'permissions-policy'])
    if (!h.get(k)) fail('HTTP /', `missing header ${k}`);
  const nf = await get('/this-page-does-not-exist/');
  if (nf.status !== 404) fail('HTTP 404', `status ${nf.status}`);
  const noSlash = await get('/services');
  if (noSlash.status !== 301 || noSlash.headers.get('location') !== withBase('/services/')) fail('HTTP /services', `trailing slash: ${noSlash.status}`);
  const redirects = fs.readFileSync(path.join(dist, '_redirects'), 'utf8').split('\n').filter(Boolean).map((l) => l.split(/\s+/));
  for (const [from, to] of redirects) {
    const r = await get(withoutBase(from) ?? from);
    if (r.status !== 301 || r.headers.get('location') !== to) fail(`HTTP ${from}`, `expected 301 → ${to}, got ${r.status} ${r.headers.get('location')}`);
    const target = withoutBase(to);
    if (!target || !known.has(target)) fail(`redirect ${from}`, `target ${to} is not a page`);
  }
  http = `ok (${redirects.length} redirects, 404 status, trailing slash, headers)`;
} catch (e) {
  if (e.cause?.code !== 'ECONNREFUSED') throw e;
}

console.log(`Pages checked: ${known.size}\nHTTP checks: ${http}`);
if (warnings.length) console.log(`\nWarnings (${warnings.length}):\n  ` + warnings.join('\n  '));
if (errors.length) {
  console.log(`\nErrors (${errors.length}):\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log('\nAll checks passed.');
