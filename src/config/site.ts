/**
 * CompuBrain entity facts — the single source of truth used by every page, JSON-LD block,
 * llms.txt and the footer. Change a number here and it changes everywhere.
 *
 * Sources: CompuBrain Master Brain v1.0 (compiled 13 Nov 2026), compubrain.com core pages,
 * CompuBrain Brand Profile (Jan 2024 edition).
 *
 * VERIFY BEFORE LAUNCH — see docs/OUTSTANDING-ITEMS.md:
 *  - Client count: compubrain.com/about-us and the Brand Profile say 5,300+; the older homepage
 *    copy (and the second project brief) say 3,800+. The Master Brain precedence rule selects 5,300+.
 *  - Industries: 45+ (about page, Brand Profile) vs 30+ (older homepage). 45+ selected.
 */

import deploy from '../../deploy.config.json';
import { withBase } from '@/lib/base-path';

export const SITE_URL = deploy.siteUrl.replace(/\/$/, '');
/**
 * Absolute URL used in canonicals, sitemaps and JSON-LD. By default the demo folder is not part
 * of the canonical address (it points to the production site). Set includeBasePathInCanonical to
 * true in deploy.config.json if this deployment is itself the public site.
 */
export const CANONICAL_BASE = `${SITE_URL}${deploy.includeBasePathInCanonical ? deploy.basePath.replace(/\/$/, '') : ''}`;

export const company = {
  legalName: 'CompuBrain Private Limited',
  name: 'CompuBrain',
  tagline: 'Business | Technology | Innovations',
  motto: 'Here to make THE INTERNET a better place.',
  mission:
    'To use expansive services and technological expertise to build growth solutions that enable SMEs and MSMEs to make data-driven decisions.',
  description:
    'CompuBrain Private Limited is a technology consultancy and digital agency headquartered in Ahmedabad, Gujarat, India. Founded in 2006 by Bijoy Patel, it delivers consulting, domains and hosting, website and e-commerce development, performance marketing, SEO, branding, social media, photo and video, and in-house products.',
  foundingYear: 2006,
  founder: 'Bijoy Patel',
  theme2027: 'Cognify. Automate.',
  email: 'info@compubrain.com',
  phone: '+91 95121 50000',
  phoneHref: 'tel:+919512150000',
  whatsapp: '+91 75748 50000',
  whatsappHref: 'https://wa.me/917574850000?text=Hi%2C%20I%20contacted%20you%20through%20your%20website',
  madeIn: 'Made in Gujarat',
  logo: `${CANONICAL_BASE}/brand/compubrain-logo.svg`,
  ogImage: `${CANONICAL_BASE}/images/compubrain-technology-consultancy-ahmedabad-og.jpg`,
} as const;

export const metrics = {
  clients: { value: '5,300+', label: 'Qualified clients' },
  projects: { value: '100K+', label: 'Projects delivered' },
  industries: { value: '45+', label: 'Industries served' },
  years: { value: '20+', label: 'Years since 2006' },
  retention: { value: '90%', label: 'Clients who return for new products' },
  team: { value: '116', label: 'CompuBrainers' },
  domains: { value: '18,000+', label: 'Domains kept & hosted' },
  websites: { value: '10,500+', label: 'Websites developed & published' },
  socialAccounts: { value: '300+', label: 'Social media accounts managed' },
  saasProducts: { value: '11', label: 'In-house products' },
} as const;

export const team = [
  { value: '80+', label: 'Engineers & programmers' },
  { value: '16+', label: 'Graphic designers' },
  { value: '12+', label: 'Copy & content writers' },
  { value: '6+', label: 'Business analysts' },
  { value: '2+', label: 'Video & photographers' },
] as const;

export interface Office {
  id: string;
  name: string;
  building: string;
  street: string;
  locality: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  plusCode: string;
  lat: number;
  lng: number;
}

/** Head Office is listed first: JSON-LD, llms.txt and the Privacy page use offices[0] as the registered address. */
export const offices: Office[] = [
  {
    id: 'head-office',
    name: 'Head Office',
    building: 'Units 1203, 1204, 1205, Aaron Spectra',
    street: 'Behind Rajpath Club, Rajpath Rangoli Road',
    locality: 'Bodakdev',
    city: 'Ahmedabad',
    region: 'Gujarat',
    postalCode: '380054',
    country: 'IN',
    plusCode: '2GM4+G4',
    lat: 23.0338734,
    lng: 72.5051071,
  },
  {
    id: 'development-centre',
    name: 'Development Centre',
    building: 'CompuBrain House, #8 Anjali Society',
    street: 'CompuBrain Road',
    locality: 'Maninagar',
    city: 'Ahmedabad',
    region: 'Gujarat',
    postalCode: '380008',
    country: 'IN',
    plusCode: 'XJR2+97',
    lat: 22.9909537,
    lng: 72.6007265,
  },
];

export const mapsUrl = (o: Office) => `https://www.google.com/maps/search/?api=1&query=${o.lat},${o.lng}`;

export interface Department {
  id: string;
  name: string;
  phone: string;
  /** what to call this line about */
  topics: string;
}

/** Department lines — call and WhatsApp on the same number (Contact Book / Brand Profile p19). */
export const departments: Department[] = [
  { id: 'website', name: 'Website Projects', phone: '+91 95121 50000', topics: 'Websites, domains, hosting, general enquiries' },
  { id: 'sem', name: 'Search Engine Marketing', phone: '+91 95122 50000', topics: 'SEO, Google Business Profile, ORM, AEO' },
  { id: 'digital', name: 'Digital Marketing', phone: '+91 95123 50000', topics: 'Google & Meta ads, social media marketing' },
  { id: 'ecommerce', name: 'Ecommerce', phone: '+91 63597 50000', topics: 'Online stores, Shopify, WooCommerce, Magento' },
  { id: 'saas', name: 'Products', phone: '+91 63598 50000', topics: 'Product demos and implementations' },
  { id: 'sales', name: 'Sales & Public Relations', phone: '+91 63599 50000', topics: 'New business, partnerships, media' },
  { id: 'hr', name: 'Human Relationship (HR)', phone: '+91 70263 50000', topics: 'Careers and internships' },
  { id: 'influencers', name: 'Influencers Marketing', phone: '+91 70264 50000', topics: 'Influencer campaigns and creator partnerships' },
  { id: 'developers', name: 'Developers Team', phone: '+91 70265 50000', topics: 'Technical integrations and APIs' },
  { id: 'accounts', name: 'Accounts', phone: '+91 75748 50000', topics: 'Billing, invoices, payments' },
  { id: 'support', name: 'Projects Support', phone: '+91 72783 50000', topics: 'Support for live projects' },
  { id: 'photography', name: 'Photography', phone: '+91 83968 50000', topics: 'Photo, video and drone shoots' },
];

/**
 * Careers application (/careers/#apply). The applicant's phone number is verified with the same
 * WhatsApp OTP as the contact form, then public/api/careers.php emails the application, CV
 * attached, to `careers_mail_to` (compubrain-config.php). The server repeats every check below.
 */
export const careers = {
  endpoint: withBase('/api/careers.php'),
  email: 'info@compubrain.com',
  /** "Department you are interested in" — the order shown in the dropdown */
  departments: [
    'Internship Program',
    'Sales & Marketing',
    'Management',
    'Engineering',
    'Branding',
    'Design & Production',
    'Photo/Videography',
    'Content Production',
    'Search & Performance',
    'Client Communication',
    'Analyst',
    'Human Resource',
    'Video Production',
    'Network Administration',
    'Finance & Accounts',
  ],
  /** CV: PDF, Word or image, up to resumeMaxMb (keep in sync with careers.php) */
  resumeAccept: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
  resumeTypes: ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'],
  resumeMaxMb: 5,
};

/**
 * Contact form: mobile numbers are verified with a WhatsApp OTP (Interakt template "otp_verification")
 * before the enquiry is emailed to the inbox. The endpoint is public/api/contact.php (PHP); the API key
 * lives in compubrain-config.php above the web root, never in the website code.
 */
/** Google reCAPTCHA v3 on the contact and careers forms. Public key only: the secret is server-side (compubrain-config.php). */
export const recaptcha = {
  siteKey: '6LfrDbgZAAAAAELYxafcuzlkgVKBiKYE0X-ehR2l',
};

export const contactForm = {
  endpoint: withBase('/api/contact.php'),
  defaultCountryCode: '+91',
  otpLength: 6,
};

export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;
export const waHref = (phone: string, text?: string) =>
  `https://wa.me/${phone.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const socials = [
  { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/company/compubrain' },
  { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/compubrain/' },
  { id: 'x', label: 'X (Twitter)', url: 'https://twitter.com/compubrain' },
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/CompuBrain' },
  { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@compu-brain' },
  { id: 'threads', label: 'Threads', url: 'https://www.threads.net/@compubrain' },
] as const;

export const partners = ['Meta', 'AWS', 'Microsoft', 'Google', 'GoDaddy'] as const;

export const values = [
  { title: 'Client Value Creation', text: "Improve clients' business performance, build long-term relationships and focus on execution excellence." },
  { title: 'Integrity', text: 'Build trust through responsibility, ethical conduct and honest, open discussion.' },
  { title: 'E-Network', text: 'Mobilise the team to deliver services to clients anywhere in the world.' },
  { title: 'Stewardship', text: 'Build a lasting heritage; mentor, train and develop skills; meet commitments on quality, quantity and response time.' },
  { title: 'Best People', text: 'Give clients access to top talent, delivered with enthusiasm.' },
  { title: 'Respect for the Individual', text: 'Value diversity and inclusion, and treat people the way you would want to be treated.' },
] as const;

export const yearlyThemes = [
  ['2014', 'Simplify. Expand.'],
  ['2015', 'Organize. Transform.'],
  ['2016', 'Enhance. Amplify.'],
  ['2017', 'Influence. Emerge.'],
  ['2018', 'Measure. Precede.'],
  ['2019', 'Invest. Multiply.'],
  ['2020', 'Accrue. Foster.'],
  ['2021', 'Regularize. Federate.'],
  ['2022', 'Cumulate. Elevate.'],
  ['2023', 'Educate. Enable.'],
  ['2024', 'Inspire. Propel.'],
  ['2025', 'Exemplify. Proliferate.'],
  ['2026', 'Transcend. Command.'],
  ['2027', 'Cognify. Automate.'],
] as const;

/** Testimonials published verbatim on the compubrain.com homepage. */
export const testimonials = [
  {
    name: 'Dushyant Goswami',
    role: 'Managing Director',
    organization: 'Suvidha Projects',
    image: 'person-dushyant-goswami',
    quote:
      'I have known Bijoy for more than 8 years now and have been associated with CompuBrain Private Limited since then. I sometimes fall short of words to describe how technocrat Bijoy himself is which reflects the same in his entire team and in their products that they offer. The team has always been by our side at any given point of the time to resolve our needs and issues for which we have high regards for them.',
  },
  {
    name: 'Khushboo Chandrakant Doshi',
    role: 'Managing Director',
    organization: 'Rajoo Engineers Limited',
    image: 'person-khushboo-doshi',
    quote:
      'CompuBrain Private Limited stands out for their results-driven strategies and exceptional customer service. Working with them not only boosted our conversion rates but also made the journey toward digital success truly rewarding.',
  },
] as const;

/** Patrons shown in the Brand Profile and clients named on compubrain.com. */
export const clientLogos = [
  'Zydus Lifesciences',
  'The Arvind Store',
  'Gujarat Cyber Crime',
  'Adani',
  'Piramal',
  'Standard Chartered',
  'Disney+ Hotstar',
  'Future Group',
  'Balaji Wafers',
  'Mamata Group',
  'Sun Builders',
  'Rajoo Engineers',
  'Patang Hotel',
  'KBG Club',
  'Suvidha Projects',
  'Arvind SmartSpaces',
] as const;
