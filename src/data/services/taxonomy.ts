/**
 * The nine CompuBrain service categories and their subcategories, in the approved order and wording.
 * This is the navigation layer used by the Services page and the Services mega-menu.
 *
 * Every subcategory links to its own landing page (/services/<slug>/), so each card on the Services
 * page opens a dedicated page. Landing pages, URLs and redirects are defined in ./catalog.ts.
 */
export interface TaxLink {
  label: string;
  href: string;
  /** false: shown on the Services page and category pages but not in the mega-menu (keeps the menu as approved) */
  menu?: boolean;
}

export interface TaxGroup extends TaxLink {
  items: TaxLink[];
}

export interface ServiceCategory {
  slug: string;
  name: string;
  href: string;
  summary: string;
  /** flat subcategories (all categories except Branding) */
  items: TaxLink[];
  /** grouped subcategories (Branding) */
  groups?: TaxGroup[];
}

const page = (slug: string) => `/services/${slug}/`;
const caps = (slug: string) => `/services/${slug}/#capabilities`;
/** [label, page slug] pairs → links to each sub-service's own page */
const pages = (pairs: [string, string][]) => pairs.map(([label, slug]) => ({ label, href: page(slug) }));

export const serviceCategories: ServiceCategory[] = [
  {
    slug: 'consulting',
    name: 'Consulting',
    href: page('technology-consultancy'),
    summary:
      'Independent advice on technology, applications, data, digital marketing, e-commerce, brand, IT infrastructure and cyber security — from assessment to roadmap to rollout.',
    items: pages([
      ['Technology Consulting', 'technology-consulting'],
      ['Application Consulting', 'application-consulting'],
      ['Data Consulting', 'data-consulting'],
      ['Digital Marketing Consulting', 'digital-marketing-consulting'],
      ['Social Media Consulting', 'social-media-consulting'],
      ['eCommerce Consulting', 'ecommerce-consulting'],
      ['Search Marketing Consulting', 'search-marketing-consulting'],
      ['Website Consulting', 'website-consulting'],
      ['Brand Consulting', 'brand-consulting'],
      ['IT Infrastructure Consulting', 'it-infrastructure-consulting'],
      ['Cyber Security Consulting', 'cyber-security-consulting'],
    ]),
  },
  {
    slug: 'domain-hosting',
    name: 'Domain Keeping & Hosting Services',
    href: page('domain-hosting-services'),
    summary:
      'Domain registration, premium domains, SSL, shared, VPS, dedicated and AWS hosting, and business email — 18,000+ domains kept and hosted.',
    items: [
      { label: 'Domain Registration', href: page('domain-registration') },
      { label: 'Premium Domain Buying', href: page('premium-domain-buying') },
      { label: 'IPP Domain Registration', href: page('ipp-domain-registration') },
      { label: 'Search Name Domain Registration', href: page('search-name-domain-registration') },
      { label: 'Domain Broker Service', href: page('domain-broker-service') },
      { label: 'Domain Investing', href: page('domain-investing') },
      { label: 'SSL Certificates', href: page('ssl-certificates') },
      { label: 'Shared Hosting', href: page('shared-hosting') },
      { label: 'Dedicated Hosting', href: page('dedicated-hosting') },
      { label: 'VPS Hosting', href: page('vps-hosting') },
      { label: 'AWS Hosting', href: page('aws-hosting') },
      { label: 'Email Hosting & Management', href: page('email-hosting') },
    ],
  },
  {
    slug: 'website-development',
    name: 'Website Designing & Development',
    href: page('website-development'),
    summary:
      'HTML and mobile-first websites, CMS builds, e-commerce stores, landing pages, custom web apps, APIs and maintenance — 10,500+ websites developed and published.',
    items: [
      { label: 'HTML Websites', href: page('static-website-development') },
      { label: 'Mobile First Websites', href: page('mobile-first-website-design') },
      { label: 'Microsites & Landing Pages', href: page('landing-page-development') },
      { label: 'Content Management Systems', href: page('cms-development') },
      { label: 'eCommerce Development', href: page('ecommerce-website-development') },
      { label: 'eCommerce Maintenance Services', href: page('ecommerce-maintenance') },
      { label: 'Custom Web Development', href: page('custom-web-development') },
      { label: 'Website Repairs & Services', href: page('website-repairs') },
      { label: 'Website Maintenance', href: page('website-maintenance') },
      { label: 'Blog Sites', href: page('blog-website-development') },
      { label: 'API Services', href: page('api-development-integration') },
    ],
  },
  {
    slug: 'performance-marketing',
    name: 'Performance Marketing',
    href: page('performance-marketing'),
    summary:
      'Google, YouTube and Meta advertising paid against outcomes — leads, sales and conversions — with measurable reporting.',
    items: [
      { label: 'Google Ads', href: page('google-ads') },
      { label: 'Search Ads', href: page('search-ads') },
      { label: 'Display Ads', href: page('display-ads') },
      { label: 'YouTube Ads', href: page('youtube-ads') },
      { label: 'Meta Ads', href: page('meta-ads') },
      { label: 'Lead Generation', href: page('lead-generation') },
      { label: 'Video Ads', href: page('video-ads') },
      { label: 'Page Promotion', href: page('page-promotion') },
      { label: 'Post Promotion', href: page('post-promotion') },
      { label: 'Remarketing Ads', href: page('remarketing-ads'), menu: false },
    ],
  },
  {
    slug: 'search-engine-marketing',
    name: 'Search Engine Marketing',
    href: page('search-engine-marketing'),
    summary:
      'Search visibility that compounds: SEO, GEO and AEO for AI search, Google Business listings, online reputation, directory listings and content that answers what customers search for.',
    items: [
      { label: 'Search Engine Optimization', href: page('seo-services') },
      { label: 'Google Business Listing', href: page('google-business-profile') },
      { label: 'Online Reputation Management', href: page('online-reputation-management') },
      { label: 'Directory Listing', href: page('directory-listing') },
      { label: 'Content Marketing', href: page('content-marketing') },
      { label: 'Generative Engine Optimization (GEO)', href: page('generative-engine-optimization') },
      { label: 'Answer Engine Optimization (AEO)', href: page('answer-engine-optimization') },
      { label: 'On-page & Off-page Optimization', href: page('on-page-off-page-seo'), menu: false },
    ],
  },
  {
    slug: 'branding',
    name: 'Branding Services',
    href: page('branding'),
    summary:
      'Naming, writing, design, photography and videography from one team — the brand and every asset that carries it, online and offline.',
    items: [],
    groups: [
      {
        label: 'Naming Services',
        href: page('naming'),
        items: pages([
          ['Brand Naming', 'naming'],
          ['Product Naming', 'product-naming'],
          ['Service Naming', 'service-naming'],
          ['Project Naming', 'project-naming'],
          ['Campaign Naming', 'campaign-naming'],
        ]),
      },
      {
        label: 'Writing Services',
        href: caps('branding'),
        items: pages([
          ['Company Profile Writing', 'company-profile-writing'],
          ['Product Writing', 'product-writing'],
          ['Service Writing', 'service-writing'],
          ['Blog Writing', 'blog-writing'],
          ['Newsletter Writing', 'newsletter-writing'],
        ]),
      },
      {
        label: 'Designing Services',
        href: caps('branding'),
        items: pages([
          ['Logo Design', 'logo-design'],
          ['Brand Manual Design', 'brand-book'],
          ['Stationery Design', 'stationery-design'],
          ['Online Advertising Design', 'online-advertising-design'],
          ['Offline Advertising Design', 'offline-advertising-design'],
          ['Newsletter Design', 'newsletter-design'],
          ['Stall Design', 'stall-design'],
          ['Instore Design', 'instore-design'],
          ['Brochure Design', 'brochure-design'],
          ['Catalogue Design', 'catalogue-design'],
        ]),
      },
      {
        label: 'Photography Services',
        href: page('photography-videography'),
        items: pages([
          ['Product Photoshoot', 'product-photography'],
          ['Infrastructure Photoshoot', 'infrastructure-photoshoot'],
          ['Team Photoshoot', 'team-photoshoot'],
          ['Ad Shoot', 'ad-shoot'],
          ['360° Photoshoot', '360-photoshoot'],
        ]),
      },
      {
        label: 'Videography Services',
        href: page('photography-videography'),
        items: pages([
          ['Product Videography', 'product-videography'],
          ['Infrastructure Videography', 'infrastructure-videography'],
          ['Corporate Films', 'corporate-ad-films'],
          ['Video Ad Films', 'video-ad-films'],
          ['Reel Shoot', 'reel-shoot'],
          ['Drone Shoot', 'drone-photography'],
          ['360° Drone Shoot', '360-drone-shoot'],
        ]),
      },
    ],
  },
  {
    slug: 'social-media-marketing',
    name: 'Social Media Marketing',
    href: page('social-media-marketing'),
    summary:
      'Page and profile management, campaigns, influencers, ads and listening across Facebook, Instagram, YouTube, Pinterest and X — 300+ social accounts managed.',
    items: [
      ...pages([
        ['Page & Profile Creation & Maintenance', 'page-profile-creation'],
        ['Campaign Writing & Designing', 'campaign-writing-designing'],
        ['Facebook Marketing', 'facebook-marketing'],
        ['Instagram Marketing', 'instagram-marketing'],
        ['YouTube Marketing', 'youtube-marketing'],
        ['Pinterest Marketing', 'pinterest-marketing'],
        ['Twitter Marketing', 'twitter-marketing'],
        ['Page Management Services', 'page-management'],
        ['Profile Management Services', 'profile-management'],
        ['Influencer Marketing', 'influencer-marketing'],
        ['Social Media Advertising', 'social-media-advertising'],
        ['Social Media Listening', 'social-media-listening'],
        ['Yearly Retainership', 'yearly-retainership'],
      ]),
      { label: 'Social Commerce', href: page('social-commerce'), menu: false },
    ],
  },
  {
    slug: 'broadcasting',
    name: 'Broadcasting Services',
    href: page('broadcasting-services'),
    summary: 'WhatsApp, bulk email and SMS campaigns, delivered on CompuBrain’s own NetworkKing and Cortal platforms.',
    items: pages([
      ['WhatsApp', 'whatsapp-marketing'],
      ['Email', 'email-marketing'],
      ['SMS', 'sms-marketing'],
    ]),
  },
  {
    slug: 'resource-hiring',
    name: 'Resource Hiring',
    href: page('resource-hiring'),
    summary:
      'Dedicated developers, content writers, graphic designers and SEO, IT and social media specialists working as an extension of your team.',
    items: pages([
      ['Developers', 'hire-developers'],
      ['Content Writers', 'hire-content-writers'],
      ['Graphic Designers', 'hire-graphic-designers'],
      ['SEO Specialists', 'hire-seo-specialists'],
      ['IT Specialists', 'hire-it-specialists'],
      ['Social Media Specialists', 'hire-social-media-specialists'],
    ]),
  },
];

/** Every subcategory of a category, flattened (Branding: group items, not group headings). */
export const categoryItems = (c: ServiceCategory) => (c.groups ? c.groups.flatMap((g) => g.items) : c.items);
