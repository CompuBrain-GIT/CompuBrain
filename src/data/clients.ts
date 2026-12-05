/**
 * CompuBrain clients and the work done for each, as documented on compubrain.com and in the
 * CompuBrain Master Brain (§7.2). Only work that is on record is listed — no outcomes or figures
 * are published for these engagements (see docs/OUTSTANDING-ITEMS.md → "Proof and case studies").
 */
export interface ClientWork {
  /** what was delivered, in plain words */
  title: string;
  /** the service or product page that describes this kind of work */
  service: string;
  href: string;
}

export interface Client {
  slug: string;
  name: string;
  industry: string;
  industrySlug: string;
  summary: string;
  work: ClientWork[];
}

const svc = {
  web: { service: 'Website Design & Development', href: '/services/website-development/' },
  ecommerce: { service: 'Ecommerce Websites', href: '/services/ecommerce-website-development/' },
  custom: { service: 'Custom Web Development', href: '/services/custom-web-development/' },
  mobile: { service: 'Mobile-First Website', href: '/services/mobile-first-website-design/' },
  landing: { service: 'Microsites & Landing Pages', href: '/services/landing-page-development/' },
  seo: { service: 'SEO', href: '/services/seo-services/' },
  gbp: { service: 'Google Business Listing', href: '/services/google-business-profile/' },
  performance: { service: 'Performance Marketing', href: '/services/performance-marketing/' },
  branding: { service: 'Branding', href: '/services/branding/' },
  photo: { service: 'Photography & Videography', href: '/services/photography-videography/' },
  drone: { service: '360° Drone Photography', href: '/services/drone-photography/' },
  pages: { service: 'Page Management', href: '/services/page-management/' },
  social: { service: 'Social Media Marketing', href: '/services/social-media-marketing/' },
  sm3: { service: 'Social Media 3.0', href: '/products/social-media-3-0/' },
} as const;

