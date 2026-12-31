/**
 * Generates crawl and hosting files into dist/ after pre-rendering:
 *   robots.txt · sitemap.xml (index) + sitemap-{pages,services,products,industries}.xml · llms.txt
 *   _redirects + _headers (Netlify / Cloudflare Pages) · .htaccess (Apache / cPanel)
 *   docs/redirect-map.csv (the legacy URL inventory, for review)
 * The security headers include a CSP whose script-src hash is computed from the built inline script.
 * All URLs honour deploy.config.json (basePath, siteUrl, includeBasePathInCanonical, forceHost).
 */
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { root, deploy, BASE_PATH, BASE_ROOT, withBase } from './deploy-config.mjs';

const dist = path.join(root, 'dist');
const m = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href);
const { CANONICAL_BASE, SITE_URL, company, metrics, offices, departments, socials, partners } = m;
const PUBLIC_BASE = CANONICAL_BASE || SITE_URL.replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);
const write = (f, s) => fs.writeFile(path.join(dist, f), s);

/* ---------------- robots.txt ---------------- */
// Everything public is crawlable; only the form endpoints and duplicate /index.html URLs are kept out.
const bots = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'Google-Extended', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot'];
const rules = [`Allow: ${withBase('/')}`, `Disallow: ${withBase('/api/')}`, `Disallow: ${BASE_ROOT}/*index.html$`];
await write(
  'robots.txt',
  [
    `# CompuBrain — crawl policy for ${PUBLIC_BASE}`,
    '# Search engines and AI answer engines are welcome to index all public pages.',
    '# Human-readable sitemap: ' + `${PUBLIC_BASE}/sitemap/`,
    '',
    ...bots.flatMap((b) => [`User-agent: ${b}`, ...rules, '']),
    'User-agent: *',
    ...rules,
    '',
    `Sitemap: ${PUBLIC_BASE}/sitemap.xml`,
    '',
  ].join('\n'),
);

/* ---------------- sitemaps ---------------- */
// sitemap.xml is a sitemap index pointing at one file per section, so each section can be
// monitored separately in Google Search Console. Every URL is lowercase, hyphenated, with a trailing slash.
const priority = (p) => (p === '/' ? '1.0' : p.split('/').filter(Boolean).length === 1 ? '0.8' : '0.6');
const changefreq = (p) => (p === '/' || p === '/insights/' || p === '/careers/' ? 'weekly' : 'monthly');
const sectionOf = (p) => {
  const top = p.split('/').filter(Boolean)[0];
  return ['services', 'products', 'industries'].includes(top) ? top : 'pages';
};
const sections = ['pages', 'services', 'products', 'industries'];
for (const sec of sections) {
  const urls = m.prerenderPaths.filter((p) => sectionOf(p) === sec);
  await write(
    `sitemap-${sec}.xml`,
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((p) => `  <url><loc>${PUBLIC_BASE}${p}</loc><lastmod>${today}</lastmod><changefreq>${changefreq(p)}</changefreq><priority>${priority(p)}</priority></url>`)
  .join('\n')}
</urlset>
`,
  );
}
await write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sections.map((sec) => `  <sitemap><loc>${PUBLIC_BASE}/sitemap-${sec}.xml</loc><lastmod>${today}</lastmod></sitemap>`).join('\n')}
</sitemapindex>
`,
);

/* ---------------- llms.txt ---------------- */
const link = (name, href, desc) => `- [${name}](${PUBLIC_BASE}${href})${desc ? `: ${desc}` : ''}`;
const hq = offices[0];
await write(
  'llms.txt',
  `# ${company.name}

> ${company.description}

Key facts: founded ${company.foundingYear} by ${company.founder}; headquarters in ${hq.city}, ${hq.region}, India; team of ${metrics.team.value}; ${metrics.clients.value} clients across ${metrics.industries.value} industries; ${metrics.websites.value} websites published; ${metrics.domains.value} domains kept. Official partners listed by CompuBrain: ${partners.join(', ')}. Motto: "${company.motto}"

Contact: ${company.email} · ${company.phone} · ${PUBLIC_BASE}/contact/

## Services
${m.coreServices.map((s) => link(s.name, m.serviceHref(s), s.summary)).join('\n')}

## Specialist services
${m.allServices.filter((s) => s.kind === 'sub' && s.hasPage).map((s) => link(s.name, m.serviceHref(s))).join('\n')}

## Products
${m.saasProducts.map((p) => link(p.name, m.saasHref(p.slug), p.summary)).join('\n')}

## Industries
${m.industries.map((i) => link(i.name, m.industryHref(i.slug), i.summary)).join('\n')}

## Company
${link('About CompuBrain', '/about/')}
${link('Insights', '/insights/')}
${link('Careers', '/careers/')}
${link('Contact and department lines', '/contact/')}

## Optional
${socials.map((s) => `- [${s.label ?? s.name}](${s.url})`).join('\n')}
`,
);

