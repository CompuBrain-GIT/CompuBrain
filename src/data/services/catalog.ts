import type { ServiceEntry } from '@/types/content';

/**
 * Every service category and subcategory discovered on compubrain.com/services.html,
 * the Brand Profile (p4–p13) and the /knowledge taxonomy.
 * `hasPage: true` → dedicated landing page at /services/<slug>/.
 * `hasPage: false` → listed and searchable; links to the parent page's capabilities section.
 */
const core = (e: Omit<ServiceEntry, 'kind' | 'parent' | 'hasPage'>): ServiceEntry => ({
  ...e,
  kind: 'core',
  parent: e.slug,
  hasPage: true,
});
const sub = (parent: string, e: Omit<ServiceEntry, 'kind' | 'parent'>): ServiceEntry => ({ ...e, kind: 'sub', parent });

export const coreServices: ServiceEntry[] = [
  core({
    slug: 'technology-consultancy',
    name: 'Technology Consultancy',
    summary: 'Independent advice on technology, digital, e-commerce, search, brand and IT infrastructure — from assessment to roadmap to rollout.',
    tags: ['Technology Consulting', 'Digital Marketing Consulting', 'Social Media Consulting', 'Ecommerce Consulting', 'Search Marketing Consulting', 'Website Consulting', 'Brand Consulting', 'IT Infrastructure Consulting', 'AI Consulting'],
    visual: { tone: 'ink' },
    legacy: ['/technology-consultancy.html'],
  }),
  core({
    slug: 'domain-hosting-services',
    name: 'Domain Keeping & Hosting',
    summary: 'Domain registration, premium domains, SSL, AWS, VPS and dedicated hosting, and business email — 18,000+ domains kept and hosted.',
    tags: ['Domain Registration', 'Premium Domain Buying', 'Domain Broker Services', 'SSL Certificates', 'Dedicated Hosting', 'AWS Hosting', 'VPS Hosting', 'Email Hosting & Management'],
    visual: { tone: 'navy' },
    legacy: ['/domain-keeping-and-hosting-services.html'],
  }),
  core({
    slug: 'website-development',
    name: 'Website Design & Development',
    summary: 'Websites, e-commerce stores, CMS builds, landing pages, APIs and maintenance — 10,500+ websites developed and published.',
    tags: ['HTML Website', 'Static Website', 'Dynamic Website', 'Mobile First Website', 'Mobile Website', 'Microsites & Landing Pages', 'Content Management Systems', 'Ecommerce Websites', 'Custom Web Development', 'Website Maintenance', 'API Services'],
    visual: { tone: 'sand' },
    legacy: ['/website-designing-and-development.html'],
  }),
  core({
    slug: 'performance-marketing',
    name: 'Performance Marketing',
    summary: 'Google and Meta advertising paid against outcomes — leads, sales and conversions — with measurable reporting.',
    tags: ['Meta Ads', 'Lead Generation', 'Video Ads', 'Page Promotion', 'Post Promotion', 'Google Ads', 'Search Ads', 'Display Ads', 'YouTube Ads', 'Remarketing Ads'],
    visual: { tone: 'stone' },
    legacy: ['/performance-marketing.html'],
  }),
  core({
    slug: 'search-engine-marketing',
    name: 'Search Engine Marketing (SEM)',
    summary: 'Paid search on a pay-per-click model with keyword strategy, A/B-tested ad copy and conversion tracking.',
    tags: ['Google Search Ads', 'PPC Management', 'Keyword Research', 'A/B Testing', 'Bing Ads', 'Conversion Tracking'],
    visual: { tone: 'white' },
    legacy: ['/search-engine-marketing.html'],
  }),
  core({
    slug: 'seo-services',
    name: 'Search Engine Optimization (SEO)',
    summary: 'On-page and off-page SEO, Google Business Profile, reputation management, directory listings, content and Answer Engine Optimization.',
    tags: ['On-page Optimization', 'Off-page Optimization', 'Google Business Listing', 'Online Reputation Management', 'Directory Listing', 'Content Marketing', 'Answer Engine Optimization', 'Generative Engine Optimization', 'Local SEO', 'Technical SEO'],
    visual: { tone: 'white' },
    legacy: [],
  }),
  core({
    slug: 'branding',
    name: 'Branding Services',
    summary: 'Naming, brand books, identity design, writing, packaging and print — brand strategy carried across every touchpoint.',
    tags: ['Branding', 'Naming', 'Brand Book', 'Writing', 'Designing', 'Packaging', 'Printing', 'Brand Strategy', 'Logo Design'],
    visual: { tone: 'orange' },
    legacy: ['/branding-services.html'],
  }),
  core({
    slug: 'photography-videography',
    name: 'Photography & Videography',
    summary: 'Product, infrastructure, team and ad shoots, 360° drone imagery, corporate films, ad films and reels.',
    tags: ['Product Photoshoot', 'Infrastructure Photoshoot', 'Team Photoshoot', 'Ad Shoot', '360° Drone Photography', 'Product Videography', 'Infrastructure Videography', 'Corporate Films', 'Video Ad Films', 'Reel Shoot', '360° Drone Videography'],
    visual: { tone: 'ink' },
    legacy: ['/products/photography/'],
  }),
  core({
    slug: 'social-media-marketing',
    name: 'Social Media Marketing',
    summary: 'Strategy, content, page management, influencers, ads, listening and social commerce — 300+ social accounts managed.',
    tags: ['Page/Profile Creation & Maintenance', 'Campaign Writing & Designing', 'Facebook Marketing', 'Instagram Marketing', 'YouTube Marketing', 'Pinterest Marketing', 'Twitter/X Marketing', 'Page Management', 'Profile Management', 'Influencer Marketing', 'Social Media Advertising', 'Social Media Listening', 'Social Commerce'],
    visual: { tone: 'orange' },
    legacy: ['/social-media-marketing.html'],
  }),
  core({
    slug: 'broadcasting-services',
    name: 'Broadcasting Services',
    summary: 'WhatsApp for Business, bulk email and SMS campaigns, delivered on CompuBrain’s own NetworkKing and Cortal platforms.',
    tags: ['WhatsApp for Business', 'WhatsApp Business API', 'Email Marketing', 'SMS Marketing', 'Bulk Messaging', 'WhatsApp Chatbots'],
    visual: { tone: 'green' },
    legacy: [],
  }),
  core({
    slug: 'resource-hiring',
    name: 'Resource Hiring',
    summary: 'Dedicated developers, designers, writers, SEO, IT, social media specialists and photographers working as an extension of your team.',
    tags: ['Developers', 'Content Writers', 'Graphic Designers', 'SEO Specialists', 'IT Specialists', 'Social Media Specialists', 'Photographers'],
    visual: { tone: 'sage' },
    legacy: [],
  }),
];

