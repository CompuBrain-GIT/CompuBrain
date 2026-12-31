import { CANONICAL_BASE, company, departments, offices, socials, metrics } from '@/config/site';
import type { Faq } from '@/types/content';

export interface PageMeta {
  /** full <title>, ~50–60 characters */
  title: string;
  /** meta description, ~140–155 characters */
  description: string;
  /** canonical path with trailing slash, e.g. /services/aws-hosting/ */
  path: string;
  image?: string;
  imageAlt?: string;
  noindex?: boolean;
  ogType?: 'website' | 'article' | 'product';
}

export const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const ROBOTS_NOINDEX = 'noindex, follow';

export const absoluteUrl = (path: string) => `${CANONICAL_BASE}${path.startsWith('/') ? path : `/${path}`}`;

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Head tags rendered into the static HTML at build time (see scripts/prerender.mjs). */
export function renderHead(meta: PageMeta): string {
  const url = absoluteUrl(meta.path);
  const image = meta.image ?? company.ogImage;
  const imageAlt = meta.imageAlt ?? 'CompuBrain — Business | Technology | Innovations';
  return [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${meta.noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX}" />`,
    meta.noindex ? '' : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${company.name}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:type" content="${meta.ogType ?? 'website'}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(imageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:site" content="@compubrain" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${esc(imageAlt)}" />`,
  ]
    .filter(Boolean)
    .join('\n    ');
}

/* ------------------------------------------------------------------ */
/* JSON-LD builders — every block references the same @id identifiers */
/* ------------------------------------------------------------------ */

export const ORG_ID = `${CANONICAL_BASE}/#organization`;
export const WEBSITE_ID = `${CANONICAL_BASE}/#website`;

const postalAddress = (o = offices[0]) => ({
  '@type': 'PostalAddress',
  streetAddress: `${o.building}, ${o.street}, ${o.locality}`,
  addressLocality: o.city,
  addressRegion: o.region,
  postalCode: o.postalCode,
  addressCountry: o.country,
});

export function organizationSchema() {
  return {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': ORG_ID,
    name: company.legalName,
    alternateName: company.name,
    url: `${CANONICAL_BASE}/`,
    logo: { '@type': 'ImageObject', url: company.logo },
    image: company.ogImage,
    description: company.description,
    slogan: company.motto,
    foundingDate: String(company.foundingYear),
    founder: { '@type': 'Person', name: company.founder },
    numberOfEmployees: { '@type': 'QuantitativeValue', value: Number(metrics.team.value) },
    email: company.email,
    telephone: company.phone.replace(/\s/g, ''),
    address: postalAddress(),
    geo: { '@type': 'GeoCoordinates', latitude: offices[0].lat, longitude: offices[0].lng },
    location: offices.map((o) => ({
      '@type': 'Place',
      name: `CompuBrain ${o.name}`,
      address: postalAddress(o),
      geo: { '@type': 'GeoCoordinates', latitude: o.lat, longitude: o.lng },
    })),
    areaServed: [{ '@type': 'Country', name: 'India' }, 'Worldwide'],
    contactPoint: departments.map((d) => ({
      '@type': 'ContactPoint',
      contactType: d.name,
      telephone: d.phone.replace(/\s/g, ''),
      areaServed: 'IN',
      availableLanguage: ['English', 'Hindi', 'Gujarati'],
    })),
    sameAs: socials.map((s) => s.url),
    knowsAbout: [
      'Technology consultancy',
      'Website design and development',
      'E-commerce development',
      'Domain registration',
      'Web hosting',
      'Performance marketing',
      'Search engine marketing',
      'Search engine optimization',
      'Answer engine optimization',
      'Social media marketing',
      'Branding',
      'Photography and videography',
      'WhatsApp business messaging',
      'In-house products',
    ],
  };
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${CANONICAL_BASE}/`,
    name: company.name,
    alternateName: company.legalName,
    inLanguage: 'en-IN',
    publisher: { '@id': ORG_ID },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

export function webPageSchema(meta: PageMeta, type: string = 'WebPage') {
  return {
    '@type': type,
    '@id': `${absoluteUrl(meta.path)}#webpage`,
    url: absoluteUrl(meta.path),
    name: meta.title,
    description: meta.description,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORG_ID },
    inLanguage: 'en-IN',
  };
}

export function serviceSchema(opts: { name: string; description: string; path: string; serviceType: string; parentName?: string }) {
  return {
    '@type': 'Service',
    '@id': `${absoluteUrl(opts.path)}#service`,
    name: opts.name,
    serviceType: opts.serviceType,
    description: opts.description,
    url: absoluteUrl(opts.path),
    provider: { '@id': ORG_ID },
    areaServed: [{ '@type': 'City', name: 'Ahmedabad' }, { '@type': 'State', name: 'Gujarat' }, { '@type': 'Country', name: 'India' }],
    ...(opts.parentName ? { category: opts.parentName } : {}),
  };
}

export function softwareSchema(opts: {
  name: string;
  description: string;
  path: string;
  category: string;
  offer?: { price: string; priceCurrency: string; description: string };
  features: string[];
}) {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${absoluteUrl(opts.path)}#software`,
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: opts.category,
    operatingSystem: 'Web browser',
    featureList: opts.features,
    publisher: { '@id': ORG_ID },
    ...(opts.offer
      ? {
          offers: {
            '@type': 'Offer',
            price: opts.offer.price,
            priceCurrency: opts.offer.priceCurrency,
            description: opts.offer.description,
            seller: { '@id': ORG_ID },
          },
        }
      : {}),
  };
}

export function faqSchema(faqs: Faq[], path: string) {
  return {
    '@type': 'FAQPage',
    '@id': `${absoluteUrl(path)}#faq`,
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function itemListSchema(name: string, items: { name: string; path: string }[]) {
  return {
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      url: absoluteUrl(it.path),
    })),
  };
}

/** Wraps nodes in a single @graph document. */
export const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });
