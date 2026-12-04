import type { IndustryEntry } from '@/types/content';

/**
 * The 25 industries CompuBrain serves, in the approved order. Every industry has its own page at
 * /industries/<slug>/ with content in ./content/<slug>.ts. `focus` is the most relevant CompuBrain services, shown on the card.
 * `legacy` holds old industry URLs that now 301 to this page.
 */
export const industries: IndustryEntry[] = [
  {
    slug: 'media-advertising',
    name: 'Media & Advertising',
    summary: 'Websites, social media management, video production, CRM and audience campaigns for publications, broadcasters, advertising agencies and digital media brands.',
    focus: ['Website Development', 'Social Media Marketing', 'Video Ad Films'],
    visual: { tone: 'ink' },
  },
  {
    slug: 'agriculture',
    name: 'Agriculture',
    summary: 'Websites and product catalogues for agri-input makers and traders, with WhatsApp broadcasts and search visibility that reach dealers and growers where they look.',
    focus: ['Website Development', 'Search Engine Marketing', 'WhatsApp Broadcasting'],
    visual: { tone: 'sage' },
  },
  {
    slug: 'automobile',
    name: 'Automobile',
    summary: 'Dealership and showroom websites, test-drive lead generation, lead management with DigiDend and visitor capture with FootFall for automobile brands and dealers.',
    focus: ['Lead Generation', 'Performance Marketing', 'DigiDend & FootFall'],
    visual: { tone: 'stone' },
  },
  {
    slug: 'manufacturing',
    name: 'Manufacturing',
    summary: 'Export-ready websites, product catalogues, SEO microsites, infrastructure shoots and B2B lead generation for manufacturers and industrial exporters.',
    focus: ['Website Development', 'Microsites & Landing Pages', 'Infrastructure Photoshoot'],
    visual: { tone: 'stone' },
    legacy: ['manufacturing-engineering'],
  },
  {
    slug: 'consulting',
    name: 'Consulting',
    summary: 'Credible websites, company profiles, search visibility and lead capture through DigiDend for consultants and advisory firms that win work on reputation.',
    focus: ['Website Development', 'Company Profile Writing', 'Search Engine Optimization'],
    visual: { tone: 'navy' },
  },
  {
    slug: 'education',
    name: 'Education',
    summary: 'Admission-season lead generation, CRM follow-up and WhatsApp updates for parents and students, with websites for schools, colleges and coaching institutes.',
    focus: ['Lead Generation', 'WhatsApp Broadcasting', 'Website Development'],
    visual: { tone: 'yellow' },
  },
  {
    slug: 'energy',
    name: 'Energy',
    summary: 'Corporate and project websites, SEO microsites, infrastructure photography and drone shoots for energy, solar, oil and gas companies.',
    focus: ['Website Development', 'Microsites & Landing Pages', 'Drone Shoot'],
    visual: { tone: 'lime' },
  },
  {
    slug: 'engineering',
    name: 'Engineering',
    summary: 'Custom web development, SEO microsites for each product line and B2B lead generation for engineering firms, fabricators and machinery makers.',
    focus: ['Custom Web Development', 'Search Engine Optimization', 'Lead Generation'],
    visual: { tone: 'stone' },
  },
  {
    slug: 'entertainment',
    name: 'Entertainment',
    summary: 'Film and show promotion, social media campaigns, reels and video ad films, plus ticketing on Ticket Window for production houses and entertainment brands.',
    focus: ['Social Media Marketing', 'Video Ad Films', 'Ticket Window'],
    visual: { tone: 'ink' },
  },
  {
    slug: 'events',
    name: 'Events',
    summary: 'Event websites, ticketing and registrations on Ticket Window, visitor capture with FootFall, and WhatsApp, SMS and email broadcasts before and after the day.',
    focus: ['Ticket Window', 'FootFall', 'Broadcasting'],
    visual: { tone: 'orange' },
  },
  {
    slug: 'services',
    name: 'Services',
    summary: 'Websites, Google Business listings, lead management and WhatsApp follow-up for service providers whose next customer is searching nearby right now.',
    focus: ['Google Business Listing', 'Website Development', 'DigiDend'],
    visual: { tone: 'sand' },
  },
  {
    slug: 'fashion',
    name: 'Fashion',
    summary: 'Shopify and WooCommerce stores, product and model shoots, Instagram marketing and Meta Ads for fashion labels, boutiques and designers.',
    focus: ['eCommerce Development', 'Product Photoshoot', 'Meta Ads'],
    visual: { tone: 'white' },
  },
  {
    slug: 'finance',
    name: 'Finance',
    summary: 'Trust-building websites, SEO microsites, lead management with DigiDend and WhatsApp communication for financial advisers, lenders and accounting firms.',
    focus: ['Website Development', 'Search Engine Optimization', 'DigiDend'],
    visual: { tone: 'navy' },
  },
  {
    slug: 'fmcg',
    name: 'FMCG',
    summary: 'E-commerce, packaging and brand design, product photography and Meta and Google campaigns for FMCG brands building distribution and repeat purchase.',
    focus: ['Branding Services', 'eCommerce Development', 'Performance Marketing'],
    visual: { tone: 'yellow' },
  },
  {
    slug: 'food-beverage',
    name: 'Food & Beverage',
    summary: 'Food photography, Instagram content, Google Business listings and websites for restaurants, cafés, sweet shops and packaged food and beverage brands.',
    focus: ['Product Photoshoot', 'Instagram Marketing', 'Google Business Listing'],
    visual: { tone: 'orange' },
  },
  {
    slug: 'government',
    name: 'Government',
    summary: 'Secure, accessible portals, public-awareness campaigns and information platforms for government departments, police units and public-sector bodies.',
    focus: ['Custom Web Development', 'Social Media Marketing', 'Cyber Security Consulting'],
    visual: { tone: 'navy' },
    legacy: ['government-public-sector'],
  },
  {
    slug: 'wellness',
    name: 'Wellness',
    summary: 'Websites, Google Business listings, appointment enquiries over WhatsApp and Instagram content for spas, salons, gyms, wellness centres and nutrition coaches.',
    focus: ['Google Business Listing', 'WhatsApp Broadcasting', 'Instagram Marketing'],
    visual: { tone: 'sage' },
  },
  {
    slug: 'healthcare',
    name: 'Healthcare',
    summary: 'Hospital and clinic websites, local SEO and Google Business listings, doctor profiles and WhatsApp appointment communication for healthcare providers.',
    focus: ['Website Development', 'Google Business Listing', 'WhatsApp Broadcasting'],
    visual: { tone: 'white' },
    legacy: ['healthcare-pharma'],
  },
  {
    slug: 'hospitality',
    name: 'Hospitality',
    summary: 'Websites that drive direct enquiries, Google Business listings, photography, reels and performance marketing for hotels, resorts, banquets and clubs.',
    focus: ['Website Development', 'Photography Services', 'Performance Marketing'],
    visual: { tone: 'orange' },
  },
  {
    slug: 'individual',
    name: 'Individual',
    summary: 'Personal websites, premium domains, Social Media 3.0 and reputation management for professionals, founders, creators and public figures building a personal brand.',
    focus: ['Personal Branding', 'Social Media 3.0', 'Online Reputation Management'],
    visual: { tone: 'sand' },
  },
  {
    slug: 'not-for-profit',
    name: 'Not For Profit',
    summary: 'Websites, campaign storytelling, social media and WhatsApp and email outreach for NGOs, trusts, temples and foundations building awareness and support.',
    focus: ['Website Development', 'Social Media Marketing', 'Broadcasting'],
    visual: { tone: 'green' },
  },
  {
    slug: 'pharmaceutical',
    name: 'Pharmaceutical',
    summary: 'Corporate and product websites, SEO microsites, brand manuals and digital campaigns for pharmaceutical manufacturers, formulators and API makers.',
    focus: ['Website Development', 'Microsites & Landing Pages', 'Brand Manual Design'],
    visual: { tone: 'white' },
  },
  {
    slug: 'real-estate',
    name: 'Real Estate',
    summary: 'Project websites, drone and 360° shoots, lead capture and a purpose-built product stack — from site visit to sale deed and handover — for developers and brokers.',
    focus: ['Drone Shoot', 'Lead Generation', 'WorkWall, Commune & Care'],
    visual: { tone: 'sand' },
  },
  {
    slug: 'retail',
    name: 'Retail',
    summary: 'E-commerce, Google Business listings for every store, WhatsApp broadcasts and visitor capture with FootFall for retailers and showrooms.',
    focus: ['eCommerce Development', 'Google Business Listing', 'FootFall'],
    visual: { tone: 'ink' },
    legacy: ['retail-fashion'],
  },
  {
    slug: 'travel-logistics',
    name: 'Travel & Logistics',
    summary: 'Itinerary and route-led websites, destination and location SEO, lead campaigns and WhatsApp, SMS and email updates for travel agencies, transporters and logistics companies.',
    focus: ['Website Development', 'Search Engine Optimization', 'Broadcasting'],
    visual: { tone: 'navy' },
  },
];

export const industriesPath = '/industries/';
export const industryHref = (slug: string) => `/industries/${slug}/`;
export const getIndustry = (slug: string) => industries.find((i) => i.slug === slug);