export const subServices: ServiceEntry[] = [
  // Domain & hosting
  sub('domain-hosting-services', { slug: 'domain-registration', name: 'Domain Registration', hasPage: true, summary: 'Choose, register, protect, renew and transfer domains across .com, .in, .org, .co, .shop, .tech and more.', tags: ['Domain transfer', 'WHOIS privacy', 'Auto-renewal', 'DNS'], visual: { tone: 'navy' }, legacy: ['/domain-registration.html'] }),
  sub('domain-hosting-services', { slug: 'premium-domain-buying', name: 'Premium Domain Buying', hasPage: true, summary: 'Acquire short, brandable, keyword-rich domains with history checks and negotiation support.', tags: ['Domain brokerage', 'Domain negotiation', 'Branded domains', 'Domain history check'], visual: { tone: 'yellow' }, legacy: ['/premium-domain-buying.html'] }),
  sub('domain-hosting-services', { slug: 'ssl-certificates', name: 'SSL Certificates', hasPage: true, summary: 'Supply and installation of DV, OV, EV and wildcard SSL certificates.', tags: ['DV SSL', 'OV SSL', 'EV SSL', 'Wildcard SSL', 'HTTPS'], visual: { tone: 'stone' }, legacy: ['/ssl-certificate.html'] }),
  sub('domain-hosting-services', { slug: 'aws-hosting', name: 'AWS Hosting', hasPage: true, summary: 'Set-up, migration and management on EC2, Lightsail, S3, Elastic Beanstalk and Amplify.', tags: ['Amazon EC2', 'Lightsail', 'S3', 'Cloud migration'], visual: { tone: 'ink' }, legacy: ['/aws-hosting.html'] }),
  sub('domain-hosting-services', { slug: 'vps-hosting', name: 'VPS Hosting', hasPage: true, summary: 'Isolated Linux or Windows virtual private servers with managed options.', tags: ['Linux VPS', 'Windows VPS', 'Managed VPS'], visual: { tone: 'sand' }, legacy: ['/vps-hosting.html'] }),
  sub('domain-hosting-services', { slug: 'dedicated-hosting', name: 'Dedicated Hosting', hasPage: true, summary: 'A whole physical server with root access, custom firewalls and optional management.', tags: ['Dedicated server', 'Root access', 'Managed server'], visual: { tone: 'navy' }, legacy: ['/dedicated-hosting.html'] }),
  sub('domain-hosting-services', { slug: 'email-hosting', name: 'Email Hosting & Management', hasPage: true, summary: 'Custom-domain business email on Google Workspace, Microsoft 365 or managed mail servers.', tags: ['Google Workspace', 'Microsoft 365', 'Business email', 'Spam filtering'], visual: { tone: 'white' }, legacy: ['/email-hosting-and-management.html'] }),

  // Website
  sub('website-development', { slug: 'ecommerce-website-development', name: 'Ecommerce Websites', hasPage: true, summary: 'Online stores on Shopify, WooCommerce and Magento with payments, social integration and maintenance.', tags: ['Shopify', 'WooCommerce', 'Magento', 'Payment gateway integration'], visual: { tone: 'sand' }, legacy: ['/ecommerce-websites.html'] }),
  sub('website-development', { slug: 'cms-development', name: 'Content Management Systems', hasPage: true, summary: 'WordPress, Drupal, Joomla, Magento, Shopify and headless CMS builds your team can update.', tags: ['WordPress', 'Drupal', 'Joomla', 'Headless CMS', 'Intranet CMS'], visual: { tone: 'stone' }, legacy: ['/cms.html'] }),
  sub('website-development', { slug: 'custom-web-development', name: 'Custom Web Development', hasPage: true, summary: 'Bespoke web applications on React, Node.js, Laravel and Django for workflows off-the-shelf tools cannot handle.', tags: ['React', 'Node.js', 'Laravel', 'Django', 'Web applications'], visual: { tone: 'ink' }, legacy: ['/custom-website-development.html'] }),
  sub('website-development', { slug: 'mobile-first-website-design', name: 'Mobile First Website', hasPage: true, summary: 'Websites designed for the phone first, then scaled up to tablet and desktop.', tags: ['Responsive design', 'Mobile UX', 'Core Web Vitals'], visual: { tone: 'white' }, legacy: ['/mobile-first-website.html', '/mobile-website.html'] }),
  sub('website-development', { slug: 'static-website-development', name: 'Static Website', hasPage: true, summary: 'Fast, secure static and HTML websites, including static-site generators such as Hugo, Jekyll and Gatsby.', tags: ['HTML5 website', 'Hugo', 'Jekyll', 'Gatsby'], visual: { tone: 'sage' }, legacy: ['/static-website.html', '/html-website.html'] }),
  sub('website-development', { slug: 'landing-page-development', name: 'Microsites & Landing Pages', hasPage: true, summary: 'Campaign landing pages and microsites built to convert paid and organic traffic.', tags: ['Landing pages', 'Microsites', 'Conversion optimisation'], visual: { tone: 'orange' }, legacy: ['/microsites-and-landing-pages.html'] }),
  sub('website-development', { slug: 'api-development-integration', name: 'API Services', hasPage: true, summary: 'Custom APIs and third-party integrations — payments, maps, social — in REST, SOAP and GraphQL.', tags: ['REST API', 'GraphQL', 'SOAP', 'Payment gateway API', 'Integrations'], visual: { tone: 'navy' }, legacy: ['/api-services.html'] }),
  sub('website-development', { slug: 'website-maintenance', name: 'Website Repairs & Maintenance', hasPage: true, summary: 'Updates, bug fixes, security monitoring, backups and CMS/plugin upkeep for live websites.', tags: ['Website support', 'Security updates', 'Backups', 'Bug fixes'], visual: { tone: 'stone' }, legacy: ['/website-maintenance-services.html'] }),
  sub('website-development', { slug: 'website-development#capabilities', name: 'Dynamic Website', hasPage: false, summary: 'Database-driven websites whose content updates from a CMS or application.', tags: ['PHP', 'Database-driven'], visual: { tone: 'sand' }, legacy: ['/dynamic-website.html'] }),

  // Performance marketing
  sub('performance-marketing', { slug: 'meta-ads', name: 'Meta Ads', hasPage: true, summary: 'Facebook and Instagram campaigns for leads, video views, page and post promotion.', tags: ['Facebook Ads', 'Instagram Ads', 'Lead Ads', 'Meta Pixel', 'Lookalike audiences'], visual: { tone: 'navy' }, legacy: ['/meta-ads.html'] }),
  sub('performance-marketing', { slug: 'google-ads', name: 'Google Ads', hasPage: true, summary: 'Search, Display, YouTube, Shopping and Remarketing campaigns managed for conversions.', tags: ['Search Ads', 'Display Ads', 'YouTube Ads', 'Shopping Ads'], visual: { tone: 'white' }, legacy: ['/google-ads.html'] }),
  sub('performance-marketing', { slug: 'lead-generation', name: 'Lead Generation', hasPage: true, summary: 'Paid lead campaigns on Meta and Google that feed straight into your sales pipeline.', tags: ['Lead ads', 'Lead forms', 'DigiDend integration', 'Cost per lead'], visual: { tone: 'orange' }, legacy: ['/lead-generation.html'] }),
  sub('performance-marketing', { slug: 'remarketing-ads', name: 'Remarketing Ads', hasPage: true, summary: 'Re-engage visitors who left without converting, across Google and Meta.', tags: ['Retargeting', 'Audience lists', 'Frequency capping'], visual: { tone: 'stone' }, legacy: ['/remarketing-ads.html'] }),
  sub('performance-marketing', { slug: 'video-ads', name: 'Video Ads', hasPage: true, summary: 'In-stream, bumper, Reels and social video campaigns with creative produced in-house.', tags: ['YouTube in-stream', 'Bumper ads', 'Reels ads', 'OTT'], visual: { tone: 'ink' }, legacy: ['/video-ads.html'] }),

  // SEM
  sub('search-engine-marketing', { slug: 'generative-engine-optimization', name: 'Generative Engine Optimization (GEO)', hasPage: true, summary: 'Make your brand visible, accurate and cited in ChatGPT, Gemini, Claude, Perplexity and Copilot answers.', tags: ['GEO', 'AI visibility', 'LLM citations', 'Entity consistency'], visual: { tone: 'navy' }, legacy: [] }),
  sub('search-engine-marketing', { slug: 'answer-engine-optimization', name: 'Answer Engine Optimization (AEO)', hasPage: true, summary: 'Be the direct answer in featured snippets, Google AI Overviews and voice search.', tags: ['AEO', 'Featured snippets', 'AI Overviews', 'Voice search', 'FAQ schema'], visual: { tone: 'ink' }, legacy: ['/answer-engine-optimization.html'] }),
  sub('search-engine-marketing', { slug: 'search-engine-marketing#capabilities', name: 'Google Search Ads (PPC)', hasPage: false, summary: 'Keyword-targeted pay-per-click ads on Google Search.', tags: ['PPC', 'Keyword bidding'], visual: { tone: 'white' } }),

  // SEO
  sub('seo-services', { slug: 'on-page-off-page-seo', name: 'On-page & Off-page Optimization', hasPage: true, summary: 'Technical and content fixes on your site, plus authority building off it.', tags: ['Technical SEO', 'Backlinks', 'Keyword research', 'Site speed'], visual: { tone: 'stone' }, legacy: ['/on-page-and-off-page-optimization.html'] }),
  sub('seo-services', { slug: 'google-business-profile', name: 'Google Business Listing', hasPage: true, summary: 'Set-up and optimisation of Google Business Profile for Maps and local search.', tags: ['Google Maps', 'Local SEO', 'Reviews', 'Local pack'], visual: { tone: 'white' }, legacy: ['/google-business-listing.html'] }),
  sub('seo-services', { slug: 'online-reputation-management', name: 'Online Reputation Management', hasPage: true, summary: 'Monitor and influence what people see about your brand in search, reviews and social.', tags: ['ORM', 'Review management', 'Brand monitoring'], visual: { tone: 'sand' }, legacy: ['/online-reputation-management.html'] }),

  // Branding
  sub('branding', { slug: 'naming', name: 'Naming', hasPage: true, summary: 'Company and product names checked for domains, trademarks and cross-cultural meaning.', tags: ['Brand naming', 'Product naming', 'Trademark check', 'Domain check'], visual: { tone: 'orange' }, legacy: ['/naming.html'] }),
  sub('branding', { slug: 'brand-book', name: 'Brand Book', hasPage: true, summary: 'Brand guidelines covering story, logo rules, colour, typography, tone and do’s and don’ts.', tags: ['Brand guidelines', 'Style guide', 'Visual identity'], visual: { tone: 'ink' }, legacy: ['/brand-book.html'] }),
  sub('branding', { slug: 'branding#capabilities', name: 'Writing', hasPage: false, summary: 'Brand copy, taglines, company profiles and website content.', tags: ['Copywriting', 'Company profile writing'], visual: { tone: 'sand' }, legacy: ['/writing.html'] }),
  sub('branding', { slug: 'branding#capabilities', name: 'Designing', hasPage: false, summary: 'Logos, brochures, catalogues, banners and campaign creative.', tags: ['Logo design', 'Brochure design'], visual: { tone: 'stone' }, legacy: ['/designing.html'] }),
  sub('branding', { slug: 'branding#capabilities', name: 'Packaging', hasPage: false, summary: 'Packaging design that carries the brand system onto the shelf.', tags: ['Packaging design', 'Label design'], visual: { tone: 'sand' }, legacy: ['/packaging.html'] }),
  sub('branding', { slug: 'branding#capabilities', name: 'Printing', hasPage: false, summary: 'Print production for brand collateral.', tags: ['Print collateral', 'Stationery'], visual: { tone: 'stone' }, legacy: ['/printing.html'] }),

  // Photo & video
  sub('photography-videography', { slug: 'product-photography', name: 'Product Photoshoot', hasPage: true, summary: 'Studio and lifestyle product photography with retouching for e-commerce and catalogues.', tags: ['E-commerce photography', 'Catalogue shoots', 'Jewellery', 'Food', 'Fashion'], visual: { tone: 'sand' }, legacy: ['/product-photoshoot.html', '/products/photography/ecommerce.html', '/products/photography/jewellery.html', '/products/photography/food.html', '/products/photography/garments.html', '/products/photography/FashionModels.html', '/products/photography/hospitality.html'] }),
  sub('photography-videography', { slug: 'drone-photography', name: '360° Drone Photography', hasPage: true, summary: 'Aerial photos, 360° panoramas and virtual tours, typically delivered in 24–48 hours.', tags: ['Aerial photography', 'Virtual tours', '360° panorama', 'Drone videography'], visual: { tone: 'ink', image: 'svc-drone' }, legacy: ['/360-drone-photography.html'] }),
  sub('photography-videography', { slug: 'corporate-ad-films', name: 'Corporate & Ad Films', hasPage: true, summary: 'Corporate films, video ad films and reels from concept and script to edit and distribution.', tags: ['Corporate film', 'Ad film', 'Reels', 'Product videos'], visual: { tone: 'stone' }, legacy: ['/corporate-and-ad-films.html'] }),

  // Social media
  sub('social-media-marketing', { slug: 'page-management', name: 'Page Management', hasPage: true, summary: 'Content calendars, posting, engagement and monthly analytics across your social profiles.', tags: ['Content calendar', 'Community management', 'Profile management', 'Facebook', 'Instagram', 'LinkedIn'], visual: { tone: 'sand' }, legacy: ['/page-management-services.html'] }),
  sub('social-media-marketing', { slug: 'influencer-marketing', name: 'Influencer Marketing', hasPage: true, summary: 'Find, brief and track creators — sponsored posts, gifting, affiliates and ambassadors.', tags: ['Creator partnerships', 'Brand ambassadors', 'Instagram influencers'], visual: { tone: 'orange' }, legacy: ['/influencer-marketing.html'] }),
  sub('social-media-marketing', { slug: 'social-media-listening', name: 'Social Media Listening', hasPage: true, summary: 'Real-time tracking of brand mentions, sentiment and trends with weekly or monthly reports.', tags: ['Sentiment analysis', 'Brand monitoring', 'Trend tracking'], visual: { tone: 'ink' }, legacy: ['/social-media-listening.html'] }),
  sub('social-media-marketing', { slug: 'social-commerce', name: 'Social Commerce', hasPage: true, summary: 'Sell directly on Instagram Shopping, Facebook and YouTube live shopping.', tags: ['Instagram Shopping', 'Facebook Shop', 'Live shopping'], visual: { tone: 'stone' }, legacy: ['/social-commerce.html'] }),

  // Dedicated sub-service pages (one per Services-page card)
  sub('technology-consultancy', { slug: 'technology-consulting', name: 'Technology Consulting', hasPage: true, summary: 'Senior technology judgement on demand: what to build, what to buy, what to modernise and what to leave alone.', tags: ['Build vs buy', 'Platform selection', 'Modernisation', 'Cloud adoption'], visual: { tone: 'stone' }, legacy: [] }),
  sub('technology-consultancy', { slug: 'application-consulting', name: 'Application Consulting', hasPage: true, summary: 'Advice on the business applications your teams use every day: which to adopt, how to customise them, and how they should connect.', tags: ['Lead management & CRM', 'Sales ERP', 'Ticketing & customer care', 'Document automation'], visual: { tone: 'sand' }, legacy: [] }),
  sub('technology-consultancy', { slug: 'data-consulting', name: 'Data Consulting', hasPage: true, summary: 'Data strategy, tracking, reporting and dashboards so decisions rest on numbers your whole team trusts.', tags: ['Website & Google Analytics', 'Google & Meta ads', 'Lead forms & CRM', 'Sales & customer care'], visual: { tone: 'white' }, legacy: [] }),
  sub('technology-consultancy', { slug: 'digital-marketing-consulting', name: 'Digital Marketing Consulting', hasPage: true, summary: 'A clear digital marketing plan: which channels to use, how much to spend on each, and how to know it is working.', tags: ['Google Ads & YouTube', 'Meta (Facebook & Instagram)', 'Email', 'WhatsApp & SMS'], visual: { tone: 'stone' }, legacy: [] }),
  sub('technology-consultancy', { slug: 'social-media-consulting', name: 'Social Media Consulting', hasPage: true, summary: 'A social media strategy your team can run: the right platforms, a workable content operation, and a clear role for influencers and social commerce.', tags: ['Instagram & Facebook', 'LinkedIn', 'YouTube', 'Threads & X'], visual: { tone: 'sand' }, legacy: [] }),
  sub('technology-consultancy', { slug: 'ecommerce-consulting', name: 'eCommerce Consulting', hasPage: true, summary: 'Decide how to sell online before you spend: channel, platform, payments, catalogue and logistics, planned together.', tags: ['Shopify', 'WooCommerce', 'Magento', 'Marketplaces'], visual: { tone: 'white' }, legacy: [] }),
  sub('technology-consultancy', { slug: 'search-marketing-consulting', name: 'Search Marketing Consulting', hasPage: true, summary: 'Know where to invest in search: which keywords, which mix of SEO and paid search, and how to show up in AI answers.', tags: ['SEO', 'Paid search', 'Answer Engine Optimization', 'Google Business Profile'], visual: { tone: 'stone' }, legacy: [] }),
  sub('technology-consultancy', { slug: 'website-consulting', name: 'Website Consulting', hasPage: true, summary: 'Plan your website properly before anyone writes code: platform, structure, performance and measurement.', tags: ['HTML', 'CMS', 'E-commerce', 'Custom web application'], visual: { tone: 'sand' }, legacy: [] }),
  sub('technology-consultancy', { slug: 'brand-consulting', name: 'Brand Consulting', hasPage: true, summary: 'Positioning, naming and identity decisions made deliberately, so your brand stays consistent from website to packaging.', tags: ['Positioning', 'Brand architecture', 'Naming', 'Identity direction'], visual: { tone: 'white' }, legacy: [] }),
  sub('technology-consultancy', { slug: 'it-infrastructure-consulting', name: 'IT Infrastructure Consulting', hasPage: true, summary: 'Hardware, networks, servers, hosting and email planned as one dependable foundation for your business.', tags: ['Hardware & devices', 'Office networks', 'Servers & storage', 'Hosting & cloud'], visual: { tone: 'stone' }, legacy: [] }),
  sub('technology-consultancy', { slug: 'cyber-security-consulting', name: 'Cyber Security Consulting', hasPage: true, summary: 'Find and close the security gaps in your websites, hosting, email and network before someone else finds them.', tags: ['Websites & CMS', 'Hosting & servers', 'Business email', 'Office network'], visual: { tone: 'sand' }, legacy: [] }),
  sub('domain-hosting-services', { slug: 'ipp-domain-registration', name: 'IPP Domain Registration', hasPage: true, summary: 'Register the domains around your brand name — key extensions, spellings and variants — so they stay yours and nobody else can use them.', tags: ['Brand domain audit', 'Registration in your name', 'Redirects to your main site', 'Renewal tracking'], visual: { tone: 'white' }, legacy: [] }),
  sub('domain-hosting-services', { slug: 'search-name-domain-registration', name: 'Search Name Domain Registration', hasPage: true, summary: 'Tell us your business and the name you have in mind; we search what is available, shortlist the best options and register the one you choose.', tags: ['Availability search', 'Shortlist of options', 'Alternative suggestions', 'Registration of your pick'], visual: { tone: 'stone' }, legacy: [] }),
  sub('domain-hosting-services', { slug: 'domain-broker-service', name: 'Domain Broker Service', hasPage: true, summary: 'A domain broker who handles the deal for you — curated branded domains through Branding Square, discreet negotiation and a safe transfer.', tags: ['Curated branded names', 'Ownership checks', 'Discreet negotiation', 'Secure transfer'], visual: { tone: 'sand' }, legacy: [] }),
  sub('domain-hosting-services', { slug: 'domain-investing', name: 'Domain Investing', hasPage: true, summary: 'Invest in premium, memorable domain names for enhanced branding — and keep the portfolio checked, renewed and ready to use.', tags: ['Name assessment', 'History checks', 'Acquisition', 'Portfolio renewals'], visual: { tone: 'white' }, legacy: [] }),
  sub('domain-hosting-services', { slug: 'shared-hosting', name: 'Shared Hosting', hasPage: true, summary: 'Simple, secure shared hosting for small and medium websites — set up, secured and supported by the team that keeps your domain.', tags: ['Brochure and company websites', 'Portfolios and blogs', 'Small to medium sites with moderate traffic'], visual: { tone: 'stone' }, legacy: [] }),
  sub('website-development', { slug: 'ecommerce-maintenance', name: 'eCommerce Maintenance Services', hasPage: true, summary: 'Keep your online store selling: platform and plugin updates, checkout and payment checks, security, backups and catalogue support for live stores.', tags: ['Shopify', 'WooCommerce', 'Magento'], visual: { tone: 'sand' }, legacy: [] }),
  sub('website-development', { slug: 'website-repairs', name: 'Website Repairs & Services', hasPage: true, summary: 'Even well-built websites need fixing sometimes. We find what broke, fix it, and make the site work better — whoever built it.', tags: ['Broken layouts & features', 'Forms & email delivery', 'Plugin & theme conflicts', 'Hacked sites'], visual: { tone: 'white' }, legacy: [] }),
  sub('website-development', { slug: 'blog-website-development', name: 'Blog Sites', hasPage: true, summary: 'Blog sites built for reading, publishing and search — easy for your team to post to, fast on mobile and structured to be found.', tags: ['WordPress', 'Headless CMS'], visual: { tone: 'stone' }, legacy: [] }),
  sub('performance-marketing', { slug: 'search-ads', name: 'Search Ads', hasPage: true, summary: 'Search ads that put your business at the top of Google at the moment a customer types what you sell.', tags: ['Responsive search ads', 'Call-only ads', 'Dynamic search ads'], visual: { tone: 'sand' }, legacy: ['/google-search-ads.html'] }),
  sub('performance-marketing', { slug: 'display-ads', name: 'Display Ads', hasPage: true, summary: 'Visual ads that put your brand in front of the right people while they read, watch and browse across the web.', tags: ['Static banners', 'Animated ads', 'Video ads', 'Interactive ads'], visual: { tone: 'white' }, legacy: ['/display-ads.html'] }),
  sub('performance-marketing', { slug: 'youtube-ads', name: 'YouTube Ads', hasPage: true, summary: 'YouTube campaigns that reach the right viewers, then bring back the ones who showed interest.', tags: ['Skippable in-stream', 'Bumper (6 seconds)', 'Overlay & sponsored cards', 'Display beside videos'], visual: { tone: 'stone' }, legacy: ['/youtube-ads.html'] }),
  sub('performance-marketing', { slug: 'page-promotion', name: 'Page Promotion', hasPage: true, summary: 'Paid campaigns that grow your business page with real followers from the audiences you want to reach.', tags: ['Facebook pages', 'Instagram profiles', 'LinkedIn company pages'], visual: { tone: 'sand' }, legacy: ['/page-promotion.html'] }),
  sub('performance-marketing', { slug: 'post-promotion', name: 'Post Promotion', hasPage: true, summary: 'Paid boosts that take your best posts beyond your followers, to the people most likely to act on them.', tags: ['Facebook', 'Instagram', 'LinkedIn', 'YouTube'], visual: { tone: 'white' }, legacy: ['/post-promotion.html'] }),
  sub('seo-services', { slug: 'directory-listing', name: 'Directory Listing', hasPage: true, summary: 'Accurate, consistent listings on the directories your customers and search engines check, so your business is easy to find and easy to trust.', tags: ['Google Business Profile', 'Bing Places', 'Industry-specific directories'], visual: { tone: 'stone' }, legacy: ['/directory-listings.html'] }),
  sub('seo-services', { slug: 'content-marketing', name: 'Content Marketing', hasPage: true, summary: 'Useful content that answers what your customers ask, earns search visibility and builds trust before the first sales call.', tags: ['Blogs & articles', 'Guides & eBooks', 'Videos', 'Infographics'], visual: { tone: 'sand' }, legacy: ['/content-marketing.html'] }),
  sub('broadcasting-services', { slug: 'whatsapp-marketing', name: 'WhatsApp Marketing', hasPage: true, summary: 'WhatsApp campaigns that reach customers on the app they open every day, sent from CompuBrain’s own NetworkKing platform.', tags: ['NetworkKing', 'Cortal'], visual: { tone: 'white' }, legacy: [] }),
  sub('broadcasting-services', { slug: 'email-marketing', name: 'Email Marketing', hasPage: true, summary: 'Newsletters and email campaigns written, designed, sent and measured by one team on CompuBrain’s own products.', tags: ['NetworkKing', 'Cortal'], visual: { tone: 'stone' }, legacy: [] }),
  sub('broadcasting-services', { slug: 'sms-marketing', name: 'SMS Marketing', hasPage: true, summary: 'Short, timely text messages that reach any mobile phone, sent and tracked from CompuBrain’s NetworkKing platform.', tags: ['Promotional SMS', 'Transactional SMS'], visual: { tone: 'sand' }, legacy: [] }),
  sub('branding', { slug: 'product-naming', name: 'Product Naming', hasPage: true, summary: 'Names for new products, variants and product lines that fit your brand, read well on the pack and stay clear of conflicts.', tags: ['New products', 'Variants and editions', 'Product lines and ranges', 'Renamed products'], visual: { tone: 'white' }, legacy: [] }),
  sub('branding', { slug: 'service-naming', name: 'Service Naming', hasPage: true, summary: 'Names for services, packages and plans that tell buyers what they get and make your offer easy to choose.', tags: ['New services', 'Service lines', 'Packages and tiers', 'Plans and memberships'], visual: { tone: 'stone' }, legacy: [] }),
  sub('branding', { slug: 'project-naming', name: 'Project Naming', hasPage: true, summary: 'Names for residential, commercial and township projects that buyers remember, brokers repeat and hoardings carry well.', tags: ['Residential projects', 'Commercial complexes', 'Townships and schemes', 'Towers, wings and amenities'], visual: { tone: 'sand' }, legacy: [] }),
  sub('branding', { slug: 'campaign-naming', name: 'Campaign Naming', hasPage: true, summary: 'Names, hashtags and taglines for launches, offers and seasonal campaigns, built to be repeated across ads, social media and print.', tags: ['Campaign name', 'Hashtag', 'Tagline', 'Name rationale'], visual: { tone: 'white' }, legacy: [] }),
  sub('branding', { slug: 'company-profile-writing', name: 'Company Profile Writing', hasPage: true, summary: 'A company profile that explains who you are, what you do and why buyers should trust you, in plain words your team will be proud to send.', tags: ['Corporate profile', 'About Us page', 'Credentials deck copy', 'Short and long bios'], visual: { tone: 'stone' }, legacy: [] }),
  sub('branding', { slug: 'product-writing', name: 'Product Writing', hasPage: true, summary: 'Product descriptions, listings, catalogue and packaging copy that turn specifications into reasons to buy.', tags: ['Product descriptions', 'Feature bullets', 'Catalogue copy', 'Packaging and label copy'], visual: { tone: 'sand' }, legacy: [] }),
  sub('branding', { slug: 'service-writing', name: 'Service Writing', hasPage: true, summary: 'Service pages, brochures and sales copy that make an intangible offer easy to understand and easy to choose.', tags: ['Website service pages', 'Service brochures', 'Proposal and sales copy', 'Service FAQs'], visual: { tone: 'white' }, legacy: [] }),
  sub('branding', { slug: 'blog-writing', name: 'Blog Writing', hasPage: true, summary: 'Researched, well-edited blog posts in your brand voice, delivered ready to publish.', tags: ['Blog posts and articles', 'Outlines', 'Meta titles and descriptions', 'Image and link suggestions'], visual: { tone: 'stone' }, legacy: [] }),
  sub('branding', { slug: 'newsletter-writing', name: 'Newsletter Writing', hasPage: true, summary: 'Email and print newsletters that people open, read to the end and act on, written in your brand voice.', tags: ['Subject lines and preview text', 'Lead stories and updates', 'Calls to action', 'Issue plan'], visual: { tone: 'sand' }, legacy: [] }),
  sub('branding', { slug: 'logo-design', name: 'Logo Design', hasPage: true, summary: 'A logo that reads clearly at every size, from a favicon to a hoarding, and comes with the files and rules to use it properly.', tags: ['Horizontal & stacked', 'Icon / symbol', 'Single-colour & reversed'], visual: { tone: 'white' }, legacy: [] }),
  sub('branding', { slug: 'stationery-design', name: 'Stationery Design', hasPage: true, summary: 'Visiting cards, letterheads and everyday business paperwork designed as one consistent set that looks like your brand.', tags: ['Visiting cards', 'Letterheads & envelopes', 'Invoices & quotations', 'Email signatures'], visual: { tone: 'stone' }, legacy: [] }),
  sub('branding', { slug: 'online-advertising-design', name: 'Online Advertising Design', hasPage: true, summary: 'Ad creatives built to stop the scroll, say one thing clearly and fit every placement your campaign runs on.', tags: ['Display banners', 'Feed & carousel ads', 'Stories & reel covers', 'Landing-page heroes'], visual: { tone: 'sand' }, legacy: [] }),
  sub('branding', { slug: 'offline-advertising-design', name: 'Offline Advertising Design', hasPage: true, summary: 'Hoardings, print ads and outdoor creative designed to be understood in seconds and reproduced sharply at any size.', tags: ['Hoardings & billboards', 'Unipoles & bus shelters', 'Banners & flex'], visual: { tone: 'white' }, legacy: [] }),
  sub('branding', { slug: 'newsletter-design', name: 'Newsletter Design', hasPage: true, summary: 'Branded newsletter templates that read well on a phone, stay consistent every issue and make the next edition quick to produce.', tags: ['Email newsletters', 'Printed newsletters', 'PDF bulletins'], visual: { tone: 'stone' }, legacy: [] }),
  sub('branding', { slug: 'stall-design', name: 'Stall Design', hasPage: true, summary: 'A stall that visitors can identify from the aisle, walk into easily and remember after the exhibition closes.', tags: ['Layout & zoning', 'Fascia & backdrop', 'Panel graphics', 'Event collateral'], visual: { tone: 'sand' }, legacy: [] }),
  sub('branding', { slug: 'instore-design', name: 'Instore Design', hasPage: true, summary: 'Signage, window and point-of-sale graphics that make your store look like your brand and help customers decide at the shelf.', tags: ['Window & shopfront graphics', 'Wall graphics', 'Signage & wayfinding', 'POS & shelf displays'], visual: { tone: 'white' }, legacy: [] }),
  sub('branding', { slug: 'brochure-design', name: 'Brochure Design', hasPage: true, summary: 'Brochures that explain your business, project or service in a few well-designed pages, in print and as a PDF people can share on WhatsApp.', tags: ['Bi-fold & tri-fold', 'Multi-page booklets', 'Digital PDF'], visual: { tone: 'stone' }, legacy: [] }),
  sub('branding', { slug: 'catalogue-design', name: 'Catalogue Design', hasPage: true, summary: 'Catalogues that help buyers find the right product fast, with consistent pages, clear specifications and photography that shows the detail.', tags: ['Section structure', 'Product page template', 'Specification tables', 'Index & cover'], visual: { tone: 'sand' }, legacy: [] }),
  sub('photography-videography', { slug: 'infrastructure-photoshoot', name: 'Infrastructure Photoshoot', hasPage: true, summary: 'Ground-level photography of buildings, interiors, sites and plants that shows scale, quality and progress.', tags: ['Real-estate projects', 'Construction sites', 'Factories & warehouses', 'Energy & utilities'], visual: { tone: 'white' }, legacy: ['/infrastructure-photoshoot.html'] }),
  sub('photography-videography', { slug: 'team-photoshoot', name: 'Team Photoshoot', hasPage: true, summary: 'Professional, authentic photographs of your people for your website, social channels and company profile.', tags: ['Formal headshots', 'Candid moments', 'Leadership portraits', 'Group photos'], visual: { tone: 'stone' }, legacy: ['/team-photoshoot.html'] }),
  sub('photography-videography', { slug: 'ad-shoot', name: 'Ad Shoot', hasPage: true, summary: 'Campaign photography directed to an ad concept, shot in the formats your ads will run in.', tags: ['Performance marketing ads', 'Social media campaigns', 'Product launches', 'Print and outdoor'], visual: { tone: 'sand' }, legacy: ['/ad-shoot.html'] }),
  sub('photography-videography', { slug: '360-photoshoot', name: '360° Photoshoot', hasPage: true, summary: 'Ground-level 360° panoramas linked into virtual tours, so visitors can walk through your space online.', tags: ['360° panoramas', 'Linked virtual tours', 'Standard stills on request'], visual: { tone: 'white' }, legacy: [] }),
  sub('photography-videography', { slug: 'product-videography', name: 'Product Videography', hasPage: true, summary: 'Product videos that show what your product does, how it looks in motion and why it is worth buying.', tags: ['Gadgets', 'Cafes & restaurants', 'Textiles & fashion', 'Jewellery'], visual: { tone: 'stone' }, legacy: ['/product-videography.html'] }),
  sub('photography-videography', { slug: 'infrastructure-videography', name: 'Infrastructure Videography', hasPage: true, summary: 'Walkthroughs, time-lapses and on-site footage that take your audience inside your project.', tags: ['Property walkthroughs', 'Construction time-lapses', 'Plant & production-line videos', 'Progress updates'], visual: { tone: 'sand' }, legacy: ['/infrastructure-videography.html'] }),
  sub('photography-videography', { slug: 'video-ad-films', name: 'Video Ad Films', hasPage: true, summary: 'Commercials and video ads written, shot and edited to sell, in the formats each ad platform needs.', tags: ['Commercials', 'Social media video ads', 'Product demo ads', 'Industrial commercials'], visual: { tone: 'white' }, legacy: ['/video-ad-films.html'] }),
  sub('photography-videography', { slug: 'reel-shoot', name: 'Reel Shoot', hasPage: true, summary: 'Short vertical videos planned for Instagram Reels and YouTube Shorts, shot and edited to stop the scroll.', tags: ['Instagram Reels', 'YouTube Shorts', 'Facebook Reels'], visual: { tone: 'stone' }, legacy: ['/reel-shoot.html'] }),
  sub('photography-videography', { slug: '360-drone-shoot', name: '360° Drone Shoot', hasPage: true, summary: 'Spherical aerial panoramas and 360° drone video that let viewers look around a site from the sky.', tags: ['360° aerial panoramas', '360° drone video', 'Aerial virtual tours', 'Location-labelled views'], visual: { tone: 'sand' }, legacy: ['/360-drone-videography.html'] }),
  sub('social-media-marketing', { slug: 'page-profile-creation', name: 'Page & Profile Creation & Maintenance', hasPage: true, summary: 'Business pages and profiles built right the first time, then kept accurate, consistent and on-brand on every platform.', tags: ['Instagram, Facebook', 'LinkedIn, YouTube', 'X, Threads, Pinterest', 'Google Business'], visual: { tone: 'white' }, legacy: ['/page-and-profile-creation-and-maintenance.html'] }),
  sub('social-media-marketing', { slug: 'campaign-writing-designing', name: 'Campaign Writing & Designing', hasPage: true, summary: 'Social media campaigns with one idea, the right words and scroll-stopping visuals, written and designed by one in-house team.', tags: ['Campaign concept', 'Taglines and captions', 'Ad copy', 'Graphics, carousels, Reels'], visual: { tone: 'stone' }, legacy: ['/campaign-writing-and-designing.html'] }),
  sub('social-media-marketing', { slug: 'facebook-marketing', name: 'Facebook Marketing', hasPage: true, summary: 'Facebook marketing that mixes organic content, community engagement and targeted ads to build relationships and bring in enquiries.', tags: ['Photos and graphics', 'Videos', 'Polls and questions', 'Stories and Live'], visual: { tone: 'sand' }, legacy: ['/facebook-marketing.html'] }),
  sub('social-media-marketing', { slug: 'instagram-marketing', name: 'Instagram Marketing', hasPage: true, summary: 'Instagram marketing that shows your products in action, builds a loyal community and turns profile visits into sales.', tags: ['Reels', 'Carousels', 'Stories', 'Static posts'], visual: { tone: 'white' }, legacy: ['/instagram-marketing.html'] }),
  sub('social-media-marketing', { slug: 'youtube-marketing', name: 'YouTube Marketing', hasPage: true, summary: 'YouTube marketing that builds a channel people search for, watch and subscribe to, with videos made and optimised by one team.', tags: ['Tutorials and how-tos', 'Product demos', 'Brand stories', 'Shorts'], visual: { tone: 'stone' }, legacy: ['/youtube-marketing.html'] }),
  sub('social-media-marketing', { slug: 'pinterest-marketing', name: 'Pinterest Marketing', hasPage: true, summary: 'Pinterest marketing that puts your products in front of people planning what to buy, and sends them to your website.', tags: ['Product pins', 'Idea pins', 'Infographics', 'Lifestyle and seasonal pins'], visual: { tone: 'sand' }, legacy: ['/pinterest-marketing.html'] }),
  sub('social-media-marketing', { slug: 'twitter-marketing', name: 'Twitter Marketing', hasPage: true, summary: 'Twitter (X) marketing that keeps your brand in real-time conversations, answers customers quickly and turns short posts into website visits.', tags: ['Short posts', 'Threads', 'Polls', 'Images and video'], visual: { tone: 'white' }, legacy: ['/twitter-marketing.html'] }),
  sub('social-media-marketing', { slug: 'profile-management', name: 'Profile Management Services', hasPage: true, summary: 'Personal social media profiles managed for founders, leaders, professionals and creators, so your expertise is visible and your voice stays your own.', tags: ['Founders and CXOs', 'Doctors and consultants', 'Coaches and creators', 'Professionals'], visual: { tone: 'stone' }, legacy: ['/profile-management.html'] }),
  sub('social-media-marketing', { slug: 'social-media-advertising', name: 'Social Media Advertising', hasPage: true, summary: 'Paid social campaigns planned across platforms, with creative, targeting and cost optimisation handled by one team.', tags: ['Facebook and Instagram', 'YouTube', 'X', 'Pinterest'], visual: { tone: 'sand' }, legacy: ['/social-media-advertising.html'] }),
  sub('social-media-marketing', { slug: 'yearly-retainership', name: 'Yearly Retainership', hasPage: true, summary: 'One annual engagement for your social media: a year-long plan, a dedicated team and consistent content every month.', tags: ['Annual social media plan', 'Monthly content calendars', 'Page management', 'Campaigns and reporting'], visual: { tone: 'white' }, legacy: [] }),
  sub('resource-hiring', { slug: 'hire-developers', name: 'Developers', hasPage: true, summary: 'Hire dedicated developers who build on your roadmap, from CompuBrain’s 80+ engineers and programmers in Ahmedabad.', tags: ['PHP: Laravel, WordPress, Magento', 'JavaScript: React, Node.js', 'Python: Django', 'Shopify, WooCommerce'], visual: { tone: 'stone' }, legacy: [] }),
  sub('resource-hiring', { slug: 'hire-content-writers', name: 'Content Writers', hasPage: true, summary: 'A dedicated writer who learns your brand voice and keeps your website, blog and social channels supplied with clear, useful copy.', tags: ['Website & service pages', 'SEO articles & blogs', 'Social content', 'Company profiles & newsletters'], visual: { tone: 'sand' }, legacy: [] }),
  sub('resource-hiring', { slug: 'hire-graphic-designers', name: 'Graphic Designers', hasPage: true, summary: 'A dedicated designer who works inside your brand guidelines and turns briefs into social, digital and print creative.', tags: ['Social creatives', 'Ads & campaigns', 'Brand assets & UI', 'Print & packaging'], visual: { tone: 'white' }, legacy: [] }),
  sub('resource-hiring', { slug: 'hire-seo-specialists', name: 'SEO Specialists', hasPage: true, summary: 'A dedicated SEO specialist who works through your site’s technical, content and local search priorities, week after week.', tags: ['Technical & on-page SEO', 'Local SEO & Google Business Profile', 'Directory listings', 'Answer Engine Optimization'], visual: { tone: 'stone' }, legacy: [] }),
  sub('resource-hiring', { slug: 'hire-it-specialists', name: 'IT Specialists', hasPage: true, summary: 'A dedicated IT specialist who looks after your servers, hosting, domains and email so your team can stay on its own work.', tags: ['Servers & hosting', 'Domains, DNS & SSL', 'Business email', 'Backups & security'], visual: { tone: 'sand' }, legacy: [] }),
  sub('resource-hiring', { slug: 'hire-social-media-specialists', name: 'Social Media Specialists', hasPage: true, summary: 'A dedicated social media specialist who runs your pages day to day: calendars, posting, community replies and campaigns.', tags: ['Instagram, Facebook', 'LinkedIn, YouTube', 'X, Threads, Pinterest'], visual: { tone: 'white' }, legacy: [] }),
];

export const allServices: ServiceEntry[] = [...coreServices, ...subServices];

export const serviceHref = (s: ServiceEntry) =>
  s.slug.includes('#') ? `/services/${s.slug.replace('#', '/#')}` : `/services/${s.slug}/`;

export const servicesWithPages = allServices.filter((s) => s.hasPage);

export const getService = (slug: string) => allServices.find((s) => s.slug === slug && s.hasPage);
export const getCore = (slug: string) => coreServices.find((s) => s.slug === slug);
export const childrenOf = (slug: string) => subServices.filter((s) => s.parent === slug);
