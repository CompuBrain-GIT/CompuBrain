# Outstanding items — verify before launch

These are gaps or conflicts in the source material (CompuBrain Master Brain, compubrain.com, Brand Profile). The site does **not** invent values for any of them. Each item names where it shows up so it can be fixed in one place.

## 1. Conflicting company figures
| Item | Conflict | Value used | Where to change |
|---|---|---|---|
| Client count | 5,300+ (about page, Brand Profile) vs 3,800+ (older homepage, second brief) | **5,300+** (Master Brain precedence rule) | `src/config/site.ts` → `metrics.clients` |
| Industries | 45+ vs 30+ | **45+** | `metrics.industries` |
| "100K+ projects", "90% retention" | Published on compubrain.com without methodology | Shown as published | `metrics` |

## 2. Missing company information
- **Office hours** — not published. Contact page and `Organization` schema omit `openingHours`.
- **CIN and GSTIN** — not published. Terms and Privacy pages and the footer leave them out.
- **Legal pages** — `/privacy-policy/` and `/terms-and-conditions/` are new drafts written for this site (no cookies, no analytics, contact by WhatsApp or email). They **need review by a lawyer** before launch, and must be updated if analytics or a form backend is added.
- **Partner programme tiers** — CompuBrain lists Meta, AWS, Microsoft, Google and GoDaddy as "official partners"; no tier or badge (e.g. "Google Partner") is claimed. Confirm wording.
- **Source-code ownership terms** for custom development — the FAQ says it is set in the project agreement; confirm the standard position.

## 3. Proof and case studies
- **27 Nov 2026: no client references on inner pages.** Services, Industries and Products pages (and their sub-pages) name no clients and show no client work: proof blocks, "Featured clients" / "Clients include" facts, industry client cards and client photos in page panels were removed (the `proof` and `clients` fields no longer exist in the content types). Clients appear only in the homepage hero and the About page's Client experiences section, which is unchanged.
- **No measurable outcomes** are published for any project, so `/clients/` and the proof blocks describe the work only, with no results, percentages or ROI. Supply verified figures (with client permission) to turn projects into case studies.
- **Testimonials** are the two verbatim quotes on compubrain.com (Suvidha Projects, Rajoo Engineers). Video testimonials (KBG Club, Patang Hotel, Weekend Window, Kimana Towers, Lilamani Group) exist but no transcripts or files were available.
- **Plast India image** — the performance-marketing dashboard image shows "Plastfocus". Confirm the client name and image are correct and approved.
- **Client logos** — the homepage logo row uses client names as text. Supply approved logo files (SVG) and written permission to display them.
- Third-party statistics cited from the source material (e.g. "~60% of traffic is mobile", "properties with aerial imagery sell 68% faster", IBEF influencer-market projection) are attributed to CompuBrain's published copy. Confirm they should stay.

## 4. Products
- CompuBrain says it has **11 SaaS products**; 10 are named. **Digital Vault** and **Challenge Portal** are demo platforms without a public description, so they have no pages. Confirm whether they count as the 11th product and supply descriptions.
- **Pricing** is published only for Social Media 3.0 (USD 999/year), so only that page has `offers` in its `SoftwareApplication` schema. Other products say "Pricing is not published — book a free demo".
- Cortal's live page carries banner copy that describes Commune (a copy error on compubrain.com). The new page uses the Cortal feature list.

## 5. Content depth
- Core service pages run about 1,000–1,200 words. Specialist, SaaS and industry pages run about 500–800 words, because the published facts for them end there. Padding them would mean inventing detail or adding filler. Pages that should reach 800–1,200 words need more source material: process detail, real examples and client-approved results.
- **Knowledge base** (`compubrain.com/knowledge/`, about 630 topics) is a client-side app that could not be read. It is not migrated or redirected. Decide whether to rebuild it as server-rendered articles under `/insights/` before switching DNS, or those URLs will return 404.
- **compubrain.in** (careers and an older site) should 301-redirect to compubrain.com at that domain's host. Mapping: `/careers` → `/careers/`, everything else → the matching page or `/`.

## 6. Assets and technical
- `public/favicon.ico` contains PNG data at 48×48. Browsers accept it, but regenerate it as a true ICO if strict validators complain.
- **OG images**: one site-wide 1200×630 image is used. Per-page OG images are optional.
- **CSP**: `style-src` allows `'unsafe-inline'` because a few components use inline `style` attributes. Scripts are restricted to `'self'` plus the SHA-256 hash of the theme script.
- **HSTS** includes `includeSubDomains`. Confirm every subdomain (mail, kompubrain.in demo links, etc.) serves HTTPS before deploying.
- **FAQPage rich results**: Google shows FAQ rich results only for well-known government and health sites, so no rich result is expected. The markup stays valid and still helps AI answer engines.
- **Twitter handle** `@compubrain` is used in `twitter:site`. Confirm it is the active account.
- **Contact form** (`/contact/`) asks for Name, Email, Mobile (country code, default +91) and Message. The mobile number is verified with a WhatsApp OTP through Interakt (template `otp_verification`), and the verified enquiry is then emailed to info@compubrain.com by `public/api/contact.php`. **Before launch:** (1) upload `compubrain-config.php` one level above the web root, (2) confirm the host runs PHP 8.1+ with curl and can send mail, (3) send one test OTP to confirm the template's language code (`en`) and copy-code button setting (`otp_button`) match the template approved in Interakt.

## 7. Design decisions made on request (20 Nov 2026)
- **Homepage = hero + compact footer only**, matching accel.com. The second brief's homepage blueprint (client logos, services, SaaS, metrics, case studies, testimonials, FAQs, CTA) was removed from `/`. That content lives on `/services/`, `/saas/`, `/clients/`, `/about/` and `/insights/`. The homepage H1 is the motto only, and the "digital agency in Ahmedabad" keyword is carried by the title and meta description. The homepage no longer emits FAQPage schema.
- **Footer**: the homepage shows only the "Get in Touch" bar. Every other page keeps the full directory footer: company intro, service, SaaS and industry links, offices, phone, email, Privacy and Terms.
- **SaaS cards use names only**; product poster images are no longer used anywhere on the site.