/* ---------------- Redirect inventory ---------------- */
const redirects = new Map([
  ['/index.html', '/'],
  ['/about-us.html', '/about/'],
  ['/services.html', '/services/'],
  ['/saas.html', '/products/'],
  // The SaaS section was renamed Products; the Clients page was removed.
  ['/saas/', '/products/'],
  ['/clients/', '/about/'],
  ['/clients', '/about/'],
  ['/contact-book.html', '/contact/'],
  ['/view-on-maps.html', '/contact/'],
  ['/meet/', '/contact/'],
  ['/profile/', '/about/'],
  ['/cases', '/industries/'],
  ['/cases/', '/industries/'],
  ['/work/', '/industries/'],
]);
const add = (from, to) => {
  if (redirects.has(from) && redirects.get(from) !== to) console.warn(`! duplicate legacy URL ${from}: ${redirects.get(from)} vs ${to}`);
  if (!redirects.has(from)) redirects.set(from, to);
};
for (const s of m.allServices) {
  const target = s.hasPage ? m.serviceHref(s) : m.serviceHref(m.coreServices.find((c) => c.slug === s.parent)).replace(/#.*$/, '');
  for (const l of s.legacy ?? []) add(l, target);
}
for (const p of m.saasProducts) {
  add(`/saas/${p.slug}/`, m.saasHref(p.slug));
  for (const l of p.legacy ?? []) add(l, m.saasHref(p.slug));
}
for (const i of m.industries) for (const l of i.legacy ?? []) add(m.industryHref(l), m.industryHref(i.slug));

await fs.mkdir(path.join(root, 'docs'), { recursive: true });
await fs.writeFile(
  path.join(root, 'docs/redirect-map.csv'),
  'from,to,status\n' + [...redirects].map(([f, t]) => `${f},${t},301`).join('\n') + '\n',
);

/* ---------------- Security headers ---------------- */
/* Third-party analytics and voice-agent scripts need these CSP sources. */
const GA_SCRIPT = 'https://www.googletagmanager.com';
const GA_COLLECT = 'https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com';
// GA4 with Google signals also sends hits to google.com / the visitor's regional Google domain and doubleclick.
const GA_SIGNALS = 'https://*.google.com https://*.google.co.in https://*.g.doubleclick.net';
const CLARITY_SCRIPT = 'https://*.clarity.ms'; // the tag loads from www.clarity.ms, then scripts.clarity.ms
const CLARITY_COLLECT = 'https://*.clarity.ms https://c.bing.com';
// Google reCAPTCHA v3 on the contact and careers forms (sources from Google's CSP guidance).
const RECAPTCHA_SCRIPT = 'https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/';
const RECAPTCHA_FRAME = 'https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/';
const CHAT_ORIGIN = /^https?:\/\//i.test(deploy.chatApiUrl || '') ? new URL(deploy.chatApiUrl).origin : '';
// const VOICE_AGENT = 'https://sunai.hypervect.com';
// Monogram AI assistant: widget script, fonts and icons come from the agent server (index.html loads it).
const MONOGRAM = 'https://agent.compubrain.net.in';
const indexHtml = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
const inlineScripts = [...indexHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)]
  .filter(([, attributes]) => !/\bsrc\s*=/.test(attributes))
  .map(([, , body]) => body);
