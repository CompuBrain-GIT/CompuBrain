import type { ImageKey } from '@/data/images.generated';

/**
 * Projects documented on compubrain.com (homepage featured work and services showcase).
 * No measurable outcomes are published for these projects, so none are stated here.
 * See docs/OUTSTANDING-ITEMS.md → "Case-study results".
 */
export interface Project {
  slug: string;
  client: string;
  title: string;
  industry: string;
  industrySlug?: string;
  services: { name: string; href: string }[];
  summary: string;
  image: ImageKey;
  imageAlt: string;
  featured?: boolean;
  liveUrl?: string;
}

export const projects: Project[] = [
  {
    slug: 'zydus-lifesciences',
    client: 'Zydus Lifesciences',
    title: 'Corporate website for Zydus Lifesciences',
    industry: 'Pharmaceutical',
    industrySlug: 'pharmaceutical',
    services: [{ name: 'Website Design & Development', href: '/services/website-development/' }],
    summary: 'CompuBrain designed and developed the official Zydus Lifesciences website, featured on the compubrain.com homepage.',
    image: 'work-zydus-lifesciences',
    imageAlt: 'Zydus Lifesciences website shown on a laptop, designed and developed by CompuBrain',
    featured: true,
  },
  {
    slug: 'the-arvind-store',
    client: 'The Arvind Store',
    title: 'The Arvind Store website',
    industry: 'Retail',
    industrySlug: 'retail',
    services: [{ name: 'Website Design & Development', href: '/services/website-development/' }],
    summary: 'The official website for The Arvind Store, built responsive across desktop, tablet and phone.',
    image: 'work-arvind-store',
    imageAlt: 'The Arvind Store website on a laptop screen showing menswear campaign imagery',
    featured: true,
  },
  {
    slug: 'gujarat-cyber-crime',
    client: 'Gujarat Cyber Crime',
    title: 'Gujarat Cyber Crime portal',
    industry: 'Government',
    industrySlug: 'government',
    services: [{ name: 'Custom Web Development', href: '/services/custom-web-development/' }],
    summary: 'A public portal for Gujarat Cyber Crime (gujaratcybercrime.org), built and published by CompuBrain.',
    image: 'work-gujarat-cyber-crime',
    imageAlt: 'Gujarat Cyber Crime portal displayed on a tablet',
    featured: true,
  },
  {
    slug: 'kbg-club',
    client: 'KBG Club',
    title: 'KBG Club official website',
    industry: 'Hospitality',
    industrySlug: 'hospitality',
    services: [{ name: 'Website Design & Development', href: '/services/website-development/' }],
    summary: 'The official KBG Club website. KBG Club also recorded a video testimonial for CompuBrain.',
    image: 'work-kbg-club',
    imageAlt: 'KBG Club website with a green interface on a laptop',
    featured: true,
  },
  {
    slug: 'patang-hotel',
    client: 'Patang Hotel',
    title: 'Website, branding and performance marketing for Patang Hotel',
    industry: 'Hospitality',
    industrySlug: 'hospitality',
    services: [
      { name: 'Website Design & Development', href: '/services/website-development/' },
      { name: 'Branding', href: '/services/branding/' },
      { name: 'Performance Marketing', href: '/services/performance-marketing/' },
    ],
    summary: 'A website, outdoor branding campaign ("Not on Zomato") and performance marketing for Ahmedabad’s Patang Hotel.',
    image: 'work-patang-hotel',
    imageAlt: 'Patang Hotel website on a tablet showing the Ahmedabad skyline',
    featured: true,
  },
  {
    slug: 'hof-india',
    client: 'HOF India',
    title: 'E-commerce website for HOF India',
    industry: 'Retail',
    industrySlug: 'retail',
    services: [{ name: 'Ecommerce Websites', href: '/services/ecommerce-website-development/' }],
    summary: 'An online store for HOF India’s ergonomic office furniture range.',
    image: 'svc-hof-ecommerce',
    imageAlt: 'HOF India e-commerce website showing the Terra Ergonomic chair on a laptop',
  },
  {
    slug: 'navratna',
    client: 'Navratna',
    title: 'Mobile-first website for Navratna',
    industry: 'Real Estate',
    industrySlug: 'real-estate',
    services: [{ name: 'Mobile First Website', href: '/services/mobile-first-website-design/' }],
    summary: 'A mobile-first website designed for phones first and scaled up to larger screens.',
    image: 'svc-navratna-mobile',
    imageAlt: 'Navratna mobile-first website shown on a laptop with tower imagery',
  },
  {
    slug: 'rajoo-engineers',
    client: 'Rajoo Engineers',
    title: 'Custom web development for Rajoo Engineers',
    industry: 'Manufacturing',
    industrySlug: 'manufacturing',
    services: [{ name: 'Custom Web Development', href: '/services/custom-web-development/' }],
    summary: 'Custom web development for Rajoo Engineers Limited. Its Managing Director says the work boosted conversion rates.',
    image: 'svc-rajoo-custom',
    imageAlt: 'Rajoo Engineers website with machinery imagery on a laptop',
  },
  {
    slug: 'sun-builders',
    client: 'Sun Builders',
    title: 'Page management and photography for Sun Builders',
    industry: 'Real Estate',
    industrySlug: 'real-estate',
    services: [
      { name: 'Page Management', href: '/services/page-management/' },
      { name: 'Photography & Videography', href: '/services/photography-videography/' },
    ],
    summary: 'Social media page management and interior photography for Sun Builders’ projects.',
    image: 'svc-sun-photography',
    imageAlt: 'Sun Builders sample apartment interior photographed by CompuBrain',
  },
  {
    slug: 'zydus-hospitals',
    client: 'Zydus Hospitals',
    title: 'SEO and Google Business listing for Zydus Hospitals',
    industry: 'Healthcare',
    industrySlug: 'healthcare',
    services: [
      { name: 'Google Business Listing', href: '/services/google-business-profile/' },
      { name: 'SEO', href: '/services/seo-services/' },
    ],
    summary: 'Search visibility for the query "best hospital in gujarat", with Zydus Hospitals listed in Google results and Maps.',
    image: 'svc-zydus-gbp',
    imageAlt: 'Google search results for best hospital in Gujarat showing Zydus Hospitals',
  },
  {
    slug: 'mb-group',
    client: 'MB Group',
    title: 'Google Business listing for MB Group',
    industry: 'Manufacturing',
    industrySlug: 'manufacturing',
    services: [{ name: 'Google Business Listing', href: '/services/google-business-profile/' }],
    summary: 'Google Business Profile and search visibility for MB Group’s steel building solutions.',
    image: 'svc-mb-gbp',
    imageAlt: 'Google search result for steel building solution showing the MB Group listing',
  },
  {
    slug: 'plast-india',
    client: 'Plast India',
    title: 'Performance marketing for Plast India',
    industry: 'Manufacturing',
    industrySlug: 'manufacturing',
    services: [{ name: 'Performance Marketing', href: '/services/performance-marketing/' }],
    summary: 'A performance marketing campaign for Plast India, shown with its campaign dashboard.',
    image: 'svc-performance-1',
    imageAlt: 'Performance marketing dashboard for a Plastfocus campaign',
  },
  {
    slug: 'madhav-associate',
    client: 'Madhav Associate',
    title: 'Brand identity for Madhav Associate',
    industry: 'Real Estate',
    industrySlug: 'real-estate',
    services: [{ name: 'Branding', href: '/services/branding/' }],
    summary: 'Brand identity and stationery design for Madhav Associate.',
    image: 'svc-madhav-branding',
    imageAlt: 'Madhav Associate gold and black brand stationery',
  },
  {
    slug: 'the-chocolate-room',
    client: 'The Chocolate Room',
    title: 'Instagram marketing for The Chocolate Room',
    industry: 'Food & Beverage',
    industrySlug: 'food-beverage',
    services: [{ name: 'Social Media Marketing', href: '/services/social-media-marketing/' }],
    summary: 'Instagram creative for The Chocolate Room, including seasonal and offer campaigns.',
    image: 'svc-tcr-instagram',
    imageAlt: 'Grid of Instagram posts designed for The Chocolate Room',
  },
  {
    slug: 'lilamani-group',
    client: 'Lilamani Group',
    title: '"Live Here" microsite and 360° view for Lilamani Group',
    industry: 'Real Estate',
    industrySlug: 'real-estate',
    services: [
      { name: 'Microsites & Landing Pages', href: '/services/landing-page-development/' },
      { name: '360° Drone Photography', href: '/services/drone-photography/' },
    ],
    summary: 'A "Live Here" microsite and 360° aerial view for Lilamani Group’s real-estate projects.',
    image: 'video-lilamani',
    imageAlt: 'Lilamani Group Live Here microsite shown on a laptop and tablet',
  },
  {
    slug: 'weekend-window',
    client: 'Weekend Window',
    title: 'Weekend Window featured project',
    industry: 'Hospitality',
    industrySlug: 'hospitality',
    services: [{ name: 'Website Design & Development', href: '/services/website-development/' }],
    summary: 'Digital work for Weekend Window’s flea festival, featured on the compubrain.com homepage.',
    image: 'hero-weekend-window',
    imageAlt: 'Weekend Window Edition 29 flea festival app on a phone',
  },
];