## 8. Changes made on request (26 Nov 2026) — items to confirm
- **SaaS → Products.** The section now lives at `/products/` and `/products/<slug>/`; every `/saas/…` URL 301s to its new address. Internal code still uses the `saas` folder and helper names (`src/data/saas/`, `saasHref`).
- **Product brand colours and logos** are set in one file: `src/config/product-brands.ts`. Logos are the supplied SVGs, copied unmodified to `public/brand/products/`. In dark mode a recoloured copy is shown instead (lettering #DDDDDD, monogram white; `public/brand/products/dark/`, generated by `node scripts/dark-logos.mjs`, which must be re-run if a logo file is replaced).
  - **Care:** the logo is in place (`care.svg`). Its brand colour is still to be shared (`color: null`), so Care uses the CompuBrain accent until then.
  - **Care content** (`src/data/saas/content/care.ts`) describes only the modules in the Care application (unit, pre-possession, possession, society and other tickets; document folders; photo and video attachments; WhatsApp updates; reports). There is no public Care page to source it from, so confirm the copy.
  - **DigiDend logo:** the supplied file is named `Dividend.svg`. Confirm it is the right artwork.
  - **Product names:** display names were kept as they were (NetworkKing, Ticket Window, DigiDend). The brief spells them Networkking, Ticketing Window and Digidend. Confirm which is correct.
- **Clients page removed.** `/clients/` now 301s to `/about/`. The client data files (`src/data/client-directory.csv`, `client-directory.ts`, `clients.ts`) are kept. `clients.ts` still feeds the "clients on record" blocks on industry pages.
- **Office addresses swapped.** Aaron Spectra (Bodakdev) is now the Head Office and CompuBrain House (Maninagar) is the Development Centre. Head Office is `offices[0]`, so it is also the address in the Organization schema and llms.txt.
- **25 industries, each with its own page.** Four old URLs 301 to their closest new page: `healthcare-pharma` → `healthcare`, `retail-fashion` → `retail`, `manufacturing-engineering` → `manufacturing`, `government-public-sector` → `government`. Most industries have no published industry copy on compubrain.com, so their pages are new copy written to the site's editorial rules: no invented figures, and only clients on record are named. **Review before launch.**
- **Careers application** (`/careers/#apply`) asks for Name, Email, Phone (country code + number), Department (15 options in `careers.departments`, `src/config/site.ts`), then work experience and education as before, and a required CV (PDF, DOC, DOCX, JPG or PNG, up to 5 MB; type and size are checked in the browser and on the server, including the file content). The phone number is verified with the same WhatsApp OTP as the contact form. `public/api/careers.php` then emails the application, CV attached, to `careers_mail_to` (`compubrain-config.php`, default info@compubrain.com). `public/api/.user.ini` raises PHP's upload limit to fit 5 MB. **Confirm the host reads `.user.ini`, or raise `upload_max_filesize` to 6M in cPanel.**
- **Accel reference screenshots** were not among the shared files. Card and container sizing still follows the existing Accel tokens in `src/styles/tokens.css` (1440px container, 40px gutters at 1440px, 9:4 cards). Share the screenshots to fine-tune them.
- **`index.html` uses `lang="en-IN"`**, but `npm run verify` expects `lang="en"`. This was set before this change. Choose one and align the check.

## 9. Second round of changes (26 Nov 2026) — items to confirm
- **Card accents.** The Indian-tricolour bar is gone. Every non-product card now gets one colour from the approved palette in `src/config/card-accents.ts`. The colour is chosen from a hash of the card's link, so it is the same on every refresh, and it shows as a single top-edge bar when the card opens. Product cards keep their brand colour. Touch screens have no hover, so there the bar shows at rest, as the tricolour bar did. Very light palette colours (e.g. `#ffffff`, `#F5F5F0`) get a faint hairline so the bar stays visible on the white panel.
- **Product logos** on `/products/` cards are smaller (wordmarks 18px tall, at most 62% of the card width; the 3.0 mark 34px). Product pages are unchanged.
- **Homepage headline:** three lines, lowercase "internet", with orange underlines under "internet" and "better" only. Set in Helvetica Neue / Arial to match the reference; the rest of the site keeps its fonts.
- **Services page** lists all 9 categories with their sub-service cards, and each card opens its own page. **72 new service pages** were written to the editorial rules (no invented figures; only clients on record named: Sun Builders, Lilamani Group, Madhav Associate, Patang Hotel, The Chocolate Room). Legacy `.html` URLs that pointed to a parent page (e.g. `/reel-shoot.html`, `/facebook-marketing.html`, `/page-promotion.html`) now redirect to the matching new page. The mega-menu is unchanged; four existing pages missing from it (Remarketing Ads, On-page & Off-page SEO, AEO, Social Commerce) appear on the Services page only. **Review the new copy before launch.**
- **Terms the sources do not define:**
  - "IPP Domain Registration" is written as brand-protection registration, covering the extensions and misspellings around a brand.
  - "Search Name Domain Registration" is written as a guided name search before registering.
  - "Domain Investing" is written cautiously and promises no returns.
  - Confirm each meaning.
- **Homepage hero brands** now come from `src/data/hero-brands.ts`, in the client's order and with the client's industry labels. Each card opens the brand's own website in a new tab. Zydus Life, KBG Club, Patang Hotel and Gujarat Police reuse the existing featured-work photos of those same sites. The other six (Lotte India, Style Audit, Pramukh Group, Lavari, Arvind Limited, Jyoti) are screenshots of the live sites taken on 26 Nov 2026 and set into the same laptop photo (`assets-source/photos/featured-work_<slug>.webp`). Replace them with official mockups if available, then run `npm run images`.

- **Email address** changed site-wide from info@compubrain.in to info@compubrain.com (27 Nov 2026).