const hashes = inlineScripts.map((s) => `'sha256-${crypto.createHash('sha256').update(s).digest('base64')}'`);
const csp = [
  "default-src 'self'",
  `script-src 'self' ${hashes.join(' ')} ${GA_SCRIPT} ${CLARITY_SCRIPT} ${RECAPTCHA_SCRIPT} ${MONOGRAM}`.trim(),
  `frame-src ${RECAPTCHA_FRAME}`,
  // `script-src 'self' ${hashes.join(' ')} ${GA_SCRIPT} ${CLARITY_SCRIPT} ${VOICE_AGENT}`.trim(),
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: ${GA_COLLECT} ${GA_SIGNALS} ${CLARITY_COLLECT} ${MONOGRAM}`,
  `font-src 'self' ${MONOGRAM}`,
  `connect-src 'self' ${GA_COLLECT} ${GA_SIGNALS} ${CLARITY_COLLECT} ${MONOGRAM}${CHAT_ORIGIN && CHAT_ORIGIN !== MONOGRAM ? ` ${CHAT_ORIGIN}` : ''}`, // *.google.com covers reCAPTCHA
  // `connect-src 'self' ${GA_COLLECT} ${CLARITY_COLLECT} ${VOICE_AGENT}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ');
const headers = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'Content-Security-Policy': csp,
};
await fs.writeFile(path.join(root, 'dist-ssr/headers.json'), JSON.stringify(headers, null, 2));

/* Netlify / Cloudflare Pages — path patterns are relative to the site root, so include the folder. */
await write(
  '_headers',
  `/*\n${Object.entries(headers).map(([k, v]) => `  ${k}: ${v}`).join('\n')}\n\n${withBase('/assets/*')}\n  Cache-Control: public, max-age=31536000, immutable\n\n${withBase('/images/*')}\n  Cache-Control: public, max-age=2592000\n`,
);
await write('_redirects', [...redirects].map(([f, t]) => `${withBase(f)}  ${withBase(t)}  301`).join('\n') + '\n');

/* Apache / cPanel — this .htaccess is uploaded INTO the deploy.config.json basePath folder. */
const esc = (s) => s.replace(/[.?+*()[\]^$]/g, '\\$&');
const host = (deploy.forceHost ?? '').trim();
const hostTarget = `https://${host}${BASE_ROOT}`;
const httpsRedirect = host
  ? `RewriteCond %{HTTPS} off [OR]\nRewriteCond %{HTTP_HOST} !^${host.replace(/\./g, '\\.')}$ [NC]\nRewriteRule ^(.*)$ ${hostTarget}/$1 [R=301,L]`
  : `RewriteCond %{HTTPS} off\nRewriteRule ^(.*)$ https://%{HTTP_HOST}${BASE_ROOT}/$1 [R=301,L]`;
await write(
  '.htaccess',
  `# Generated by scripts/generate-seo-files.mjs — do not edit by hand.
Options -Indexes -MultiViews
DirectoryIndex index.html
ErrorDocument 404 ${withBase('/404.html')}

RewriteEngine On${BASE_ROOT ? `\nRewriteBase ${BASE_ROOT}/` : ''}

# Force HTTPS${host ? ' and the configured host' : ' (current host is preserved)'}
${httpsRedirect}

# Legacy URLs (301)
${[...redirects].map(([f, t]) => `${f.endsWith('index.html') ? `RewriteCond %{THE_REQUEST} \\s${esc(withBase(f))}[?\\s]\n` : ''}RewriteRule ^${esc(f.slice(1))}$ ${withBase(t)} [R=301,L]`).join('\n')}

# One URL per page: /path/index.html → /path/
RewriteCond %{THE_REQUEST} \\s${BASE_ROOT}/(.*/)?index\\.html[?\\s]
RewriteRule ^(.*/)?index\\.html$ ${BASE_ROOT}/$1 [R=301,L]

# Trailing slash for directory-style URLs
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_URI} !\\.[a-zA-Z0-9]{2,5}$
RewriteRule ^(.*[^/])$ ${BASE_ROOT}/$1/ [R=301,L]

<IfModule mod_headers.c>
${Object.entries(headers).map(([k, v]) => `  Header always set ${k} "${v.replace(/"/g, '\\"')}"`).join('\n')}
  <FilesMatch "\\.(js|css|woff2)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
</IfModule>
`,
);

console.log(`robots.txt, sitemap.xml index + ${sections.length} section sitemaps (${m.prerenderPaths.length} URLs), llms.txt, ${redirects.size} redirects, headers written for ${BASE_PATH}`);
