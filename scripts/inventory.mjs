/**
 * Writes docs/ROUTE-INVENTORY.md and docs/CONTENT-INVENTORY.md from the built site (dist/).
 * Run after `npm run build`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const paths = [...sitemap.matchAll(/<loc>https:\/\/compubrain\.com([^<]+)<\/loc>/g)].map((m) => m[1]);
const clean = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

const type = (p) =>
  p === '/' ? 'Home' : /^\/services\/.+/.test(p) ? 'Service' : /^\/products\/.+/.test(p) ? 'Product' : /^\/industries\/.+/.test(p) ? 'Industry' : 'Hub / company';

const rows = paths.map((p) => {
  const html = fs.readFileSync(path.join(dist, p, 'index.html'), 'utf8');
  const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
  const ld = [...html.matchAll(/"@type":"([A-Za-z]+)"/g)].map((m) => m[1]);
  return {
    p,
    type: type(p),
    title: clean(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''),
    h1: clean(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ''),
    words: clean(main).split(' ').filter(Boolean).length,
    faqs: (html.match(/"@type":"Question"/g) ?? []).length,
    schema: [...new Set(ld)].filter((t) => !['ListItem', 'PostalAddress', 'GeoCoordinates', 'Place', 'ContactPoint', 'ImageObject', 'Person', 'QuantitativeValue', 'Question', 'Answer', 'Country', 'City', 'State', 'Offer'].includes(t)).join(', '),
  };
});

const redirects = fs.readFileSync(path.join(root, 'docs/redirect-map.csv'), 'utf8').trim().split('\n').slice(1);
const date = new Date().toISOString().slice(0, 10);

fs.writeFileSync(
  path.join(root, 'docs/ROUTE-INVENTORY.md'),
  `# Route inventory

Generated ${date} by \`scripts/inventory.mjs\` from the production build. ${rows.length} indexable URLs, all pre-rendered to static HTML with trailing-slash canonicals, plus \`/404.html\` (served with HTTP 404, \`noindex\`).

| URL | Type | Title (chars) | Schema types |
|---|---|---|---|
${rows.map((r) => `| \`${r.p}\` | ${r.type} | ${r.title} (${r.title.length}) | ${r.schema} |`).join('\n')}

## Legacy redirects (301)

${redirects.length} legacy compubrain.com URLs redirect to the new structure. The full map is in \`docs/redirect-map.csv\`; it is generated into \`dist/_redirects\` and \`dist/.htaccess\`.
`,
);

fs.writeFileSync(
  path.join(root, 'docs/CONTENT-INVENTORY.md'),
  `# Content inventory

Generated ${date}. Word counts are visible text inside \`<main>\` (navigation and footer excluded). FAQs are counts of FAQPage questions.

| URL | H1 | Words | FAQs |
|---|---|---|---|
${rows.map((r) => `| \`${r.p}\` | ${r.h1} | ${r.words} | ${r.faqs || '—'} |`).join('\n')}

**Totals:** ${rows.reduce((a, r) => a + r.words, 0).toLocaleString('en-IN')} words across ${rows.length} pages · ${rows.reduce((a, r) => a + r.faqs, 0)} FAQ answers.

Source files: landing-page copy lives in \`src/data/{services,saas,industries}/content/<slug>.ts\`; entity facts in \`src/config/site.ts\`. All facts are drawn from the CompuBrain Master Brain and compubrain.com — see \`docs/OUTSTANDING-ITEMS.md\` for items needing verification.
`,
);
console.log(`Inventories written: ${rows.length} routes`);
const short = rows.filter((r) => ['Service', 'SaaS product', 'Industry'].includes(r.type)).sort((a, b) => a.words - b.words);
console.log('Shortest landing pages:', short.slice(0, 5).map((r) => `${r.p} ${r.words}`).join(' · '));
console.log('Longest:', short.slice(-3).map((r) => `${r.p} ${r.words}`).join(' · '));