export const clients: Client[] = [
  // Healthcare & Pharma
  {
    slug: 'zydus-lifesciences',
    name: 'Zydus Lifesciences',
    industry: 'Pharmaceutical',
    industrySlug: 'pharmaceutical',
    summary: 'CompuBrain designed and developed the official Zydus Lifesciences website.',
    work: [{ title: 'Corporate website', ...svc.web }],
  },
  {
    slug: 'zydus-hospitals',
    name: 'Zydus Hospitals',
    industry: 'Healthcare',
    industrySlug: 'healthcare',
    summary: 'Search visibility for “best hospital in gujarat”, a Google Business listing, and social posts published on the hospital’s own site.',
    work: [
      { title: 'Search engine optimisation', ...svc.seo },
      { title: 'Google Business listing', ...svc.gbp },
      { title: 'Social Media 2.0 (now 3.0)', ...svc.sm3 },
    ],
  },

  // Retail, Fashion & Lifestyle
  {
    slug: 'the-arvind-store',
    name: 'The Arvind Store',
    industry: 'Retail',
    industrySlug: 'retail',
    summary: 'The official website for The Arvind Store, responsive across desktop, tablet and phone.',
    work: [{ title: 'Official website', ...svc.web }],
  },
  {
    slug: 'arvind-fashions',
    name: 'Arvind Fashions',
    industry: 'Fashion',
    industrySlug: 'fashion',
    summary: 'Arvind Fashions’ social media posts published as searchable pages on its own website.',
    work: [{ title: 'Social Media 2.0 (now 3.0)', ...svc.sm3 }],
  },
  {
    slug: 'big-bazaar',
    name: 'Big Bazaar',
    industry: 'Retail',
    industrySlug: 'retail',
    summary: 'Big Bazaar’s social media posts published as searchable pages on its own website.',
    work: [{ title: 'Social Media 2.0 (now 3.0)', ...svc.sm3 }],
  },
  {
    slug: 'fbb',
    name: 'FBB',
    industry: 'Fashion',
    industrySlug: 'fashion',
    summary: 'FBB’s social media posts published as searchable pages on its own website.',
    work: [{ title: 'Social Media 2.0 (now 3.0)', ...svc.sm3 }],
  },
  {
    slug: 'hof-india',
    name: 'HOF India',
    industry: 'Retail',
    industrySlug: 'retail',
    summary: 'An online store for HOF India’s ergonomic office furniture range.',
    work: [{ title: 'E-commerce website', ...svc.ecommerce }],
  },
  {
    slug: 'the-chocolate-room',
    name: 'The Chocolate Room',
    industry: 'Food & Beverage',
    industrySlug: 'food-beverage',
    summary: 'Instagram creative for The Chocolate Room, including seasonal and offer campaigns.',
    work: [{ title: 'Instagram marketing', ...svc.social }],
  },

  // Hospitality & Clubs
  {
    slug: 'patang-hotel',
    name: 'Patang Hotel',
    industry: 'Hospitality',
    industrySlug: 'hospitality',
    summary: 'A website, the “Not on Zomato” outdoor branding campaign and performance marketing for Ahmedabad’s Patang Hotel.',
    work: [
      { title: 'Website', ...svc.web },
      { title: '“Not on Zomato” outdoor campaign', ...svc.branding },
      { title: 'Performance marketing', ...svc.performance },
    ],
  },
  {
    slug: 'kbg-club',
    name: 'KBG Club',
    industry: 'Hospitality',
    industrySlug: 'hospitality',
    summary: 'The official KBG Club website. KBG Club also recorded a video testimonial for CompuBrain.',
    work: [{ title: 'Official website', ...svc.web }],
  },
  {
    slug: 'weekend-window',
    name: 'Weekend Window',
    industry: 'Hospitality',
    industrySlug: 'hospitality',
    summary: 'Digital work for Weekend Window’s flea festival, featured on the compubrain.com homepage.',
    work: [{ title: 'Flea festival digital work', ...svc.web }],
  },

  // Government & Public Sector
  {
    slug: 'gujarat-cyber-crime',
    name: 'Gujarat Cyber Crime',
    industry: 'Government',
    industrySlug: 'government',
    summary: 'A public portal for Gujarat Cyber Crime (gujaratcybercrime.org), built and published by CompuBrain.',
    work: [{ title: 'Public information portal', ...svc.custom }],
  },

  // Real Estate & Construction
  {
    slug: 'sun-builders',
    name: 'Sun Builders',
    industry: 'Real Estate',
    industrySlug: 'real-estate',
    summary: 'Social media page management, interior photography and social posts published on Sun Builders’ own site.',
    work: [
      { title: 'Social media page management', ...svc.pages },
      { title: 'Interior photography', ...svc.photo },
      { title: 'Social Media 2.0 (now 3.0)', ...svc.sm3 },
    ],
  },
  {
    slug: 'lilamani-group',
    name: 'Lilamani Group',
    industry: 'Real Estate',
    industrySlug: 'real-estate',
    summary: 'A “Live Here” microsite and a 360° aerial view for Lilamani Group’s projects.',
    work: [
      { title: '“Live Here” microsite', ...svc.landing },
      { title: '360° aerial view', ...svc.drone },
    ],
  },
  {
    slug: 'navratna',
    name: 'Navratna',
    industry: 'Real Estate',
    industrySlug: 'real-estate',
    summary: 'A mobile-first website designed for phones first and scaled up to larger screens.',
    work: [{ title: 'Mobile-first website', ...svc.mobile }],
  },
  {
    slug: 'madhav-associate',
    name: 'Madhav Associate',
    industry: 'Real Estate',
    industrySlug: 'real-estate',
    summary: 'Brand identity and stationery design for Madhav Associate.',
    work: [{ title: 'Brand identity and stationery', ...svc.branding }],
  },

  // Manufacturing & Engineering
  {
    slug: 'rajoo-engineers',
    name: 'Rajoo Engineers',
    industry: 'Manufacturing',
    industrySlug: 'manufacturing',
    summary: 'Custom web development for Rajoo Engineers Limited; its Managing Director says the work boosted conversion rates.',
    work: [
      { title: 'Custom web development', ...svc.custom },
      { title: 'Social Media 2.0 (now 3.0)', ...svc.sm3 },
    ],
  },
  {
    slug: 'mb-group',
    name: 'MB Group',
    industry: 'Manufacturing',
    industrySlug: 'manufacturing',
    summary: 'Google Business Profile and search visibility for MB Group’s steel building solutions.',
    work: [
      { title: 'Google Business listing', ...svc.gbp },
      { title: 'Search engine optimisation', ...svc.seo },
    ],
  },
  {
    slug: 'plast-india',
    name: 'Plast India',
    industry: 'Manufacturing',
    industrySlug: 'manufacturing',
    summary: 'A performance marketing campaign for Plast India.',
    work: [{ title: 'Performance marketing campaign', ...svc.performance }],
  },
];

export const clientsIn = (industrySlug: string) => clients.filter((c) => c.industrySlug === industrySlug);
