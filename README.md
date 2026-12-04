# CompuBrain website

The corporate website for CompuBrain Private Limited. It is built with React 19, Vite 6, TypeScript and React Router 7, and every URL is **statically pre-rendered** (SSG), so search engines and AI crawlers receive complete HTML.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Dev server with hot reload: http://localhost:5173/ |
| `npm run build` | Typecheck → client bundle → SSR bundle → pre-render all pages → robots/sitemap/llms.txt/redirects/headers |
| `npm run preview` | Serve `dist/` like production (headers, 301s, real 404) at http://localhost:4173/ |
| `npm run verify` | SEO/HTML checks on every built page, plus HTTP checks against the preview server |
| `npm run test:responsive` | Every page at 320–1920px in Chrome: overflow, console/CSP errors, hydration |
| `npm run images` | Regenerate AVIF/WebP images, favicons and OG image from `assets-source/` |
| `npm run test:vitals` | Lab Core Web Vitals (LCP, CLS, TBT) on key pages with mobile CPU and network throttling |
| `npm run inventory` | Regenerate `docs/ROUTE-INVENTORY.md` and `docs/CONTENT-INVENTORY.md` |

The Chrome tests use the system Chrome at `/Applications/Google Chrome.app`. Set `CHROME_PATH` to use another browser.

## Structure

```
src/
  config/          site.ts (entity facts: the single source of truth), navigation.ts
  data/
    services/      catalog.ts + content/<slug>.ts (43 service landing pages)
    saas/          catalog.ts + content/<slug>.ts (10 products)
    industries/    catalog.ts + content/<slug>.ts (6 industries)
    work.ts, insights.ts, images.generated.ts
  components/      layout/ (header, mega-menu, footer), sections/, cards/, ui/, seo/
  pages/           one component per page template
  lib/             seo.ts (head tags + JSON-LD builders), search, related content, reveal
  styles/          tokens.css, base.css, layout.css, components/, pages/
  entry-client.tsx hydration · entry-server.tsx render(path) for pre-rendering
scripts/           optimize-images, prerender, generate-seo-files, serve, verify-site, test-responsive, inventory
public/            favicons, manifest, brand SVGs, optimised images
assets-source/     original brand files and photos (inputs to `npm run images`)
docs/              route, content and redirect inventories; OUTSTANDING-ITEMS.md
```

## Editing content

- **A fact about the company** (phone numbers, metrics, offices, socials): edit `src/config/site.ts`. It feeds every page, the JSON-LD and llms.txt.
- **A landing page**: edit `src/data/<type>/content/<slug>.ts`. The type checker enforces the structure: H1, answer-first overview, features, process, FAQs and related links.
- **A new service, product or industry**: add it to the matching `catalog.ts` with any legacy URLs, then add a content file. Routes, the sitemap, navigation, search and redirects pick it up automatically.
- Never add figures, results, ratings or client names that are not in the approved source material. Services, Industries and Products pages carry no client names or client work at all (client decision, 27 Nov 2026); clients appear only in the homepage hero and on /about/#clients. Homepage hero artwork comes from `/HeroImage` via `npm run images`. See `docs/OUTSTANDING-ITEMS.md`.

## Deploying

`dist/` is a fully static site. Upload it to any static host:

- **Netlify / Cloudflare Pages**: `_headers` and `_redirects` are applied automatically, and `404.html` is served with status 404.
- **Apache / cPanel**: `.htaccess` sets HTTPS and bare-domain redirects, the 301 map, trailing slashes, `ErrorDocument 404` and security headers.
- Other hosts: replicate the headers in `dist/_headers` and the 301s in `docs/redirect-map.csv`.

**Contact and careers forms (PHP).** `dist/api/contact.php` and `dist/api/careers.php`, with shared helpers in `_shared.php`, send the WhatsApp OTP (Interakt) and email verified enquiries and job applications, the latter with the CV attached, so the host must run PHP 8.1+ with curl and mail. The Interakt API key is kept in `compubrain-config.php`, which is **not** part of `dist/`. Upload it one level above the web root (next to `public_html`), or set the `INTERAKT_API_KEY` environment variable. `compubrain-config.example.php` lists every setting. On a static-only host (Netlify or Cloudflare Pages without PHP), the form cannot send codes. In local development, `npm run dev` starts PHP automatically. Verified enquiries are written to `contact-dev.log` instead of being emailed.

After launch, submit `https://compubrain.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
