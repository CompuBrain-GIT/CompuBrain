import { jsxs, jsx, Fragment as Fragment$1 } from "react/jsx-runtime";
import { forwardRef, createElement, Fragment, useState, useEffect, useRef, lazy, Suspense, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { Link, useLocation, NavLink, useMatches, Outlet, ScrollRestoration, createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const toCamelCase = (string) => string.replace(
  /^([A-Z])|[\s-_]+(\w)/g,
  (match, p1, p2) => p2 ? p2.toUpperCase() : p1.toLowerCase()
);
const toPascalCase = (string) => {
  const camelCase = toCamelCase(string);
  return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
};
const mergeClasses = (...classes) => classes.filter((className, index, array) => {
  return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();
const hasA11yProp = (props) => {
  for (const prop in props) {
    if (prop.startsWith("aria-") || prop === "role" || prop === "title") {
      return true;
    }
  }
};
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Icon = forwardRef(
  ({
    color = "currentColor",
    size = 24,
    strokeWidth = 2,
    absoluteStrokeWidth,
    className = "",
    children,
    iconNode,
    ...rest
  }, ref) => createElement(
    "svg",
    {
      ref,
      ...defaultAttributes,
      width: size,
      height: size,
      stroke: color,
      strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
      className: mergeClasses("lucide", className),
      ...!children && !hasA11yProp(rest) && { "aria-hidden": "true" },
      ...rest
    },
    [
      ...iconNode.map(([tag, attrs]) => createElement(tag, attrs)),
      ...Array.isArray(children) ? children : [children]
    ]
  )
);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const createLucideIcon = (iconName, iconNode) => {
  const Component = forwardRef(
    ({ className, ...props }, ref) => createElement(Icon, {
      ref,
      iconNode,
      className: mergeClasses(
        `lucide-${toKebabCase(toPascalCase(iconName))}`,
        `lucide-${iconName}`,
        className
      ),
      ...props
    })
  );
  Component.displayName = toPascalCase(iconName);
  return Component;
};
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$5 = [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
];
const ArrowRight = createLucideIcon("arrow-right", __iconNode$5);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$4 = [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]];
const ChevronDown = createLucideIcon("chevron-down", __iconNode$4);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$3 = [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]];
const ChevronRight = createLucideIcon("chevron-right", __iconNode$3);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["rect", { width: "20", height: "14", x: "2", y: "3", rx: "2", key: "48i651" }],
  ["line", { x1: "8", x2: "16", y1: "21", y2: "21", key: "1svkeh" }],
  ["line", { x1: "12", x2: "12", y1: "17", y2: "21", key: "vw1qmm" }]
];
const Monitor = createLucideIcon("monitor", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z", key: "a7tn18" }]
];
const Moon = createLucideIcon("moon", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["circle", { cx: "12", cy: "12", r: "4", key: "4exip2" }],
  ["path", { d: "M12 2v2", key: "tus03m" }],
  ["path", { d: "M12 20v2", key: "1lh1kg" }],
  ["path", { d: "m4.93 4.93 1.41 1.41", key: "149t6j" }],
  ["path", { d: "m17.66 17.66 1.41 1.41", key: "ptbguv" }],
  ["path", { d: "M2 12h2", key: "1t8f8n" }],
  ["path", { d: "M20 12h2", key: "1q8mjw" }],
  ["path", { d: "m6.34 17.66-1.41 1.41", key: "1m8zz5" }],
  ["path", { d: "m19.07 4.93-1.41 1.41", key: "1shlcs" }]
];
const Sun = createLucideIcon("sun", __iconNode);
const page$1 = (slug) => `/services/${slug}/`;
const caps = (slug) => `/services/${slug}/#capabilities`;
const pages = (pairs) => pairs.map(([label, slug]) => ({ label, href: page$1(slug) }));
const serviceCategories = [
  {
    slug: "consulting",
    name: "Consulting",
    href: page$1("technology-consultancy"),
    summary: "Independent advice on technology, applications, data, digital marketing, e-commerce, brand, IT infrastructure and cyber security — from assessment to roadmap to rollout.",
    items: pages([
      ["Technology Consulting", "technology-consulting"],
      ["Application Consulting", "application-consulting"],
      ["Data Consulting", "data-consulting"],
      ["Digital Marketing Consulting", "digital-marketing-consulting"],
      ["Social Media Consulting", "social-media-consulting"],
      ["eCommerce Consulting", "ecommerce-consulting"],
      ["Search Marketing Consulting", "search-marketing-consulting"],
      ["Website Consulting", "website-consulting"],
      ["Brand Consulting", "brand-consulting"],
      ["IT Infrastructure Consulting", "it-infrastructure-consulting"],
      ["Cyber Security Consulting", "cyber-security-consulting"]
    ])
  },
  {
    slug: "domain-hosting",
    name: "Domain Keeping & Hosting Services",
    href: page$1("domain-hosting-services"),
    summary: "Domain registration, premium domains, SSL, shared, VPS, dedicated and AWS hosting, and business email — 18,000+ domains kept and hosted.",
    items: [
      { label: "Domain Registration", href: page$1("domain-registration") },
      { label: "Premium Domain Buying", href: page$1("premium-domain-buying") },
      { label: "IPP Domain Registration", href: page$1("ipp-domain-registration") },
      { label: "Search Name Domain Registration", href: page$1("search-name-domain-registration") },
      { label: "Domain Broker Service", href: page$1("domain-broker-service") },
      { label: "Domain Investing", href: page$1("domain-investing") },
      { label: "SSL Certificates", href: page$1("ssl-certificates") },
      { label: "Shared Hosting", href: page$1("shared-hosting") },
      { label: "Dedicated Hosting", href: page$1("dedicated-hosting") },
      { label: "VPS Hosting", href: page$1("vps-hosting") },
      { label: "AWS Hosting", href: page$1("aws-hosting") },
      { label: "Email Hosting & Management", href: page$1("email-hosting") }
    ]
  },
  {
    slug: "website-development",
    name: "Website Designing & Development",
    href: page$1("website-development"),
    summary: "HTML and mobile-first websites, CMS builds, e-commerce stores, landing pages, custom web apps, APIs and maintenance — 10,500+ websites developed and published.",
    items: [
      { label: "HTML Websites", href: page$1("static-website-development") },
      { label: "Mobile First Websites", href: page$1("mobile-first-website-design") },
      { label: "Microsites & Landing Pages", href: page$1("landing-page-development") },
      { label: "Content Management Systems", href: page$1("cms-development") },
      { label: "eCommerce Development", href: page$1("ecommerce-website-development") },
      { label: "eCommerce Maintenance Services", href: page$1("ecommerce-maintenance") },
      { label: "Custom Web Development", href: page$1("custom-web-development") },
      { label: "Website Repairs & Services", href: page$1("website-repairs") },
      { label: "Website Maintenance", href: page$1("website-maintenance") },
      { label: "Blog Sites", href: page$1("blog-website-development") },
      { label: "API Services", href: page$1("api-development-integration") }
    ]
  },
  {
    slug: "performance-marketing",
    name: "Performance Marketing",
    href: page$1("performance-marketing"),
    summary: "Google, YouTube and Meta advertising paid against outcomes — leads, sales and conversions — with measurable reporting.",
    items: [
      { label: "Google Ads", href: page$1("google-ads") },
      { label: "Search Ads", href: page$1("search-ads") },
      { label: "Display Ads", href: page$1("display-ads") },
      { label: "YouTube Ads", href: page$1("youtube-ads") },
      { label: "Meta Ads", href: page$1("meta-ads") },
      { label: "Lead Generation", href: page$1("lead-generation") },
      { label: "Video Ads", href: page$1("video-ads") },
      { label: "Page Promotion", href: page$1("page-promotion") },
      { label: "Post Promotion", href: page$1("post-promotion") },
      { label: "Remarketing Ads", href: page$1("remarketing-ads"), menu: false }
    ]
  },
  {
    slug: "search-engine-marketing",
    name: "Search Engine Marketing",
    href: page$1("search-engine-marketing"),
    summary: "Search visibility that compounds: SEO, GEO and AEO for AI search, Google Business listings, online reputation, directory listings and content that answers what customers search for.",
    items: [
      { label: "Search Engine Optimization", href: page$1("seo-services") },
      { label: "Google Business Listing", href: page$1("google-business-profile") },
      { label: "Online Reputation Management", href: page$1("online-reputation-management") },
      { label: "Directory Listing", href: page$1("directory-listing") },
      { label: "Content Marketing", href: page$1("content-marketing") },
      { label: "Generative Engine Optimization (GEO)", href: page$1("generative-engine-optimization") },
      { label: "Answer Engine Optimization (AEO)", href: page$1("answer-engine-optimization") },
      { label: "On-page & Off-page Optimization", href: page$1("on-page-off-page-seo"), menu: false }
    ]
  },
  {
    slug: "branding",
    name: "Branding Services",
    href: page$1("branding"),
    summary: "Naming, writing, design, photography and videography from one team — the brand and every asset that carries it, online and offline.",
    items: [],
    groups: [
      {
        label: "Naming Services",
        href: page$1("naming"),
        items: pages([
          ["Brand Naming", "naming"],
          ["Product Naming", "product-naming"],
          ["Service Naming", "service-naming"],
          ["Project Naming", "project-naming"],
          ["Campaign Naming", "campaign-naming"]
        ])
      },
      {
        label: "Writing Services",
        href: caps("branding"),
        items: pages([
          ["Company Profile Writing", "company-profile-writing"],
          ["Product Writing", "product-writing"],
          ["Service Writing", "service-writing"],
          ["Blog Writing", "blog-writing"],
          ["Newsletter Writing", "newsletter-writing"]
        ])
      },
      {
        label: "Designing Services",
        href: caps("branding"),
        items: pages([
          ["Logo Design", "logo-design"],
          ["Brand Manual Design", "brand-book"],
          ["Stationery Design", "stationery-design"],
          ["Online Advertising Design", "online-advertising-design"],
          ["Offline Advertising Design", "offline-advertising-design"],
          ["Newsletter Design", "newsletter-design"],
          ["Stall Design", "stall-design"],
          ["Instore Design", "instore-design"],
          ["Brochure Design", "brochure-design"],
          ["Catalogue Design", "catalogue-design"]
        ])
      },
      {
        label: "Photography Services",
        href: page$1("photography-videography"),
        items: pages([
          ["Product Photoshoot", "product-photography"],
          ["Infrastructure Photoshoot", "infrastructure-photoshoot"],
          ["Team Photoshoot", "team-photoshoot"],
          ["Ad Shoot", "ad-shoot"],
          ["360° Photoshoot", "360-photoshoot"]
        ])
      },
      {
        label: "Videography Services",
        href: page$1("photography-videography"),
        items: pages([
          ["Product Videography", "product-videography"],
          ["Infrastructure Videography", "infrastructure-videography"],
          ["Corporate Films", "corporate-ad-films"],
          ["Video Ad Films", "video-ad-films"],
          ["Reel Shoot", "reel-shoot"],
          ["Drone Shoot", "drone-photography"],
          ["360° Drone Shoot", "360-drone-shoot"]
        ])
      }
    ]
  },
  {
    slug: "social-media-marketing",
    name: "Social Media Marketing",
    href: page$1("social-media-marketing"),
    summary: "Page and profile management, campaigns, influencers, ads and listening across Facebook, Instagram, YouTube, Pinterest and X — 300+ social accounts managed.",
    items: [
      ...pages([
        ["Page & Profile Creation & Maintenance", "page-profile-creation"],
        ["Campaign Writing & Designing", "campaign-writing-designing"],
        ["Facebook Marketing", "facebook-marketing"],
        ["Instagram Marketing", "instagram-marketing"],
        ["YouTube Marketing", "youtube-marketing"],
        ["Pinterest Marketing", "pinterest-marketing"],
        ["Twitter Marketing", "twitter-marketing"],
        ["Page Management Services", "page-management"],
        ["Profile Management Services", "profile-management"],
        ["Influencer Marketing", "influencer-marketing"],
        ["Social Media Advertising", "social-media-advertising"],
        ["Social Media Listening", "social-media-listening"],
        ["Yearly Retainership", "yearly-retainership"]
      ]),
      { label: "Social Commerce", href: page$1("social-commerce"), menu: false }
    ]
  },
  {
    slug: "broadcasting",
    name: "Broadcasting Services",
    href: page$1("broadcasting-services"),
    summary: "WhatsApp, bulk email and SMS campaigns, delivered on CompuBrain’s own NetworkKing and Cortal platforms.",
    items: pages([
      ["WhatsApp", "whatsapp-marketing"],
      ["Email", "email-marketing"],
      ["SMS", "sms-marketing"]
    ])
  },
  {
    slug: "resource-hiring",
    name: "Resource Hiring",
    href: page$1("resource-hiring"),
    summary: "Dedicated developers, content writers, graphic designers and SEO, IT and social media specialists working as an extension of your team.",
    items: pages([
      ["Developers", "hire-developers"],
      ["Content Writers", "hire-content-writers"],
      ["Graphic Designers", "hire-graphic-designers"],
      ["SEO Specialists", "hire-seo-specialists"],
      ["IT Specialists", "hire-it-specialists"],
      ["Social Media Specialists", "hire-social-media-specialists"]
    ])
  }
];
const categoryItems = (c) => c.groups ? c.groups.flatMap((g) => g.items) : c.items;
const saasProducts = [
  {
    slug: "workwall",
    name: "WorkWall",
    category: "Sales ERP",
    tagline: "Track Every Lead, Master Every Deal.",
    summary: "A custom-made ERP for pre-sales and sales operations: lead timelines, transactions, follow-up reminders and audit logs in one place.",
    audience: "Sales and finance teams",
    visual: { tone: "white" },
    legacy: ["/workwall.html"],
    externalUrl: "https://workwall.xyz/"
  },
  {
    slug: "commune",
    name: "Commune",
    category: "Real estate documentation",
    tagline: "A secured cloud-based data locker.",
    summary: "A secure real-estate document hub where developers share contracts, deeds and permits with buyers through a 2FA-protected client portal.",
    audience: "Real-estate developers and their buyers",
    visual: { tone: "orange" },
    legacy: ["/commune.html"]
  },
  {
    slug: "care",
    name: "Care",
    category: "Customer care & complaints",
    tagline: "Every complaint logged, assigned and closed.",
    summary: "A customer-care desk for real-estate developers that logs pre-possession, possession and society complaints as tickets, tracks each one to closure and reports on it.",
    audience: "Real-estate developers, CRM teams and housing societies",
    visual: { tone: "stone" }
  },
  {
    slug: "footfall",
    name: "FootFall",
    category: "Visitor data capture",
    tagline: "Every visitor, captured and followed up.",
    summary: "Visitor and event data capture for site visits, showrooms and events that syncs leads to DigiDend and follow-ups to NetworkKing.",
    audience: "Events, real-estate site visits and showrooms",
    visual: { tone: "sage" },
    legacy: ["/footfall.html"]
  },
  {
    slug: "digidend",
    name: "DigiDend",
    category: "Lead management",
    tagline: "Capture Leads, Close Deals, Effortlessly.",
    summary: "A micro CRM and unified lead funnel that brings enquiries from website forms, Facebook, Instagram and Google Ads into one dashboard.",
    audience: "Any business with digital lead sources",
    visual: { tone: "ink" },
    legacy: ["/digidend.html"],
    externalUrl: "https://digidend.in/"
  },
  {
    slug: "social-media-3-0",
    name: "Social Media 3.0",
    category: "Social content ownership",
    tagline: "Your social posts, on your own website.",
    summary: "Pulls a brand’s Facebook, X and Instagram posts onto its own website as searchable, SEO-friendly pages, with daily sync and a backup. Formerly Social Media 2.0.",
    audience: "Local businesses, enterprises, public figures and brands",
    visual: { tone: "sand" },
    legacy: ["/social/", "/social/package/", "/social/wall/"],
    externalUrl: "https://socialmediaurl.com/"
  },
  {
    slug: "cortal",
    name: "Cortal",
    category: "Personalised communication",
    tagline: "Communicate Smart, Connect Fast.",
    summary: "Template-based email and WhatsApp communication with an industry template library, previews, AI template suggestions and bulk sending.",
    audience: "Client-facing teams",
    visual: { tone: "navy" },
    legacy: ["/cortal.html"],
    externalUrl: "https://cortal.in/"
  },
  {
    slug: "probroker",
    name: "ProBroker",
    category: "Channel partner management",
    tagline: "United Brokers, Track Success.",
    summary: "A broker collaboration dashboard with individual logins, project status, client interaction logs and media kits for channel partners.",
    audience: "Real-estate developers, brokers, channel partners and dealers",
    visual: { tone: "lime" },
    legacy: ["/probroker.html"]
  },
  {
    slug: "docbot",
    name: "DocBot",
    category: "Document automation",
    tagline: "An automated document generator.",
    summary: "Document automation that fills agreements, sales and lead documents from basic inputs and exports them to PDF or Word.",
    audience: "Real estate, sales and paperwork-heavy teams",
    visual: { tone: "yellow" },
    legacy: ["/docbot.html"]
  },
  {
    slug: "networkking",
    name: "NetworkKing",
    category: "Bulk messaging",
    tagline: "Reach Far, Connect Fast.",
    summary: "One platform to broadcast SMS, WhatsApp and email, with audience segmentation, scheduling, templates and delivery analytics.",
    audience: "Businesses running campaigns, events and customer updates",
    visual: { tone: "green" },
    legacy: ["/networkking.html"]
  },
  {
    slug: "ticket-window",
    name: "Ticket Window",
    category: "Ticketing & support",
    tagline: "Resolve Swiftly, Delight Always.",
    summary: "A ticketing system that centralises email, chat and call enquiries with priorities, auto-assignment and resolution reports — also used for event ticketing.",
    audience: "Support teams and event organisers",
    visual: { tone: "ink" },
    legacy: ["/ticketing-window.html"]
  }
];
const productsPath = "/products/";
const saasHref = (slug) => `/products/${slug}/`;
const industries = [
  {
    slug: "media-advertising",
    name: "Media & Advertising",
    summary: "Websites, social media management, video production, CRM and audience campaigns for publications, broadcasters, advertising agencies and digital media brands.",
    focus: ["Website Development", "Social Media Marketing", "Video Ad Films"],
    visual: { tone: "ink" }
  },
  {
    slug: "agriculture",
    name: "Agriculture",
    summary: "Websites and product catalogues for agri-input makers and traders, with WhatsApp broadcasts and search visibility that reach dealers and growers where they look.",
    focus: ["Website Development", "Search Engine Marketing", "WhatsApp Broadcasting"],
    visual: { tone: "sage" }
  },
  {
    slug: "automobile",
    name: "Automobile",
    summary: "Dealership and showroom websites, test-drive lead generation, lead management with DigiDend and visitor capture with FootFall for automobile brands and dealers.",
    focus: ["Lead Generation", "Performance Marketing", "DigiDend & FootFall"],
    visual: { tone: "stone" }
  },
  {
    slug: "manufacturing",
    name: "Manufacturing",
    summary: "Export-ready websites, product catalogues, SEO microsites, infrastructure shoots and B2B lead generation for manufacturers and industrial exporters.",
    focus: ["Website Development", "Microsites & Landing Pages", "Infrastructure Photoshoot"],
    visual: { tone: "stone" },
    legacy: ["manufacturing-engineering"]
  },
  {
    slug: "consulting",
    name: "Consulting",
    summary: "Credible websites, company profiles, search visibility and lead capture through DigiDend for consultants and advisory firms that win work on reputation.",
    focus: ["Website Development", "Company Profile Writing", "Search Engine Optimization"],
    visual: { tone: "navy" }
  },
  {
    slug: "education",
    name: "Education",
    summary: "Admission-season lead generation, CRM follow-up and WhatsApp updates for parents and students, with websites for schools, colleges and coaching institutes.",
    focus: ["Lead Generation", "WhatsApp Broadcasting", "Website Development"],
    visual: { tone: "yellow" }
  },
  {
    slug: "energy",
    name: "Energy",
    summary: "Corporate and project websites, SEO microsites, infrastructure photography and drone shoots for energy, solar, oil and gas companies.",
    focus: ["Website Development", "Microsites & Landing Pages", "Drone Shoot"],
    visual: { tone: "lime" }
  },
  {
    slug: "engineering",
    name: "Engineering",
    summary: "Custom web development, SEO microsites for each product line and B2B lead generation for engineering firms, fabricators and machinery makers.",
    focus: ["Custom Web Development", "Search Engine Optimization", "Lead Generation"],
    visual: { tone: "stone" }
  },
  {
    slug: "entertainment",
    name: "Entertainment",
    summary: "Film and show promotion, social media campaigns, reels and video ad films, plus ticketing on Ticket Window for production houses and entertainment brands.",
    focus: ["Social Media Marketing", "Video Ad Films", "Ticket Window"],
    visual: { tone: "ink" }
  },
  {
    slug: "events",
    name: "Events",
    summary: "Event websites, ticketing and registrations on Ticket Window, visitor capture with FootFall, and WhatsApp, SMS and email broadcasts before and after the day.",
    focus: ["Ticket Window", "FootFall", "Broadcasting"],
    visual: { tone: "orange" }
  },
  {
    slug: "services",
    name: "Services",
    summary: "Websites, Google Business listings, lead management and WhatsApp follow-up for service providers whose next customer is searching nearby right now.",
    focus: ["Google Business Listing", "Website Development", "DigiDend"],
    visual: { tone: "sand" }
  },
  {
    slug: "fashion",
    name: "Fashion",
    summary: "Shopify and WooCommerce stores, product and model shoots, Instagram marketing and Meta Ads for fashion labels, boutiques and designers.",
    focus: ["eCommerce Development", "Product Photoshoot", "Meta Ads"],
    visual: { tone: "white" }
  },
  {
    slug: "finance",
    name: "Finance",
    summary: "Trust-building websites, SEO microsites, lead management with DigiDend and WhatsApp communication for financial advisers, lenders and accounting firms.",
    focus: ["Website Development", "Search Engine Optimization", "DigiDend"],
    visual: { tone: "navy" }
  },
  {
    slug: "fmcg",
    name: "FMCG",
    summary: "E-commerce, packaging and brand design, product photography and Meta and Google campaigns for FMCG brands building distribution and repeat purchase.",
    focus: ["Branding Services", "eCommerce Development", "Performance Marketing"],
    visual: { tone: "yellow" }
  },
  {
    slug: "food-beverage",
    name: "Food & Beverage",
    summary: "Food photography, Instagram content, Google Business listings and websites for restaurants, cafés, sweet shops and packaged food and beverage brands.",
    focus: ["Product Photoshoot", "Instagram Marketing", "Google Business Listing"],
    visual: { tone: "orange" }
  },
  {
    slug: "government",
    name: "Government",
    summary: "Secure, accessible portals, public-awareness campaigns and information platforms for government departments, police units and public-sector bodies.",
    focus: ["Custom Web Development", "Social Media Marketing", "Cyber Security Consulting"],
    visual: { tone: "navy" },
    legacy: ["government-public-sector"]
  },
  {
    slug: "wellness",
    name: "Wellness",
    summary: "Websites, Google Business listings, appointment enquiries over WhatsApp and Instagram content for spas, salons, gyms, wellness centres and nutrition coaches.",
    focus: ["Google Business Listing", "WhatsApp Broadcasting", "Instagram Marketing"],
    visual: { tone: "sage" }
  },
  {
    slug: "healthcare",
    name: "Healthcare",
    summary: "Hospital and clinic websites, local SEO and Google Business listings, doctor profiles and WhatsApp appointment communication for healthcare providers.",
    focus: ["Website Development", "Google Business Listing", "WhatsApp Broadcasting"],
    visual: { tone: "white" },
    legacy: ["healthcare-pharma"]
  },
  {
    slug: "hospitality",
    name: "Hospitality",
    summary: "Websites that drive direct enquiries, Google Business listings, photography, reels and performance marketing for hotels, resorts, banquets and clubs.",
    focus: ["Website Development", "Photography Services", "Performance Marketing"],
    visual: { tone: "orange" }
  },
  {
    slug: "individual",
    name: "Individual",
    summary: "Personal websites, premium domains, Social Media 3.0 and reputation management for professionals, founders, creators and public figures building a personal brand.",
    focus: ["Personal Branding", "Social Media 3.0", "Online Reputation Management"],
    visual: { tone: "sand" }
  },
  {
    slug: "not-for-profit",
    name: "Not For Profit",
    summary: "Websites, campaign storytelling, social media and WhatsApp and email outreach for NGOs, trusts, temples and foundations building awareness and support.",
    focus: ["Website Development", "Social Media Marketing", "Broadcasting"],
    visual: { tone: "green" }
  },
  {
    slug: "pharmaceutical",
    name: "Pharmaceutical",
    summary: "Corporate and product websites, SEO microsites, brand manuals and digital campaigns for pharmaceutical manufacturers, formulators and API makers.",
    focus: ["Website Development", "Microsites & Landing Pages", "Brand Manual Design"],
    visual: { tone: "white" }
  },
  {
    slug: "real-estate",
    name: "Real Estate",
    summary: "Project websites, drone and 360° shoots, lead capture and a purpose-built product stack — from site visit to sale deed and handover — for developers and brokers.",
    focus: ["Drone Shoot", "Lead Generation", "WorkWall, Commune & Care"],
    visual: { tone: "sand" }
  },
  {
    slug: "retail",
    name: "Retail",
    summary: "E-commerce, Google Business listings for every store, WhatsApp broadcasts and visitor capture with FootFall for retailers and showrooms.",
    focus: ["eCommerce Development", "Google Business Listing", "FootFall"],
    visual: { tone: "ink" },
    legacy: ["retail-fashion"]
  },
  {
    slug: "travel-logistics",
    name: "Travel & Logistics",
    summary: "Itinerary and route-led websites, destination and location SEO, lead campaigns and WhatsApp, SMS and email updates for travel agencies, transporters and logistics companies.",
    focus: ["Website Development", "Search Engine Optimization", "Broadcasting"],
    visual: { tone: "navy" }
  }
];
const industriesPath = "/industries/";
const industryHref = (slug) => `/industries/${slug}/`;
const inMenu = (items) => items.filter((i) => i.menu !== false);
const serviceColumns = serviceCategories.map((c) => ({
  heading: { label: c.name, href: c.href, description: c.summary },
  links: inMenu(c.items),
  groups: c.groups?.map((g) => ({ heading: { label: g.label, href: g.href }, links: inMenu(g.items) }))
}));
const mainNav = [
  {
    label: "Services",
    href: "/services/",
    intro: "Consulting, hosting, websites, marketing, branding and media — under one roof since 2006.",
    columns: serviceColumns,
    layout: "tabs"
  },
  {
    label: "Products",
    href: productsPath,
    intro: "In-house products for leads, documents, messaging, ticketing, customer care and real estate.",
    columns: [
      {
        heading: { label: "All products", href: productsPath },
        links: saasProducts.map((p) => ({ label: p.name, href: saasHref(p.slug), description: p.category }))
      }
    ],
    // same layout as Industries (count + intro rail, ruled link grid) so the three menus match
    layout: "grid"
  },
  {
    label: "Industries",
    href: industriesPath,
    intro: `Digital, technology and marketing work across ${industries.length} industries.`,
    columns: [
      {
        heading: { label: "All industries", href: industriesPath },
        links: industries.map((i) => ({ label: i.name, href: industryHref(i.slug) }))
      }
    ],
    layout: "grid"
  },
  { label: "Insights", href: "/insights/" },
  {
    label: "About",
    href: "/about/",
    columns: [
      {
        heading: { label: "About CompuBrain", href: "/about/" },
        links: [
          { label: "Company profile", href: "/about/#profile" },
          { label: "Team", href: "/about/#team" },
          { label: "How we work", href: "/about/#approach" },
          { label: "Values", href: "/about/#values" },
          { label: "Client experiences", href: "/about/#clients" }
        ]
      }
    ]
  },
  { label: "Careers", href: "/careers/" },
  { label: "Contact", href: "/contact/" }
];
const legalNav = [
  { label: "Privacy Policy", href: "/privacy-policy/" },
  { label: "Terms & Conditions", href: "/terms-and-conditions/" },
  { label: "Sitemap", href: "/sitemap/" }
];
const images = {
  "work-arvind-store": {
    "base": "/images/the-arvind-store-website-design-compubrain",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "work-gujarat-cyber-crime": {
    "base": "/images/gujarat-cyber-crime-portal-development-compubrain",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "work-kbg-club": {
    "base": "/images/kbg-club-website-development-compubrain",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "work-patang-hotel": {
    "base": "/images/patang-hotel-website-design-compubrain",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "work-zydus-lifesciences": {
    "base": "/images/zydus-lifesciences-website-development-compubrain",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "work-lotte-india": {
    "base": "/images/lotte-india-website-compubrain",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "work-style-audit": {
    "base": "/images/style-audit-jaina-lalbhai-website-compubrain",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "work-pramukh-group": {
    "base": "/images/pramukh-group-real-estate-website-compubrain",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "work-lavari": {
    "base": "/images/lavari-comedy-factory-social-website-compubrain",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "work-arvind-limited": {
    "base": "/images/arvind-limited-corporate-website-compubrain",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "work-jyoti": {
    "base": "/images/jyoti-cnc-engineering-website-compubrain",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-lotte-india": {
    "base": "/images/lotte-india-fmcg-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-kandoi-bhogilal-mulchand": {
    "base": "/images/kandoi-bhogilal-mulchand-food-beverage-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-sun-builders": {
    "base": "/images/sun-builders-real-estate-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-zydus-life": {
    "base": "/images/zydus-life-pharmaceutical-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-style-audit": {
    "base": "/images/style-audit-fashion-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-kbg-club": {
    "base": "/images/kbg-club-hospitality-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-sharpex": {
    "base": "/images/sharpex-manufacturing-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-adani-spices": {
    "base": "/images/adani-spices-fmcg-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-gujarat-police": {
    "base": "/images/gujarat-police-government-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-jyoti": {
    "base": "/images/jyoti-engineering-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-rajoo": {
    "base": "/images/rajoo-engineering-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-mamata": {
    "base": "/images/mamata-engineering-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-the-comedy-factory": {
    "base": "/images/the-comedy-factory-entertainment-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-pancham-na-garba": {
    "base": "/images/pancham-na-garba-events-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-arvind-limited": {
    "base": "/images/arvind-limited-manufacturing-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-suryam": {
    "base": "/images/suryam-real-estate-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-patang-hotel": {
    "base": "/images/patang-hotel-hospitality-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-ama": {
    "base": "/images/ama-education-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-mb-phenix": {
    "base": "/images/mb-phenix-engineering-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-kd-hospital": {
    "base": "/images/kd-hospital-healthcare-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-zydus-hospital": {
    "base": "/images/zydus-hospital-healthcare-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-messe-dusseldorf": {
    "base": "/images/messe-dusseldorf-events-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-the-golden-time": {
    "base": "/images/the-golden-time-retail-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-raw-collabrative": {
    "base": "/images/raw-collabrative-events-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-accur8-diamonds": {
    "base": "/images/accur8-diamonds-manufacturing-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-cid-crime-railways": {
    "base": "/images/cid-crime-railways-government-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-hof": {
    "base": "/images/hof-manufacturing-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-sheth-opticals": {
    "base": "/images/sheth-opticals-retail-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-jannock-films": {
    "base": "/images/jannock-films-entertainment-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-gala-infra": {
    "base": "/images/gala-infra-real-estate-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-chitra": {
    "base": "/images/chitra-media-advertising-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-parth-oza": {
    "base": "/images/parth-oza-individual-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-indigo-art-museum": {
    "base": "/images/indigo-art-museum-not-for-profit-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-havmor": {
    "base": "/images/havmor-food-beverage-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-pramukh-group": {
    "base": "/images/pramukh-group-engineering-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-chiripal": {
    "base": "/images/chiripal-engineering-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-balaji-waffers": {
    "base": "/images/balaji-waffers-fmcg-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-cliantha-research": {
    "base": "/images/cliantha-research-pharmaceutical-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-apex-hospital": {
    "base": "/images/apex-hospital-healthcare-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-pensol": {
    "base": "/images/pensol-manufacturing-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-big-box": {
    "base": "/images/big-box-entertainment-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-madhubhan": {
    "base": "/images/madhubhan-hospitality-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-metrotel": {
    "base": "/images/metrotel-engineering-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-bharatiya-janata-party": {
    "base": "/images/bharatiya-janata-party-not-for-profit-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-brand-ratnaafin": {
    "base": "/images/ratnaafin-finance-compubrain-client",
    "widths": [
      400,
      656
    ],
    "width": 656,
    "height": 784
  },
  "hero-arvind": {
    "base": "/images/the-arvind-store-responsive-website-mockup",
    "widths": [
      480,
      800,
      1238
    ],
    "width": 1238,
    "height": 900
  },
  "hero-gujarat-cyber-crime": {
    "base": "/images/gujarat-cyber-crime-mobile-portal-mockup",
    "widths": [
      480,
      800,
      1238
    ],
    "width": 1238,
    "height": 900
  },
  "hero-kbg": {
    "base": "/images/kbg-club-website-desktop-mockup",
    "widths": [
      480,
      800,
      1238
    ],
    "width": 1238,
    "height": 900
  },
  "hero-zydus": {
    "base": "/images/zydus-lifesciences-website-tablet-mockup",
    "widths": [
      480,
      800,
      1238
    ],
    "width": 1238,
    "height": 900
  },
  "hero-weekend-window": {
    "base": "/images/weekend-window-event-app-mockup",
    "widths": [
      480,
      800,
      1200
    ],
    "width": 1200,
    "height": 1124
  },
  "saas-commune": {
    "base": "/images/commune-real-estate-document-locker-saas",
    "widths": [
      320,
      640
    ],
    "width": 640,
    "height": 808
  },
  "saas-digidend": {
    "base": "/images/digidend-lead-management-crm-saas",
    "widths": [
      320,
      640
    ],
    "width": 640,
    "height": 808
  },
  "saas-docbot": {
    "base": "/images/docbot-document-automation-saas",
    "widths": [
      320,
      640
    ],
    "width": 640,
    "height": 808
  },
  "saas-networkking": {
    "base": "/images/networkking-bulk-whatsapp-sms-email-platform",
    "widths": [
      320,
      640
    ],
    "width": 640,
    "height": 808
  },
  "saas-probroker": {
    "base": "/images/probroker-channel-partner-media-kit-saas",
    "widths": [
      320,
      640
    ],
    "width": 640,
    "height": 808
  },
  "saas-ticket-window": {
    "base": "/images/ticket-window-ticketing-system-saas",
    "widths": [
      320,
      640
    ],
    "width": 640,
    "height": 808
  },
  "saas-workwall": {
    "base": "/images/workwall-pre-sales-erp-saas",
    "widths": [
      320,
      640
    ],
    "width": 640,
    "height": 808
  },
  "svc-drone": {
    "base": "/images/360-degree-drone-photography-ahmedabad-compubrain",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-hof-ecommerce": {
    "base": "/images/hof-india-ecommerce-website-development-compubrain",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-madhav-branding": {
    "base": "/images/madhav-associate-brand-identity-design-compubrain",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-mb-gbp": {
    "base": "/images/mb-group-google-business-profile-seo-compubrain",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-navratna-mobile": {
    "base": "/images/navratna-mobile-first-website-compubrain",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-parksafe-domain": {
    "base": "/images/parksafe-xyz-premium-domain-branding-compubrain",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-patang-branding": {
    "base": "/images/patang-hotel-billboard-branding-campaign-compubrain",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-performance-1": {
    "base": "/images/plastindia-performance-marketing-campaign-results",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-performance-2": {
    "base": "/images/patang-hotel-performance-marketing-reach-report",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-rajoo-custom": {
    "base": "/images/rajoo-engineers-custom-web-development-compubrain",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-sastu-domain": {
    "base": "/images/sastu-com-premium-domain-ecommerce-branding",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-sun-page": {
    "base": "/images/sun-builders-social-media-page-management",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-sun-photography": {
    "base": "/images/sun-builders-interior-real-estate-photography",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-tcr-instagram": {
    "base": "/images/the-chocolate-room-instagram-marketing-creatives",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-zydus-gbp": {
    "base": "/images/zydus-hospitals-google-business-listing-seo",
    "widths": [
      400,
      700
    ],
    "width": 700,
    "height": 628
  },
  "svc-ecommerce": {
    "base": "/images/ecommerce-website-development-ahmedabad-compubrain",
    "widths": [
      480,
      800,
      1248
    ],
    "width": 1248,
    "height": 1120
  },
  "svc-web-development": {
    "base": "/images/website-design-development-ahmedabad-compubrain",
    "widths": [
      480,
      800,
      1248
    ],
    "width": 1248,
    "height": 1120
  },
  "svc-smm": {
    "base": "/images/social-media-marketing-agency-ahmedabad-compubrain",
    "widths": [
      480,
      800,
      1248
    ],
    "width": 1248,
    "height": 1120
  },
  "saas-commune-dashboard": {
    "base": "/images/commune-real-estate-document-hub-dashboard",
    "widths": [
      480,
      800,
      1248
    ],
    "width": 1248,
    "height": 1120
  },
  "video-kbg": {
    "base": "/images/kbg-club-client-video-testimonial",
    "widths": [
      400,
      812
    ],
    "width": 812,
    "height": 812
  },
  "video-kimana": {
    "base": "/images/kimana-towers-client-video-testimonial",
    "widths": [
      400,
      812
    ],
    "width": 812,
    "height": 812
  },
  "video-lilamani": {
    "base": "/images/lilamani-group-live-here-microsite",
    "widths": [
      400,
      812
    ],
    "width": 812,
    "height": 812
  },
  "video-patang": {
    "base": "/images/patang-hotel-client-video-testimonial",
    "widths": [
      400,
      812
    ],
    "width": 812,
    "height": 812
  },
  "video-weekend-window": {
    "base": "/images/weekend-window-client-video-testimonial",
    "widths": [
      400,
      812
    ],
    "width": 812,
    "height": 812
  },
  "no-awards": {
    "base": "/images/compubrain-we-do-not-buy-awards-statement",
    "widths": [
      480,
      800,
      1248
    ],
    "width": 1248,
    "height": 1120
  },
  "monogram-3d": {
    "base": "/images/compubrain-orange-monogram-3d",
    "widths": [
      320,
      640,
      860
    ],
    "width": 860,
    "height": 860
  },
  "person-dushyant-goswami": {
    "base": "/images/dushyant-goswami-md-suvidha-projects",
    "widths": [
      211
    ],
    "width": 211,
    "height": 211
  },
  "person-khushboo-doshi": {
    "base": "/images/khushboo-doshi-md-rajoo-engineers",
    "widths": [
      211
    ],
    "width": 211,
    "height": 211
  }
};
const brandPaths = { "logoViewBox": "0 76 1000 224", "logoWordPath": "M 977.088 105.275 L 964.677 106.244 965.338 154.289 C 965.702 180.713, 965.758 202.091, 965.462 201.796 C 965.167 201.500, 958.032 180.613, 949.608 155.379 L 934.291 109.500 925.896 109.748 C 921.278 109.885, 915.587 110.250, 913.250 110.560 L 909 111.123 909 205.584 L 909 300.046 926.750 299.773 L 944.500 299.500 944.219 274 C 944.064 259.975, 943.678 244.225, 943.361 239 C 942.982 232.770, 943.122 229.844, 943.766 230.500 C 944.307 231.050, 949.591 245.450, 955.509 262.500 C 961.427 279.550, 966.865 294.974, 967.594 296.776 L 968.920 300.053 984.210 299.776 L 999.500 299.500 1000.245 289 C 1000.655 283.225, 1000.706 239.238, 1000.358 191.250 L 999.726 104 994.613 104.153 C 991.801 104.237, 983.915 104.742, 977.088 105.275 M 874 113.550 C 866.025 114.251, 858.485 114.863, 857.245 114.912 L 854.990 115 855.245 207.250 L 855.500 299.500 873 299.500 L 890.500 299.500 890.755 205.750 C 890.958 131.019, 890.756 112.028, 889.755 112.138 C 889.065 112.214, 881.975 112.850, 874 113.550 M 792.537 119.871 L 772.573 121.500 769.801 140 C 768.276 150.175, 762.474 188.650, 756.907 225.500 C 751.341 262.350, 746.550 294.188, 746.261 296.250 L 745.737 300 763.868 300 C 777.657 300, 782.023 299.701, 782.094 298.750 C 782.146 298.063, 782.708 292.775, 783.344 287 L 784.500 276.500 795 276.500 L 805.500 276.500 806.684 288 C 807.335 294.325, 807.898 299.613, 807.934 299.750 C 808.131 300.496, 844 299.855, 844 299.106 C 844 298.614, 839.454 267.452, 833.897 229.856 C 828.340 192.260, 822.364 151.825, 820.616 140 C 817.476 118.755, 817.409 118.498, 814.969 118.371 C 813.611 118.300, 803.516 118.975, 792.537 119.871 M 862.750 120.600 C 857.337 122.264, 856.972 123.317, 860.521 127.022 C 862.984 129.592, 863.005 129.743, 861.454 133.457 C 857.479 142.969, 866.534 148.027, 877.634 142.495 C 885.833 138.409, 889.486 133, 884.046 133 C 881.330 133, 869.177 129.096, 868.504 128.007 C 867.998 127.187, 871.483 124.251, 877.640 120.309 C 880.442 118.514, 868.792 118.742, 862.750 120.600 M 867.500 121.491 C 866.950 121.675, 865.244 122.103, 863.709 122.442 C 860.793 123.086, 860.863 124.321, 863.910 125.952 C 865.320 126.706, 866.319 126.276, 868.541 123.957 C 871.124 121.261, 870.762 120.403, 867.500 121.491 M 684 128.563 C 668.875 129.840, 655.487 130.911, 654.250 130.943 L 652 131 652 215.500 L 652 300 669.500 300 L 687 300 687 266.333 C 687 247.817, 687.214 232.880, 687.474 233.141 C 687.735 233.402, 690.886 247.540, 694.475 264.558 C 698.064 281.576, 701.234 296.512, 701.520 297.750 C 702.034 299.981, 702.188 300, 720.126 300 C 734.744 300, 738.116 299.745, 737.705 298.673 C 736.576 295.731, 718 227.700, 718 226.507 C 718 225.801, 719.602 224.922, 721.560 224.555 C 725.890 223.742, 732.356 218.111, 735.322 212.568 C 737.404 208.679, 737.513 207.130, 737.802 177.301 C 738.008 156.111, 737.737 144.723, 736.959 141.801 C 735.380 135.873, 727.946 128.728, 721.728 127.162 C 716.167 125.761, 717.958 125.695, 684 128.563 M 863.428 133.431 C 862.528 137.018, 863.467 138.828, 866.643 139.625 C 869.603 140.368, 877.128 138.199, 877.697 136.439 C 877.975 135.580, 871.861 132.998, 865.286 131.199 C 864.618 131.017, 863.782 132.021, 863.428 133.431 M 582 136.563 C 566.875 137.840, 553.038 138.911, 551.250 138.943 L 548 139 548 219.560 L 548 300.121 581.750 299.810 C 618.972 299.468, 618.982 299.466, 626.480 292.884 C 633.532 286.692, 633.953 284.681, 633.978 257.116 C 634.003 229.570, 633.575 227.071, 627.687 220.381 C 623.743 215.901, 623.735 215.874, 625.847 214.394 C 627.015 213.577, 629.214 210.791, 630.735 208.204 L 633.500 203.500 633.810 177.281 C 634.168 147.073, 633.680 144.678, 626.036 139.141 C 622.386 136.497, 614.091 133.781, 610.701 134.120 C 610.040 134.186, 597.125 135.285, 582 136.563 M 507.757 142.311 L 495.014 143.289 494.757 209.894 L 494.500 276.500 486.750 276.792 L 479 277.084 479 210.898 L 479 144.713 472.250 145.324 C 468.538 145.661, 460.663 146.242, 454.750 146.615 L 444 147.295 444 215.246 C 444 290.778, 443.658 286.859, 450.788 293.119 C 457.815 299.289, 459 299.500, 486.569 299.500 L 511.638 299.500 517.536 296.485 C 522.050 294.176, 524.145 292.319, 526.467 288.564 L 529.500 283.658 529.769 212.329 L 530.039 141 525.269 141.166 C 522.646 141.258, 514.766 141.773, 507.757 142.311 M 380 152.563 C 364.875 153.840, 351.038 154.911, 349.250 154.943 L 346 155 346 227.500 L 346 300 363.500 300 L 381 300 381 268.500 C 381 251.175, 381.113 236.975, 381.250 236.944 C 381.387 236.914, 388.925 236.514, 398 236.057 C 416.014 235.148, 419.347 234.268, 425.612 228.768 C 431.805 223.330, 432 222.183, 431.996 191.282 C 431.993 165.466, 431.854 163.273, 430.035 160.290 C 427.532 156.185, 421.738 152.380, 416 151.074 C 410.607 149.846, 413.682 149.718, 380 152.563 M 687.667 153.667 C 686.959 154.375, 686.712 200.375, 687.412 201.083 C 687.639 201.312, 691.239 201.352, 695.412 201.171 L 703 200.842 703 176.921 L 703 153 695.667 153 C 691.633 153, 688.033 153.300, 687.667 153.667 M 304.500 158.543 C 296.800 159.247, 289.102 159.862, 287.393 159.911 L 284.287 160 275.911 188 C 271.304 203.400, 267.291 216, 266.993 216 C 266.695 216, 262.866 204.489, 258.485 190.419 C 254.103 176.350, 250.242 164.392, 249.905 163.846 C 249.414 163.051, 211.820 165.249, 207.735 166.311 C 207.315 166.420, 206.970 196.433, 206.970 233.005 L 206.969 299.500 224.593 299.774 L 242.217 300.047 241.619 282.774 C 240.418 248.110, 240.049 225.535, 240.707 227 C 241.078 227.825, 245.740 244.475, 251.068 264 L 260.754 299.500 266.716 299.794 L 272.679 300.087 280.940 268.794 C 285.483 251.582, 289.907 234.800, 290.770 231.500 C 292.579 224.581, 294.124 222.086, 293.503 227.086 C 293.270 228.964, 292.844 246.148, 292.557 265.273 L 292.034 300.046 309.531 299.773 L 327.029 299.500 327.264 228.250 L 327.500 157 323 157.132 C 320.525 157.205, 312.200 157.840, 304.500 158.543 M 583.667 160.667 C 583.300 161.033, 583 171.402, 583 183.709 L 583 206.084 590.750 205.792 L 598.500 205.500 598.769 182.750 L 599.038 160 591.685 160 C 587.642 160, 584.033 160.300, 583.667 160.667 M 791.094 201.299 C 789.259 221.210, 787.699 239.255, 787.629 241.400 L 787.500 245.299 794.992 245.075 C 799.112 244.951, 802.561 244.771, 802.657 244.675 C 803.058 244.271, 795.454 166.119, 794.966 165.632 C 794.672 165.338, 792.930 181.389, 791.094 201.299 M 138 171.607 C 117.616 173.366, 109.784 176.387, 104.919 184.366 C 103.105 187.340, 103.007 190.027, 103.007 237 C 103.007 293.071, 102.630 290.382, 111.187 295.343 C 118.132 299.369, 125.341 300.210, 149.532 299.820 C 170.046 299.489, 171.848 299.309, 176.757 297.106 C 182.930 294.337, 187.661 289.365, 188.496 284.771 C 188.823 282.972, 188.958 258.775, 188.795 231 C 188.459 173.481, 189.070 177.347, 179.554 172.513 C 173.710 169.544, 164.282 169.339, 138 171.607 M 386.500 173.907 L 381.500 174.500 381.229 194.750 L 380.959 215 388.979 215 L 397 215 397 194 L 397 173 394.250 173.157 C 392.738 173.244, 389.250 173.581, 386.500 173.907 M 37 179.570 C 19.887 181.031, 15.569 181.977, 9.187 185.665 C 0.672 190.586, 1.008 188.314, 1.004 241.027 C 1 283.401, 1.154 287.776, 2.719 290.027 C 8.329 298.095, 12.809 299.245, 40.617 299.757 C 71.834 300.333, 80.254 298.186, 85.015 288.434 C 86.779 284.821, 87 282.290, 87 265.684 C 87 255.408, 86.816 247, 86.591 247 C 86.365 247, 78.706 248.575, 69.570 250.500 C 60.434 252.425, 52.743 254, 52.479 254 C 52.216 254, 52 260.300, 52 268 L 52 282 44 282 L 36 282 36 239.582 L 36 197.164 43.250 196.795 C 47.237 196.592, 50.837 196.581, 51.250 196.772 C 51.663 196.962, 52 204.525, 52 213.578 L 52 230.038 54.250 229.509 C 55.487 229.219, 61.675 227.838, 68 226.441 C 74.325 225.044, 81.188 223.456, 83.250 222.912 L 87 221.923 86.998 206.211 C 86.997 187.029, 86.247 184.891, 78.071 180.750 C 71.691 177.519, 63.714 177.290, 37 179.570 M 138.667 190.667 C 138.300 191.033, 138 211.527, 138 236.209 L 138 281.084 145.750 280.792 L 153.500 280.500 153.760 235.250 L 154.020 190 146.677 190 C 142.638 190, 139.033 190.300, 138.667 190.667 M 588.750 229.739 L 583 230.100 583 253.189 L 583 276.279 588.250 275.648 C 591.138 275.301, 594.737 275.013, 596.250 275.009 L 599 275 599 252 L 599 229 596.750 229.189 C 595.513 229.293, 591.913 229.541, 588.750 229.739", "logoBarPath": "M 828.500 86.569 C 799.900 88.945, 775.426 90.914, 774.112 90.944 C 771.801 90.998, 771.746 91.181, 772.394 96.699 C 772.763 99.833, 773.233 102.566, 773.439 102.772 C 773.890 103.223, 890.340 93.989, 890.871 93.461 C 891.075 93.258, 890.930 90.596, 890.549 87.546 L 889.856 82 885.178 82.125 C 882.605 82.193, 857.100 84.193, 828.500 86.569" };
function Logo({ className, title = "CompuBrain" }) {
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      className,
      viewBox: brandPaths.logoViewBox,
      role: title ? "img" : void 0,
      "aria-label": title || void 0,
      "aria-hidden": title ? void 0 : true,
      focusable: "false",
      children: [
        /* @__PURE__ */ jsx("path", { fillRule: "evenodd", fill: "currentColor", d: brandPaths.logoWordPath }),
        /* @__PURE__ */ jsx("path", { fillRule: "evenodd", fill: "var(--brand-orange)", d: brandPaths.logoBarPath })
      ]
    }
  );
}
function keepHyphenated(text) {
  const parts = text.split(/(\S*\w-\w\S*)/);
  if (parts.length === 1) return text;
  return parts.map(
    (p, i) => i % 2 === 1 ? /* @__PURE__ */ jsx("span", { style: { whiteSpace: "nowrap" }, children: p }, i) : /* @__PURE__ */ jsx(Fragment, { children: p }, i)
  );
}
function MegaMenu(props) {
  const { item } = props;
  if (!item.columns) return null;
  if (item.layout === "tabs") return /* @__PURE__ */ jsx(TabsMenu, { ...props });
  if (item.layout === "grid") return /* @__PURE__ */ jsx(GridMenu, { ...props });
  return /* @__PURE__ */ jsx(ColumnsMenu, { ...props });
}
const shellClass = (open, extra) => `mega${open ? " is-open" : ""} ${extra}`;
function LinkList({ links, onNavigate, className = "mega__list" }) {
  return /* @__PURE__ */ jsx("ul", { className, children: links.map((l) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, { to: l.href, onClick: onNavigate, children: [
    l.label,
    l.description && /* @__PURE__ */ jsx("span", { className: "mega__desc", children: keepHyphenated(l.description) })
  ] }) }, l.label)) });
}
function TabsMenu({ item, id, open, onNavigate }) {
  const columns = item.columns;
  const [active, setActive] = useState(0);
  const panelId = (i) => `${id}-panel-${i}`;
  return /* @__PURE__ */ jsx("div", { id, className: shellClass(open, "mega--tabs"), children: /* @__PURE__ */ jsxs("div", { className: "mega__inner", children: [
    /* @__PURE__ */ jsxs("div", { className: "mega__rail", children: [
      item.intro && /* @__PURE__ */ jsx("p", { className: "mega__eyebrow", children: item.intro }),
      /* @__PURE__ */ jsx("ul", { className: "mega__tabs", children: columns.map((c, i) => /* @__PURE__ */ jsx("li", { style: { order: i * 2 }, children: /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          className: "mega__tab",
          "aria-expanded": active === i,
          "aria-controls": panelId(i),
          onMouseEnter: () => window.matchMedia("(min-width: 1100px)").matches && setActive(i),
          onFocus: () => window.matchMedia("(min-width: 1100px)").matches && setActive(i),
          onClick: () => setActive((a) => a === i && !window.matchMedia("(min-width: 1100px)").matches ? null : i),
          children: [
            /* @__PURE__ */ jsx("span", { className: "mega__tab-num", "aria-hidden": "true", children: String(i + 1).padStart(2, "0") }),
            /* @__PURE__ */ jsx("span", { className: "mega__tab-label", children: c.heading.label }),
            /* @__PURE__ */ jsx(ChevronRight, { className: "mega__tab-icon", size: 16, strokeWidth: 1.5, "aria-hidden": "true" })
          ]
        }
      ) }, c.heading.label)) }),
      /* @__PURE__ */ jsxs(Link, { className: "mega__all", to: item.href, onClick: onNavigate, children: [
        "View all ",
        item.label.toLowerCase(),
        /* @__PURE__ */ jsx(ArrowRight, { size: 16, strokeWidth: 1.5, "aria-hidden": "true" })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "mega__panels", children: columns.map((c, i) => /* @__PURE__ */ jsxs("section", { id: panelId(i), className: "mega__panel", hidden: active !== i, style: { order: i * 2 + 1 }, "aria-label": c.heading.label, children: [
      /* @__PURE__ */ jsxs("div", { className: "mega__panel-head", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "mega__panel-title", children: c.heading.label }),
          c.heading.description && /* @__PURE__ */ jsx("p", { className: "mega__panel-desc", children: keepHyphenated(c.heading.description) })
        ] }),
        /* @__PURE__ */ jsxs(Link, { className: "mega__explore", to: c.heading.href, onClick: onNavigate, "aria-label": `Explore ${c.heading.label}`, children: [
          "Explore category",
          /* @__PURE__ */ jsx(ArrowRight, { size: 16, strokeWidth: 1.5, "aria-hidden": "true" })
        ] })
      ] }),
      c.groups ? /* @__PURE__ */ jsx("div", { className: "mega__groups", children: c.groups.map((g) => /* @__PURE__ */ jsxs("div", { className: "mega__group", children: [
        /* @__PURE__ */ jsx(Link, { className: "mega__subheading", to: g.heading.href, onClick: onNavigate, children: g.heading.label }),
        /* @__PURE__ */ jsx(LinkList, { links: g.links, onNavigate, className: "mega__list mega__list--plain" })
      ] }, g.heading.label)) }) : /* @__PURE__ */ jsx(LinkList, { links: c.links, onNavigate, className: "mega__list mega__list--ruled" })
    ] }, c.heading.label)) })
  ] }) });
}
function GridMenu({ item, id, open, onNavigate }) {
  const links = item.columns.flatMap((c) => c.links);
  return /* @__PURE__ */ jsx("div", { id, className: shellClass(open, "mega--grid"), children: /* @__PURE__ */ jsxs("div", { className: "mega__inner", children: [
    /* @__PURE__ */ jsxs("div", { className: "mega__rail", children: [
      /* @__PURE__ */ jsxs("p", { className: "mega__count", children: [
        links.length,
        /* @__PURE__ */ jsx("span", { children: item.label.toLowerCase() })
      ] }),
      item.intro && /* @__PURE__ */ jsx("p", { className: "mega__eyebrow", children: item.intro }),
      /* @__PURE__ */ jsxs(Link, { className: "mega__all", to: item.href, onClick: onNavigate, children: [
        "View all ",
        item.label.toLowerCase(),
        /* @__PURE__ */ jsx(ArrowRight, { size: 16, strokeWidth: 1.5, "aria-hidden": "true" })
      ] })
    ] }),
    /* @__PURE__ */ jsx(LinkList, { links, onNavigate, className: "mega__list mega__list--ruled mega__list--grid" })
  ] }) });
}
function ColumnsMenu({ item, id, open, onNavigate }) {
  const columns = item.columns;
  const many = columns.length > 1;
  return /* @__PURE__ */ jsx("div", { id, className: shellClass(open, `${many ? "mega--wide" : ""}${item.intro ? "" : " mega--plain"}`), children: /* @__PURE__ */ jsxs("div", { className: "mega__inner", children: [
    item.intro && /* @__PURE__ */ jsxs("div", { className: "mega__intro", children: [
      /* @__PURE__ */ jsx("p", { children: item.intro }),
      /* @__PURE__ */ jsxs(Link, { className: "link-arrow", to: item.href, onClick: onNavigate, children: [
        "View all ",
        item.label.toLowerCase()
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "mega__columns", children: columns.map((col) => /* @__PURE__ */ jsxs("div", { className: "mega__col", children: [
      /* @__PURE__ */ jsx(Link, { className: "mega__heading", to: col.heading.href, onClick: onNavigate, children: col.heading.label }),
      col.links.length > 0 && /* @__PURE__ */ jsx(LinkList, { links: col.links, onNavigate })
    ] }, col.heading.label)) })
  ] }) });
}
function MobileNavigation({ open, onToggle, controls }) {
  useEffect(() => {
    document.documentElement.classList.toggle("nav-locked", open);
    return () => document.documentElement.classList.remove("nav-locked");
  }, [open]);
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      className: `nav-toggle${open ? " is-open" : ""}`,
      "aria-expanded": open,
      "aria-controls": controls,
      onClick: onToggle,
      children: [
        /* @__PURE__ */ jsx("span", { className: "nav-toggle__label", children: open ? "Close" : "Menu" }),
        /* @__PURE__ */ jsxs("span", { className: "nav-toggle__bars", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx("span", {}),
          /* @__PURE__ */ jsx("span", {})
        ] })
      ]
    }
  );
}
function Header() {
  const [openItem, setOpenItem] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const headerRef = useRef(null);
  useEffect(() => {
    setOpenItem(null);
    setDrawer(false);
  }, [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpenItem(null);
        setDrawer(false);
      }
    };
    const onClick = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) setOpenItem(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);
  const close = () => {
    setOpenItem(null);
    setDrawer(false);
  };
  return /* @__PURE__ */ jsxs(
    "header",
    {
      ref: headerRef,
      className: `site-header${scrolled ? " is-scrolled" : ""}${openItem ? " has-mega" : ""}${drawer ? " drawer-open" : ""}`,
      onMouseLeave: () => setOpenItem(null),
      children: [
        /* @__PURE__ */ jsx("a", { className: "skip-link", href: "#main", children: "Skip to content" }),
        /* @__PURE__ */ jsxs("div", { className: "site-header__bar", children: [
          /* @__PURE__ */ jsx(Link, { to: "/", className: "site-header__logo", "aria-label": "CompuBrain home", onClick: close, children: /* @__PURE__ */ jsx(Logo, { title: "" }) }),
          /* @__PURE__ */ jsx(MobileNavigation, { open: drawer, onToggle: () => setDrawer((d) => !d), controls: "primary-nav" }),
          /* @__PURE__ */ jsx("nav", { id: "primary-nav", className: "primary-nav", "aria-label": "Primary", children: /* @__PURE__ */ jsx("ul", { className: "primary-nav__list", children: mainNav.map((item) => {
            const panelId = `mega-${item.label.toLowerCase()}`;
            const isOpen = openItem === item.label;
            return /* @__PURE__ */ jsxs(
              "li",
              {
                className: `primary-nav__item${item.columns ? " has-children" : ""}${isOpen ? " is-open" : ""}`,
                onMouseEnter: () => item.columns && window.matchMedia("(min-width: 1100px)").matches && setOpenItem(item.label),
                children: [
                  /* @__PURE__ */ jsx(
                    NavLink,
                    {
                      to: item.href,
                      className: "primary-nav__link",
                      onClick: close,
                      end: item.href === "/",
                      children: item.label
                    }
                  ),
                  item.columns && /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      className: "primary-nav__expand",
                      "aria-expanded": isOpen,
                      "aria-controls": panelId,
                      "aria-label": `${isOpen ? "Hide" : "Show"} ${item.label} menu`,
                      onClick: () => setOpenItem(isOpen ? null : item.label),
                      children: /* @__PURE__ */ jsx(ChevronDown, { size: 16, strokeWidth: 1.5, "aria-hidden": "true" })
                    }
                  ),
                  /* @__PURE__ */ jsx(MegaMenu, { item, id: panelId, open: isOpen, onNavigate: close })
                ]
              },
              item.label
            );
          }) }) })
        ] })
      ]
    }
  );
}
const basePath = "/";
const siteUrl = "https://compubrain.com";
const chatApiUrl = "https://agent.compubrain.net.in";
const chatSiteId = "compubrain";
const deploy = {
  basePath,
  siteUrl,
  chatApiUrl,
  chatSiteId
};
const BASE_PATH = deploy.basePath;
const BASE_ROOT = BASE_PATH.replace(/\/$/, "");
const withBase = (path) => {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\?)/i.test(path)) return path;
  const rel = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_ROOT}${rel}` || "/";
};
const SITE_URL = deploy.siteUrl.replace(/\/$/, "");
const CANONICAL_BASE = `${SITE_URL}${deploy.basePath.replace(/\/$/, "")}`;
const company = {
  legalName: "CompuBrain Private Limited",
  name: "CompuBrain",
  tagline: "Business | Technology | Innovations",
  motto: "Here to make THE INTERNET a better place.",
  mission: "To use expansive services and technological expertise to build growth solutions that enable SMEs and MSMEs to make data-driven decisions.",
  description: "CompuBrain Private Limited is a technology consultancy and digital agency headquartered in Ahmedabad, Gujarat, India. Founded in 2006 by Bijoy Patel, it delivers consulting, domains and hosting, website and e-commerce development, performance marketing, SEO, branding, social media, photo and video, and in-house products.",
  foundingYear: 2006,
  founder: "Bijoy Patel",
  theme2026: "Transcend. Command.",
  email: "info@compubrain.com",
  phone: "+91 95121 50000",
  phoneHref: "tel:+919512150000",
  whatsapp: "+91 75748 50000",
  whatsappHref: "https://wa.me/917574850000?text=Hi%2C%20I%20contacted%20you%20through%20your%20website",
  madeIn: "Made in Gujarat",
  logo: `${CANONICAL_BASE}/brand/compubrain-logo.svg`,
  ogImage: `${CANONICAL_BASE}/images/compubrain-technology-consultancy-ahmedabad-og.jpg`
};
const metrics = {
  clients: { value: "5,300+", label: "Qualified clients" },
  projects: { value: "100K+", label: "Projects delivered" },
  industries: { value: "45+", label: "Industries served" },
  years: { value: "20+", label: "Years since 2006" },
  retention: { value: "90%", label: "Clients who return for new products" },
  team: { value: "116", label: "CompuBrainers" },
  domains: { value: "18,000+", label: "Domains kept & hosted" },
  websites: { value: "10,500+", label: "Websites developed & published" },
  socialAccounts: { value: "300+", label: "Social media accounts managed" },
  saasProducts: { value: "11", label: "In-house products" }
};
const team = [
  { value: "80+", label: "Engineers & programmers" },
  { value: "16+", label: "Graphic designers" },
  { value: "12+", label: "Copy & content writers" },
  { value: "6+", label: "Business analysts" },
  { value: "2+", label: "Video & photographers" }
];
const offices = [
  {
    id: "head-office",
    name: "Head Office",
    building: "Units 1203, 1204, 1205, Aaron Spectra",
    street: "Behind Rajpath Club, Rajpath Rangoli Road",
    locality: "Bodakdev",
    city: "Ahmedabad",
    region: "Gujarat",
    postalCode: "380054",
    country: "IN",
    plusCode: "2GM4+G4",
    lat: 23.0338734,
    lng: 72.5051071
  },
  {
    id: "development-centre",
    name: "Development Centre",
    building: "CompuBrain House, #8 Anjali Society",
    street: "CompuBrain Road",
    locality: "Maninagar",
    city: "Ahmedabad",
    region: "Gujarat",
    postalCode: "380008",
    country: "IN",
    plusCode: "XJR2+97",
    lat: 22.9909537,
    lng: 72.6007265
  }
];
const mapsUrl = (o) => `https://www.google.com/maps/search/?api=1&query=${o.lat},${o.lng}`;
const departments = [
  { id: "website", name: "Website Projects", phone: "+91 95121 50000", topics: "Websites, domains, hosting, general enquiries" },
  { id: "sem", name: "Search Engine Marketing", phone: "+91 95122 50000", topics: "SEO, Google Business Profile, ORM, AEO" },
  { id: "digital", name: "Digital Marketing", phone: "+91 95123 50000", topics: "Google & Meta ads, social media marketing" },
  { id: "ecommerce", name: "Ecommerce", phone: "+91 63597 50000", topics: "Online stores, Shopify, WooCommerce, Magento" },
  { id: "saas", name: "Products", phone: "+91 63598 50000", topics: "Product demos and implementations" },
  { id: "sales", name: "Sales & Public Relations", phone: "+91 63599 50000", topics: "New business, partnerships, media" },
  { id: "hr", name: "Human Relationship (HR)", phone: "+91 70263 50000", topics: "Careers and internships" },
  { id: "influencers", name: "Influencers Marketing", phone: "+91 70264 50000", topics: "Influencer campaigns and creator partnerships" },
  { id: "developers", name: "Developers Team", phone: "+91 70265 50000", topics: "Technical integrations and APIs" },
  { id: "accounts", name: "Accounts", phone: "+91 75748 50000", topics: "Billing, invoices, payments" },
  { id: "support", name: "Projects Support", phone: "+91 72783 50000", topics: "Support for live projects" },
  { id: "photography", name: "Photography", phone: "+91 83968 50000", topics: "Photo, video and drone shoots" }
];
const careers = {
  endpoint: withBase("/api/careers.php"),
  email: "info@compubrain.com",
  /** "Department you are interested in" — the order shown in the dropdown */
  departments: [
    "Internship Program",
    "Sales & Marketing",
    "Management",
    "Engineering",
    "Branding",
    "Design & Production",
    "Photo/Videography",
    "Content Production",
    "Search & Performance",
    "Client Communication",
    "Analyst",
    "Human Resource",
    "Video Production",
    "Network Administration",
    "Finance & Accounts"
  ],
  /** CV: PDF, Word or image, up to resumeMaxMb (keep in sync with careers.php) */
  resumeAccept: ".pdf,.doc,.docx,.jpg,.jpeg,.png",
  resumeTypes: ["pdf", "doc", "docx", "jpg", "jpeg", "png"],
  resumeMaxMb: 5
};
const recaptcha = {
  siteKey: "6LfrDbgZAAAAAELYxafcuzlkgVKBiKYE0X-ehR2l"
};
const contactForm = {
  endpoint: withBase("/api/contact.php"),
  defaultCountryCode: "+91",
  otpLength: 6
};
const telHref = (phone) => `tel:${phone.replace(/[^+\d]/g, "")}`;
const waHref = (phone, text) => `https://wa.me/${phone.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
const socials = [
  { id: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/company/compubrain" },
  { id: "instagram", label: "Instagram", url: "https://www.instagram.com/compubrain/" },
  { id: "x", label: "X (Twitter)", url: "https://twitter.com/compubrain" },
  { id: "facebook", label: "Facebook", url: "https://www.facebook.com/CompuBrain" },
  { id: "youtube", label: "YouTube", url: "https://www.youtube.com/@compu-brain" },
  { id: "threads", label: "Threads", url: "https://www.threads.net/@compubrain" }
];
const partners = ["Meta", "AWS", "Microsoft", "Google", "GoDaddy"];
const values = [
  { title: "Client Value Creation", text: "Improve clients' business performance, build long-term relationships and focus on execution excellence." },
  { title: "Integrity", text: "Build trust through responsibility, ethical conduct and honest, open discussion." },
  { title: "E-Network", text: "Mobilise the team to deliver services to clients anywhere in the world." },
  { title: "Stewardship", text: "Build a lasting heritage; mentor, train and develop skills; meet commitments on quality, quantity and response time." },
  { title: "Best People", text: "Give clients access to top talent, delivered with enthusiasm." },
  { title: "Respect for the Individual", text: "Value diversity and inclusion, and treat people the way you would want to be treated." }
];
const yearlyThemes = [
  ["2014", "Simplify. Expand."],
  ["2015", "Organize. Transform."],
  ["2016", "Enhance. Amplify."],
  ["2017", "Influence. Emerge."],
  ["2018", "Measure. Precede."],
  ["2019", "Invest. Multiply."],
  ["2020", "Accrue. Foster."],
  ["2021", "Regularize. Federate."],
  ["2022", "Cumulate. Elevate."],
  ["2023", "Educate. Enable."],
  ["2024", "Inspire. Propel."],
  ["2025", "Exemplify. Proliferate."],
  ["2026", "Transcend. Command."]
];
const testimonials = [
  {
    name: "Dushyant Goswami",
    role: "Managing Director",
    organization: "Suvidha Projects",
    image: "person-dushyant-goswami",
    quote: "I have known Bijoy for more than 8 years now and have been associated with CompuBrain Private Limited since then. I sometimes fall short of words to describe how technocrat Bijoy himself is which reflects the same in his entire team and in their products that they offer. The team has always been by our side at any given point of the time to resolve our needs and issues for which we have high regards for them."
  },
  {
    name: "Khushboo Chandrakant Doshi",
    role: "Managing Director",
    organization: "Rajoo Engineers Limited",
    image: "person-khushboo-doshi",
    quote: "CompuBrain Private Limited stands out for their results-driven strategies and exceptional customer service. Working with them not only boosted our conversion rates but also made the journey toward digital success truly rewarding."
  }
];
const clientLogos = [
  "Zydus Lifesciences",
  "The Arvind Store",
  "Gujarat Cyber Crime",
  "Adani",
  "Piramal",
  "Standard Chartered",
  "Disney+ Hotstar",
  "Future Group",
  "Balaji Wafers",
  "Mamata Group",
  "Sun Builders",
  "Rajoo Engineers",
  "Patang Hotel",
  "KBG Club",
  "Suvidha Projects",
  "Arvind SmartSpaces"
];
const core = (e) => ({
  ...e,
  kind: "core",
  parent: e.slug,
  hasPage: true
});
const sub = (parent, e) => ({ ...e, kind: "sub", parent });
const coreServices = [
  core({
    slug: "technology-consultancy",
    name: "Technology Consultancy",
    summary: "Independent advice on technology, digital, e-commerce, search, brand and IT infrastructure — from assessment to roadmap to rollout.",
    tags: ["Technology Consulting", "Digital Marketing Consulting", "Social Media Consulting", "Ecommerce Consulting", "Search Marketing Consulting", "Website Consulting", "Brand Consulting", "IT Infrastructure Consulting", "AI Consulting"],
    visual: { tone: "ink" },
    legacy: ["/technology-consultancy.html"]
  }),
  core({
    slug: "domain-hosting-services",
    name: "Domain Keeping & Hosting",
    summary: "Domain registration, premium domains, SSL, AWS, VPS and dedicated hosting, and business email — 18,000+ domains kept and hosted.",
    tags: ["Domain Registration", "Premium Domain Buying", "Domain Broker Services", "SSL Certificates", "Dedicated Hosting", "AWS Hosting", "VPS Hosting", "Email Hosting & Management"],
    visual: { tone: "navy" },
    legacy: ["/domain-keeping-and-hosting-services.html"]
  }),
  core({
    slug: "website-development",
    name: "Website Design & Development",
    summary: "Websites, e-commerce stores, CMS builds, landing pages, APIs and maintenance — 10,500+ websites developed and published.",
    tags: ["HTML Website", "Static Website", "Dynamic Website", "Mobile First Website", "Mobile Website", "Microsites & Landing Pages", "Content Management Systems", "Ecommerce Websites", "Custom Web Development", "Website Maintenance", "API Services"],
    visual: { tone: "sand" },
    legacy: ["/website-designing-and-development.html"]
  }),
  core({
    slug: "performance-marketing",
    name: "Performance Marketing",
    summary: "Google and Meta advertising paid against outcomes — leads, sales and conversions — with measurable reporting.",
    tags: ["Meta Ads", "Lead Generation", "Video Ads", "Page Promotion", "Post Promotion", "Google Ads", "Search Ads", "Display Ads", "YouTube Ads", "Remarketing Ads"],
    visual: { tone: "stone" },
    legacy: ["/performance-marketing.html"]
  }),
  core({
    slug: "search-engine-marketing",
    name: "Search Engine Marketing (SEM)",
    summary: "Paid search on a pay-per-click model with keyword strategy, A/B-tested ad copy and conversion tracking.",
    tags: ["Google Search Ads", "PPC Management", "Keyword Research", "A/B Testing", "Bing Ads", "Conversion Tracking"],
    visual: { tone: "white" },
    legacy: ["/search-engine-marketing.html"]
  }),
  core({
    slug: "seo-services",
    name: "Search Engine Optimization (SEO)",
    summary: "On-page and off-page SEO, Google Business Profile, reputation management, directory listings, content and Answer Engine Optimization.",
    tags: ["On-page Optimization", "Off-page Optimization", "Google Business Listing", "Online Reputation Management", "Directory Listing", "Content Marketing", "Answer Engine Optimization", "Generative Engine Optimization", "Local SEO", "Technical SEO"],
    visual: { tone: "white" },
    legacy: []
  }),
  core({
    slug: "branding",
    name: "Branding Services",
    summary: "Naming, brand books, identity design, writing, packaging and print — brand strategy carried across every touchpoint.",
    tags: ["Branding", "Naming", "Brand Book", "Writing", "Designing", "Packaging", "Printing", "Brand Strategy", "Logo Design"],
    visual: { tone: "orange" },
    legacy: ["/branding-services.html"]
  }),
  core({
    slug: "photography-videography",
    name: "Photography & Videography",
    summary: "Product, infrastructure, team and ad shoots, 360° drone imagery, corporate films, ad films and reels.",
    tags: ["Product Photoshoot", "Infrastructure Photoshoot", "Team Photoshoot", "Ad Shoot", "360° Drone Photography", "Product Videography", "Infrastructure Videography", "Corporate Films", "Video Ad Films", "Reel Shoot", "360° Drone Videography"],
    visual: { tone: "ink" },
    legacy: ["/products/photography/"]
  }),
  core({
    slug: "social-media-marketing",
    name: "Social Media Marketing",
    summary: "Strategy, content, page management, influencers, ads, listening and social commerce — 300+ social accounts managed.",
    tags: ["Page/Profile Creation & Maintenance", "Campaign Writing & Designing", "Facebook Marketing", "Instagram Marketing", "YouTube Marketing", "Pinterest Marketing", "Twitter/X Marketing", "Page Management", "Profile Management", "Influencer Marketing", "Social Media Advertising", "Social Media Listening", "Social Commerce"],
    visual: { tone: "orange" },
    legacy: ["/social-media-marketing.html"]
  }),
  core({
    slug: "broadcasting-services",
    name: "Broadcasting Services",
    summary: "WhatsApp for Business, bulk email and SMS campaigns, delivered on CompuBrain’s own NetworkKing and Cortal platforms.",
    tags: ["WhatsApp for Business", "WhatsApp Business API", "Email Marketing", "SMS Marketing", "Bulk Messaging", "WhatsApp Chatbots"],
    visual: { tone: "green" },
    legacy: []
  }),
  core({
    slug: "resource-hiring",
    name: "Resource Hiring",
    summary: "Dedicated developers, designers, writers, SEO, IT, social media specialists and photographers working as an extension of your team.",
    tags: ["Developers", "Content Writers", "Graphic Designers", "SEO Specialists", "IT Specialists", "Social Media Specialists", "Photographers"],
    visual: { tone: "sage" },
    legacy: []
  })
];
const subServices = [
  // Domain & hosting
  sub("domain-hosting-services", { slug: "domain-registration", name: "Domain Registration", hasPage: true, summary: "Choose, register, protect, renew and transfer domains across .com, .in, .org, .co, .shop, .tech and more.", tags: ["Domain transfer", "WHOIS privacy", "Auto-renewal", "DNS"], visual: { tone: "navy" }, legacy: ["/domain-registration.html"] }),
  sub("domain-hosting-services", { slug: "premium-domain-buying", name: "Premium Domain Buying", hasPage: true, summary: "Acquire short, brandable, keyword-rich domains with history checks and negotiation support.", tags: ["Domain brokerage", "Domain negotiation", "Branded domains", "Domain history check"], visual: { tone: "yellow" }, legacy: ["/premium-domain-buying.html"] }),
  sub("domain-hosting-services", { slug: "ssl-certificates", name: "SSL Certificates", hasPage: true, summary: "Supply and installation of DV, OV, EV and wildcard SSL certificates.", tags: ["DV SSL", "OV SSL", "EV SSL", "Wildcard SSL", "HTTPS"], visual: { tone: "stone" }, legacy: ["/ssl-certificate.html"] }),
  sub("domain-hosting-services", { slug: "aws-hosting", name: "AWS Hosting", hasPage: true, summary: "Set-up, migration and management on EC2, Lightsail, S3, Elastic Beanstalk and Amplify.", tags: ["Amazon EC2", "Lightsail", "S3", "Cloud migration"], visual: { tone: "ink" }, legacy: ["/aws-hosting.html"] }),
  sub("domain-hosting-services", { slug: "vps-hosting", name: "VPS Hosting", hasPage: true, summary: "Isolated Linux or Windows virtual private servers with managed options.", tags: ["Linux VPS", "Windows VPS", "Managed VPS"], visual: { tone: "sand" }, legacy: ["/vps-hosting.html"] }),
  sub("domain-hosting-services", { slug: "dedicated-hosting", name: "Dedicated Hosting", hasPage: true, summary: "A whole physical server with root access, custom firewalls and optional management.", tags: ["Dedicated server", "Root access", "Managed server"], visual: { tone: "navy" }, legacy: ["/dedicated-hosting.html"] }),
  sub("domain-hosting-services", { slug: "email-hosting", name: "Email Hosting & Management", hasPage: true, summary: "Custom-domain business email on Google Workspace, Microsoft 365 or managed mail servers.", tags: ["Google Workspace", "Microsoft 365", "Business email", "Spam filtering"], visual: { tone: "white" }, legacy: ["/email-hosting-and-management.html"] }),
  // Website
  sub("website-development", { slug: "ecommerce-website-development", name: "Ecommerce Websites", hasPage: true, summary: "Online stores on Shopify, WooCommerce and Magento with payments, social integration and maintenance.", tags: ["Shopify", "WooCommerce", "Magento", "Payment gateway integration"], visual: { tone: "sand" }, legacy: ["/ecommerce-websites.html"] }),
  sub("website-development", { slug: "cms-development", name: "Content Management Systems", hasPage: true, summary: "WordPress, Drupal, Joomla, Magento, Shopify and headless CMS builds your team can update.", tags: ["WordPress", "Drupal", "Joomla", "Headless CMS", "Intranet CMS"], visual: { tone: "stone" }, legacy: ["/cms.html"] }),
  sub("website-development", { slug: "custom-web-development", name: "Custom Web Development", hasPage: true, summary: "Bespoke web applications on React, Node.js, Laravel and Django for workflows off-the-shelf tools cannot handle.", tags: ["React", "Node.js", "Laravel", "Django", "Web applications"], visual: { tone: "ink" }, legacy: ["/custom-website-development.html"] }),
  sub("website-development", { slug: "mobile-first-website-design", name: "Mobile First Website", hasPage: true, summary: "Websites designed for the phone first, then scaled up to tablet and desktop.", tags: ["Responsive design", "Mobile UX", "Core Web Vitals"], visual: { tone: "white" }, legacy: ["/mobile-first-website.html", "/mobile-website.html"] }),
  sub("website-development", { slug: "static-website-development", name: "Static Website", hasPage: true, summary: "Fast, secure static and HTML websites, including static-site generators such as Hugo, Jekyll and Gatsby.", tags: ["HTML5 website", "Hugo", "Jekyll", "Gatsby"], visual: { tone: "sage" }, legacy: ["/static-website.html", "/html-website.html"] }),
  sub("website-development", { slug: "landing-page-development", name: "Microsites & Landing Pages", hasPage: true, summary: "Campaign landing pages and microsites built to convert paid and organic traffic.", tags: ["Landing pages", "Microsites", "Conversion optimisation"], visual: { tone: "orange" }, legacy: ["/microsites-and-landing-pages.html"] }),
  sub("website-development", { slug: "api-development-integration", name: "API Services", hasPage: true, summary: "Custom APIs and third-party integrations — payments, maps, social — in REST, SOAP and GraphQL.", tags: ["REST API", "GraphQL", "SOAP", "Payment gateway API", "Integrations"], visual: { tone: "navy" }, legacy: ["/api-services.html"] }),
  sub("website-development", { slug: "website-maintenance", name: "Website Repairs & Maintenance", hasPage: true, summary: "Updates, bug fixes, security monitoring, backups and CMS/plugin upkeep for live websites.", tags: ["Website support", "Security updates", "Backups", "Bug fixes"], visual: { tone: "stone" }, legacy: ["/website-maintenance-services.html"] }),
  sub("website-development", { slug: "website-development#capabilities", name: "Dynamic Website", hasPage: false, summary: "Database-driven websites whose content updates from a CMS or application.", tags: ["PHP", "Database-driven"], visual: { tone: "sand" }, legacy: ["/dynamic-website.html"] }),
  // Performance marketing
  sub("performance-marketing", { slug: "meta-ads", name: "Meta Ads", hasPage: true, summary: "Facebook and Instagram campaigns for leads, video views, page and post promotion.", tags: ["Facebook Ads", "Instagram Ads", "Lead Ads", "Meta Pixel", "Lookalike audiences"], visual: { tone: "navy" }, legacy: ["/meta-ads.html"] }),
  sub("performance-marketing", { slug: "google-ads", name: "Google Ads", hasPage: true, summary: "Search, Display, YouTube, Shopping and Remarketing campaigns managed for conversions.", tags: ["Search Ads", "Display Ads", "YouTube Ads", "Shopping Ads"], visual: { tone: "white" }, legacy: ["/google-ads.html"] }),
  sub("performance-marketing", { slug: "lead-generation", name: "Lead Generation", hasPage: true, summary: "Paid lead campaigns on Meta and Google that feed straight into your sales pipeline.", tags: ["Lead ads", "Lead forms", "DigiDend integration", "Cost per lead"], visual: { tone: "orange" }, legacy: ["/lead-generation.html"] }),
  sub("performance-marketing", { slug: "remarketing-ads", name: "Remarketing Ads", hasPage: true, summary: "Re-engage visitors who left without converting, across Google and Meta.", tags: ["Retargeting", "Audience lists", "Frequency capping"], visual: { tone: "stone" }, legacy: ["/remarketing-ads.html"] }),
  sub("performance-marketing", { slug: "video-ads", name: "Video Ads", hasPage: true, summary: "In-stream, bumper, Reels and social video campaigns with creative produced in-house.", tags: ["YouTube in-stream", "Bumper ads", "Reels ads", "OTT"], visual: { tone: "ink" }, legacy: ["/video-ads.html"] }),
  // SEM
  sub("search-engine-marketing", { slug: "generative-engine-optimization", name: "Generative Engine Optimization (GEO)", hasPage: true, summary: "Make your brand visible, accurate and cited in ChatGPT, Gemini, Claude, Perplexity and Copilot answers.", tags: ["GEO", "AI visibility", "LLM citations", "Entity consistency"], visual: { tone: "navy" }, legacy: [] }),
  sub("search-engine-marketing", { slug: "answer-engine-optimization", name: "Answer Engine Optimization (AEO)", hasPage: true, summary: "Be the direct answer in featured snippets, Google AI Overviews and voice search.", tags: ["AEO", "Featured snippets", "AI Overviews", "Voice search", "FAQ schema"], visual: { tone: "ink" }, legacy: ["/answer-engine-optimization.html"] }),
  sub("search-engine-marketing", { slug: "search-engine-marketing#capabilities", name: "Google Search Ads (PPC)", hasPage: false, summary: "Keyword-targeted pay-per-click ads on Google Search.", tags: ["PPC", "Keyword bidding"], visual: { tone: "white" } }),
  // SEO
  sub("seo-services", { slug: "on-page-off-page-seo", name: "On-page & Off-page Optimization", hasPage: true, summary: "Technical and content fixes on your site, plus authority building off it.", tags: ["Technical SEO", "Backlinks", "Keyword research", "Site speed"], visual: { tone: "stone" }, legacy: ["/on-page-and-off-page-optimization.html"] }),
  sub("seo-services", { slug: "google-business-profile", name: "Google Business Listing", hasPage: true, summary: "Set-up and optimisation of Google Business Profile for Maps and local search.", tags: ["Google Maps", "Local SEO", "Reviews", "Local pack"], visual: { tone: "white" }, legacy: ["/google-business-listing.html"] }),
  sub("seo-services", { slug: "online-reputation-management", name: "Online Reputation Management", hasPage: true, summary: "Monitor and influence what people see about your brand in search, reviews and social.", tags: ["ORM", "Review management", "Brand monitoring"], visual: { tone: "sand" }, legacy: ["/online-reputation-management.html"] }),
  // Branding
  sub("branding", { slug: "naming", name: "Naming", hasPage: true, summary: "Company and product names checked for domains, trademarks and cross-cultural meaning.", tags: ["Brand naming", "Product naming", "Trademark check", "Domain check"], visual: { tone: "orange" }, legacy: ["/naming.html"] }),
  sub("branding", { slug: "brand-book", name: "Brand Book", hasPage: true, summary: "Brand guidelines covering story, logo rules, colour, typography, tone and do’s and don’ts.", tags: ["Brand guidelines", "Style guide", "Visual identity"], visual: { tone: "ink" }, legacy: ["/brand-book.html"] }),
  sub("branding", { slug: "branding#capabilities", name: "Writing", hasPage: false, summary: "Brand copy, taglines, company profiles and website content.", tags: ["Copywriting", "Company profile writing"], visual: { tone: "sand" }, legacy: ["/writing.html"] }),
  sub("branding", { slug: "branding#capabilities", name: "Designing", hasPage: false, summary: "Logos, brochures, catalogues, banners and campaign creative.", tags: ["Logo design", "Brochure design"], visual: { tone: "stone" }, legacy: ["/designing.html"] }),
  sub("branding", { slug: "branding#capabilities", name: "Packaging", hasPage: false, summary: "Packaging design that carries the brand system onto the shelf.", tags: ["Packaging design", "Label design"], visual: { tone: "sand" }, legacy: ["/packaging.html"] }),
  sub("branding", { slug: "branding#capabilities", name: "Printing", hasPage: false, summary: "Print production for brand collateral.", tags: ["Print collateral", "Stationery"], visual: { tone: "stone" }, legacy: ["/printing.html"] }),
  // Photo & video
  sub("photography-videography", { slug: "product-photography", name: "Product Photoshoot", hasPage: true, summary: "Studio and lifestyle product photography with retouching for e-commerce and catalogues.", tags: ["E-commerce photography", "Catalogue shoots", "Jewellery", "Food", "Fashion"], visual: { tone: "sand" }, legacy: ["/product-photoshoot.html", "/products/photography/ecommerce.html", "/products/photography/jewellery.html", "/products/photography/food.html", "/products/photography/garments.html", "/products/photography/FashionModels.html", "/products/photography/hospitality.html"] }),
  sub("photography-videography", { slug: "drone-photography", name: "360° Drone Photography", hasPage: true, summary: "Aerial photos, 360° panoramas and virtual tours, typically delivered in 24–48 hours.", tags: ["Aerial photography", "Virtual tours", "360° panorama", "Drone videography"], visual: { tone: "ink", image: "svc-drone" }, legacy: ["/360-drone-photography.html"] }),
  sub("photography-videography", { slug: "corporate-ad-films", name: "Corporate & Ad Films", hasPage: true, summary: "Corporate films, video ad films and reels from concept and script to edit and distribution.", tags: ["Corporate film", "Ad film", "Reels", "Product videos"], visual: { tone: "stone" }, legacy: ["/corporate-and-ad-films.html"] }),
  // Social media
  sub("social-media-marketing", { slug: "page-management", name: "Page Management", hasPage: true, summary: "Content calendars, posting, engagement and monthly analytics across your social profiles.", tags: ["Content calendar", "Community management", "Profile management", "Facebook", "Instagram", "LinkedIn"], visual: { tone: "sand" }, legacy: ["/page-management-services.html"] }),
  sub("social-media-marketing", { slug: "influencer-marketing", name: "Influencer Marketing", hasPage: true, summary: "Find, brief and track creators — sponsored posts, gifting, affiliates and ambassadors.", tags: ["Creator partnerships", "Brand ambassadors", "Instagram influencers"], visual: { tone: "orange" }, legacy: ["/influencer-marketing.html"] }),
  sub("social-media-marketing", { slug: "social-media-listening", name: "Social Media Listening", hasPage: true, summary: "Real-time tracking of brand mentions, sentiment and trends with weekly or monthly reports.", tags: ["Sentiment analysis", "Brand monitoring", "Trend tracking"], visual: { tone: "ink" }, legacy: ["/social-media-listening.html"] }),
  sub("social-media-marketing", { slug: "social-commerce", name: "Social Commerce", hasPage: true, summary: "Sell directly on Instagram Shopping, Facebook and YouTube live shopping.", tags: ["Instagram Shopping", "Facebook Shop", "Live shopping"], visual: { tone: "stone" }, legacy: ["/social-commerce.html"] }),
  // Dedicated sub-service pages (one per Services-page card)
  sub("technology-consultancy", { slug: "technology-consulting", name: "Technology Consulting", hasPage: true, summary: "Senior technology judgement on demand: what to build, what to buy, what to modernise and what to leave alone.", tags: ["Build vs buy", "Platform selection", "Modernisation", "Cloud adoption"], visual: { tone: "stone" }, legacy: [] }),
  sub("technology-consultancy", { slug: "application-consulting", name: "Application Consulting", hasPage: true, summary: "Advice on the business applications your teams use every day: which to adopt, how to customise them, and how they should connect.", tags: ["Lead management & CRM", "Sales ERP", "Ticketing & customer care", "Document automation"], visual: { tone: "sand" }, legacy: [] }),
  sub("technology-consultancy", { slug: "data-consulting", name: "Data Consulting", hasPage: true, summary: "Data strategy, tracking, reporting and dashboards so decisions rest on numbers your whole team trusts.", tags: ["Website & Google Analytics", "Google & Meta ads", "Lead forms & CRM", "Sales & customer care"], visual: { tone: "white" }, legacy: [] }),
  sub("technology-consultancy", { slug: "digital-marketing-consulting", name: "Digital Marketing Consulting", hasPage: true, summary: "A clear digital marketing plan: which channels to use, how much to spend on each, and how to know it is working.", tags: ["Google Ads & YouTube", "Meta (Facebook & Instagram)", "Email", "WhatsApp & SMS"], visual: { tone: "stone" }, legacy: [] }),
  sub("technology-consultancy", { slug: "social-media-consulting", name: "Social Media Consulting", hasPage: true, summary: "A social media strategy your team can run: the right platforms, a workable content operation, and a clear role for influencers and social commerce.", tags: ["Instagram & Facebook", "LinkedIn", "YouTube", "Threads & X"], visual: { tone: "sand" }, legacy: [] }),
  sub("technology-consultancy", { slug: "ecommerce-consulting", name: "eCommerce Consulting", hasPage: true, summary: "Decide how to sell online before you spend: channel, platform, payments, catalogue and logistics, planned together.", tags: ["Shopify", "WooCommerce", "Magento", "Marketplaces"], visual: { tone: "white" }, legacy: [] }),
  sub("technology-consultancy", { slug: "search-marketing-consulting", name: "Search Marketing Consulting", hasPage: true, summary: "Know where to invest in search: which keywords, which mix of SEO and paid search, and how to show up in AI answers.", tags: ["SEO", "Paid search", "Answer Engine Optimization", "Google Business Profile"], visual: { tone: "stone" }, legacy: [] }),
  sub("technology-consultancy", { slug: "website-consulting", name: "Website Consulting", hasPage: true, summary: "Plan your website properly before anyone writes code: platform, structure, performance and measurement.", tags: ["HTML", "CMS", "E-commerce", "Custom web application"], visual: { tone: "sand" }, legacy: [] }),
  sub("technology-consultancy", { slug: "brand-consulting", name: "Brand Consulting", hasPage: true, summary: "Positioning, naming and identity decisions made deliberately, so your brand stays consistent from website to packaging.", tags: ["Positioning", "Brand architecture", "Naming", "Identity direction"], visual: { tone: "white" }, legacy: [] }),
  sub("technology-consultancy", { slug: "it-infrastructure-consulting", name: "IT Infrastructure Consulting", hasPage: true, summary: "Hardware, networks, servers, hosting and email planned as one dependable foundation for your business.", tags: ["Hardware & devices", "Office networks", "Servers & storage", "Hosting & cloud"], visual: { tone: "stone" }, legacy: [] }),
  sub("technology-consultancy", { slug: "cyber-security-consulting", name: "Cyber Security Consulting", hasPage: true, summary: "Find and close the security gaps in your websites, hosting, email and network before someone else finds them.", tags: ["Websites & CMS", "Hosting & servers", "Business email", "Office network"], visual: { tone: "sand" }, legacy: [] }),
  sub("domain-hosting-services", { slug: "ipp-domain-registration", name: "IPP Domain Registration", hasPage: true, summary: "Register the domains around your brand name — key extensions, spellings and variants — so they stay yours and nobody else can use them.", tags: ["Brand domain audit", "Registration in your name", "Redirects to your main site", "Renewal tracking"], visual: { tone: "white" }, legacy: [] }),
  sub("domain-hosting-services", { slug: "search-name-domain-registration", name: "Search Name Domain Registration", hasPage: true, summary: "Tell us your business and the name you have in mind; we search what is available, shortlist the best options and register the one you choose.", tags: ["Availability search", "Shortlist of options", "Alternative suggestions", "Registration of your pick"], visual: { tone: "stone" }, legacy: [] }),
  sub("domain-hosting-services", { slug: "domain-broker-service", name: "Domain Broker Service", hasPage: true, summary: "A domain broker who handles the deal for you — curated branded domains through Branding Square, discreet negotiation and a safe transfer.", tags: ["Curated branded names", "Ownership checks", "Discreet negotiation", "Secure transfer"], visual: { tone: "sand" }, legacy: [] }),
  sub("domain-hosting-services", { slug: "domain-investing", name: "Domain Investing", hasPage: true, summary: "Invest in premium, memorable domain names for enhanced branding — and keep the portfolio checked, renewed and ready to use.", tags: ["Name assessment", "History checks", "Acquisition", "Portfolio renewals"], visual: { tone: "white" }, legacy: [] }),
  sub("domain-hosting-services", { slug: "shared-hosting", name: "Shared Hosting", hasPage: true, summary: "Simple, secure shared hosting for small and medium websites — set up, secured and supported by the team that keeps your domain.", tags: ["Brochure and company websites", "Portfolios and blogs", "Small to medium sites with moderate traffic"], visual: { tone: "stone" }, legacy: [] }),
  sub("website-development", { slug: "ecommerce-maintenance", name: "eCommerce Maintenance Services", hasPage: true, summary: "Keep your online store selling: platform and plugin updates, checkout and payment checks, security, backups and catalogue support for live stores.", tags: ["Shopify", "WooCommerce", "Magento"], visual: { tone: "sand" }, legacy: [] }),
  sub("website-development", { slug: "website-repairs", name: "Website Repairs & Services", hasPage: true, summary: "Even well-built websites need fixing sometimes. We find what broke, fix it, and make the site work better — whoever built it.", tags: ["Broken layouts & features", "Forms & email delivery", "Plugin & theme conflicts", "Hacked sites"], visual: { tone: "white" }, legacy: [] }),
  sub("website-development", { slug: "blog-website-development", name: "Blog Sites", hasPage: true, summary: "Blog sites built for reading, publishing and search — easy for your team to post to, fast on mobile and structured to be found.", tags: ["WordPress", "Headless CMS"], visual: { tone: "stone" }, legacy: [] }),
  sub("performance-marketing", { slug: "search-ads", name: "Search Ads", hasPage: true, summary: "Search ads that put your business at the top of Google at the moment a customer types what you sell.", tags: ["Responsive search ads", "Call-only ads", "Dynamic search ads"], visual: { tone: "sand" }, legacy: ["/google-search-ads.html"] }),
  sub("performance-marketing", { slug: "display-ads", name: "Display Ads", hasPage: true, summary: "Visual ads that put your brand in front of the right people while they read, watch and browse across the web.", tags: ["Static banners", "Animated ads", "Video ads", "Interactive ads"], visual: { tone: "white" }, legacy: ["/display-ads.html"] }),
  sub("performance-marketing", { slug: "youtube-ads", name: "YouTube Ads", hasPage: true, summary: "YouTube campaigns that reach the right viewers, then bring back the ones who showed interest.", tags: ["Skippable in-stream", "Bumper (6 seconds)", "Overlay & sponsored cards", "Display beside videos"], visual: { tone: "stone" }, legacy: ["/youtube-ads.html"] }),
  sub("performance-marketing", { slug: "page-promotion", name: "Page Promotion", hasPage: true, summary: "Paid campaigns that grow your business page with real followers from the audiences you want to reach.", tags: ["Facebook pages", "Instagram profiles", "LinkedIn company pages"], visual: { tone: "sand" }, legacy: ["/page-promotion.html"] }),
  sub("performance-marketing", { slug: "post-promotion", name: "Post Promotion", hasPage: true, summary: "Paid boosts that take your best posts beyond your followers, to the people most likely to act on them.", tags: ["Facebook", "Instagram", "LinkedIn", "YouTube"], visual: { tone: "white" }, legacy: ["/post-promotion.html"] }),
  sub("seo-services", { slug: "directory-listing", name: "Directory Listing", hasPage: true, summary: "Accurate, consistent listings on the directories your customers and search engines check, so your business is easy to find and easy to trust.", tags: ["Google Business Profile", "Bing Places", "Industry-specific directories"], visual: { tone: "stone" }, legacy: ["/directory-listings.html"] }),
  sub("seo-services", { slug: "content-marketing", name: "Content Marketing", hasPage: true, summary: "Useful content that answers what your customers ask, earns search visibility and builds trust before the first sales call.", tags: ["Blogs & articles", "Guides & eBooks", "Videos", "Infographics"], visual: { tone: "sand" }, legacy: ["/content-marketing.html"] }),
  sub("broadcasting-services", { slug: "whatsapp-marketing", name: "WhatsApp Marketing", hasPage: true, summary: "WhatsApp campaigns that reach customers on the app they open every day, sent from CompuBrain’s own NetworkKing platform.", tags: ["NetworkKing", "Cortal"], visual: { tone: "white" }, legacy: [] }),
  sub("broadcasting-services", { slug: "email-marketing", name: "Email Marketing", hasPage: true, summary: "Newsletters and email campaigns written, designed, sent and measured by one team on CompuBrain’s own products.", tags: ["NetworkKing", "Cortal"], visual: { tone: "stone" }, legacy: [] }),
  sub("broadcasting-services", { slug: "sms-marketing", name: "SMS Marketing", hasPage: true, summary: "Short, timely text messages that reach any mobile phone, sent and tracked from CompuBrain’s NetworkKing platform.", tags: ["Promotional SMS", "Transactional SMS"], visual: { tone: "sand" }, legacy: [] }),
  sub("branding", { slug: "product-naming", name: "Product Naming", hasPage: true, summary: "Names for new products, variants and product lines that fit your brand, read well on the pack and stay clear of conflicts.", tags: ["New products", "Variants and editions", "Product lines and ranges", "Renamed products"], visual: { tone: "white" }, legacy: [] }),
  sub("branding", { slug: "service-naming", name: "Service Naming", hasPage: true, summary: "Names for services, packages and plans that tell buyers what they get and make your offer easy to choose.", tags: ["New services", "Service lines", "Packages and tiers", "Plans and memberships"], visual: { tone: "stone" }, legacy: [] }),
  sub("branding", { slug: "project-naming", name: "Project Naming", hasPage: true, summary: "Names for residential, commercial and township projects that buyers remember, brokers repeat and hoardings carry well.", tags: ["Residential projects", "Commercial complexes", "Townships and schemes", "Towers, wings and amenities"], visual: { tone: "sand" }, legacy: [] }),
  sub("branding", { slug: "campaign-naming", name: "Campaign Naming", hasPage: true, summary: "Names, hashtags and taglines for launches, offers and seasonal campaigns, built to be repeated across ads, social media and print.", tags: ["Campaign name", "Hashtag", "Tagline", "Name rationale"], visual: { tone: "white" }, legacy: [] }),
  sub("branding", { slug: "company-profile-writing", name: "Company Profile Writing", hasPage: true, summary: "A company profile that explains who you are, what you do and why buyers should trust you, in plain words your team will be proud to send.", tags: ["Corporate profile", "About Us page", "Credentials deck copy", "Short and long bios"], visual: { tone: "stone" }, legacy: [] }),
  sub("branding", { slug: "product-writing", name: "Product Writing", hasPage: true, summary: "Product descriptions, listings, catalogue and packaging copy that turn specifications into reasons to buy.", tags: ["Product descriptions", "Feature bullets", "Catalogue copy", "Packaging and label copy"], visual: { tone: "sand" }, legacy: [] }),
  sub("branding", { slug: "service-writing", name: "Service Writing", hasPage: true, summary: "Service pages, brochures and sales copy that make an intangible offer easy to understand and easy to choose.", tags: ["Website service pages", "Service brochures", "Proposal and sales copy", "Service FAQs"], visual: { tone: "white" }, legacy: [] }),
  sub("branding", { slug: "blog-writing", name: "Blog Writing", hasPage: true, summary: "Researched, well-edited blog posts in your brand voice, delivered ready to publish.", tags: ["Blog posts and articles", "Outlines", "Meta titles and descriptions", "Image and link suggestions"], visual: { tone: "stone" }, legacy: [] }),
  sub("branding", { slug: "newsletter-writing", name: "Newsletter Writing", hasPage: true, summary: "Email and print newsletters that people open, read to the end and act on, written in your brand voice.", tags: ["Subject lines and preview text", "Lead stories and updates", "Calls to action", "Issue plan"], visual: { tone: "sand" }, legacy: [] }),
  sub("branding", { slug: "logo-design", name: "Logo Design", hasPage: true, summary: "A logo that reads clearly at every size, from a favicon to a hoarding, and comes with the files and rules to use it properly.", tags: ["Horizontal & stacked", "Icon / symbol", "Single-colour & reversed"], visual: { tone: "white" }, legacy: [] }),
  sub("branding", { slug: "stationery-design", name: "Stationery Design", hasPage: true, summary: "Visiting cards, letterheads and everyday business paperwork designed as one consistent set that looks like your brand.", tags: ["Visiting cards", "Letterheads & envelopes", "Invoices & quotations", "Email signatures"], visual: { tone: "stone" }, legacy: [] }),
  sub("branding", { slug: "online-advertising-design", name: "Online Advertising Design", hasPage: true, summary: "Ad creatives built to stop the scroll, say one thing clearly and fit every placement your campaign runs on.", tags: ["Display banners", "Feed & carousel ads", "Stories & reel covers", "Landing-page heroes"], visual: { tone: "sand" }, legacy: [] }),
  sub("branding", { slug: "offline-advertising-design", name: "Offline Advertising Design", hasPage: true, summary: "Hoardings, print ads and outdoor creative designed to be understood in seconds and reproduced sharply at any size.", tags: ["Hoardings & billboards", "Unipoles & bus shelters", "Banners & flex"], visual: { tone: "white" }, legacy: [] }),
  sub("branding", { slug: "newsletter-design", name: "Newsletter Design", hasPage: true, summary: "Branded newsletter templates that read well on a phone, stay consistent every issue and make the next edition quick to produce.", tags: ["Email newsletters", "Printed newsletters", "PDF bulletins"], visual: { tone: "stone" }, legacy: [] }),
  sub("branding", { slug: "stall-design", name: "Stall Design", hasPage: true, summary: "A stall that visitors can identify from the aisle, walk into easily and remember after the exhibition closes.", tags: ["Layout & zoning", "Fascia & backdrop", "Panel graphics", "Event collateral"], visual: { tone: "sand" }, legacy: [] }),
  sub("branding", { slug: "instore-design", name: "Instore Design", hasPage: true, summary: "Signage, window and point-of-sale graphics that make your store look like your brand and help customers decide at the shelf.", tags: ["Window & shopfront graphics", "Wall graphics", "Signage & wayfinding", "POS & shelf displays"], visual: { tone: "white" }, legacy: [] }),
  sub("branding", { slug: "brochure-design", name: "Brochure Design", hasPage: true, summary: "Brochures that explain your business, project or service in a few well-designed pages, in print and as a PDF people can share on WhatsApp.", tags: ["Bi-fold & tri-fold", "Multi-page booklets", "Digital PDF"], visual: { tone: "stone" }, legacy: [] }),
  sub("branding", { slug: "catalogue-design", name: "Catalogue Design", hasPage: true, summary: "Catalogues that help buyers find the right product fast, with consistent pages, clear specifications and photography that shows the detail.", tags: ["Section structure", "Product page template", "Specification tables", "Index & cover"], visual: { tone: "sand" }, legacy: [] }),
  sub("photography-videography", { slug: "infrastructure-photoshoot", name: "Infrastructure Photoshoot", hasPage: true, summary: "Ground-level photography of buildings, interiors, sites and plants that shows scale, quality and progress.", tags: ["Real-estate projects", "Construction sites", "Factories & warehouses", "Energy & utilities"], visual: { tone: "white" }, legacy: ["/infrastructure-photoshoot.html"] }),
  sub("photography-videography", { slug: "team-photoshoot", name: "Team Photoshoot", hasPage: true, summary: "Professional, authentic photographs of your people for your website, social channels and company profile.", tags: ["Formal headshots", "Candid moments", "Leadership portraits", "Group photos"], visual: { tone: "stone" }, legacy: ["/team-photoshoot.html"] }),
  sub("photography-videography", { slug: "ad-shoot", name: "Ad Shoot", hasPage: true, summary: "Campaign photography directed to an ad concept, shot in the formats your ads will run in.", tags: ["Performance marketing ads", "Social media campaigns", "Product launches", "Print and outdoor"], visual: { tone: "sand" }, legacy: ["/ad-shoot.html"] }),
  sub("photography-videography", { slug: "360-photoshoot", name: "360° Photoshoot", hasPage: true, summary: "Ground-level 360° panoramas linked into virtual tours, so visitors can walk through your space online.", tags: ["360° panoramas", "Linked virtual tours", "Standard stills on request"], visual: { tone: "white" }, legacy: [] }),
  sub("photography-videography", { slug: "product-videography", name: "Product Videography", hasPage: true, summary: "Product videos that show what your product does, how it looks in motion and why it is worth buying.", tags: ["Gadgets", "Cafes & restaurants", "Textiles & fashion", "Jewellery"], visual: { tone: "stone" }, legacy: ["/product-videography.html"] }),
  sub("photography-videography", { slug: "infrastructure-videography", name: "Infrastructure Videography", hasPage: true, summary: "Walkthroughs, time-lapses and on-site footage that take your audience inside your project.", tags: ["Property walkthroughs", "Construction time-lapses", "Plant & production-line videos", "Progress updates"], visual: { tone: "sand" }, legacy: ["/infrastructure-videography.html"] }),
  sub("photography-videography", { slug: "video-ad-films", name: "Video Ad Films", hasPage: true, summary: "Commercials and video ads written, shot and edited to sell, in the formats each ad platform needs.", tags: ["Commercials", "Social media video ads", "Product demo ads", "Industrial commercials"], visual: { tone: "white" }, legacy: ["/video-ad-films.html"] }),
  sub("photography-videography", { slug: "reel-shoot", name: "Reel Shoot", hasPage: true, summary: "Short vertical videos planned for Instagram Reels and YouTube Shorts, shot and edited to stop the scroll.", tags: ["Instagram Reels", "YouTube Shorts", "Facebook Reels"], visual: { tone: "stone" }, legacy: ["/reel-shoot.html"] }),
  sub("photography-videography", { slug: "360-drone-shoot", name: "360° Drone Shoot", hasPage: true, summary: "Spherical aerial panoramas and 360° drone video that let viewers look around a site from the sky.", tags: ["360° aerial panoramas", "360° drone video", "Aerial virtual tours", "Location-labelled views"], visual: { tone: "sand" }, legacy: ["/360-drone-videography.html"] }),
  sub("social-media-marketing", { slug: "page-profile-creation", name: "Page & Profile Creation & Maintenance", hasPage: true, summary: "Business pages and profiles built right the first time, then kept accurate, consistent and on-brand on every platform.", tags: ["Instagram, Facebook", "LinkedIn, YouTube", "X, Threads, Pinterest", "Google Business"], visual: { tone: "white" }, legacy: ["/page-and-profile-creation-and-maintenance.html"] }),
  sub("social-media-marketing", { slug: "campaign-writing-designing", name: "Campaign Writing & Designing", hasPage: true, summary: "Social media campaigns with one idea, the right words and scroll-stopping visuals, written and designed by one in-house team.", tags: ["Campaign concept", "Taglines and captions", "Ad copy", "Graphics, carousels, Reels"], visual: { tone: "stone" }, legacy: ["/campaign-writing-and-designing.html"] }),
  sub("social-media-marketing", { slug: "facebook-marketing", name: "Facebook Marketing", hasPage: true, summary: "Facebook marketing that mixes organic content, community engagement and targeted ads to build relationships and bring in enquiries.", tags: ["Photos and graphics", "Videos", "Polls and questions", "Stories and Live"], visual: { tone: "sand" }, legacy: ["/facebook-marketing.html"] }),
  sub("social-media-marketing", { slug: "instagram-marketing", name: "Instagram Marketing", hasPage: true, summary: "Instagram marketing that shows your products in action, builds a loyal community and turns profile visits into sales.", tags: ["Reels", "Carousels", "Stories", "Static posts"], visual: { tone: "white" }, legacy: ["/instagram-marketing.html"] }),
  sub("social-media-marketing", { slug: "youtube-marketing", name: "YouTube Marketing", hasPage: true, summary: "YouTube marketing that builds a channel people search for, watch and subscribe to, with videos made and optimised by one team.", tags: ["Tutorials and how-tos", "Product demos", "Brand stories", "Shorts"], visual: { tone: "stone" }, legacy: ["/youtube-marketing.html"] }),
  sub("social-media-marketing", { slug: "pinterest-marketing", name: "Pinterest Marketing", hasPage: true, summary: "Pinterest marketing that puts your products in front of people planning what to buy, and sends them to your website.", tags: ["Product pins", "Idea pins", "Infographics", "Lifestyle and seasonal pins"], visual: { tone: "sand" }, legacy: ["/pinterest-marketing.html"] }),
  sub("social-media-marketing", { slug: "twitter-marketing", name: "Twitter Marketing", hasPage: true, summary: "Twitter (X) marketing that keeps your brand in real-time conversations, answers customers quickly and turns short posts into website visits.", tags: ["Short posts", "Threads", "Polls", "Images and video"], visual: { tone: "white" }, legacy: ["/twitter-marketing.html"] }),
  sub("social-media-marketing", { slug: "profile-management", name: "Profile Management Services", hasPage: true, summary: "Personal social media profiles managed for founders, leaders, professionals and creators, so your expertise is visible and your voice stays your own.", tags: ["Founders and CXOs", "Doctors and consultants", "Coaches and creators", "Professionals"], visual: { tone: "stone" }, legacy: ["/profile-management.html"] }),
  sub("social-media-marketing", { slug: "social-media-advertising", name: "Social Media Advertising", hasPage: true, summary: "Paid social campaigns planned across platforms, with creative, targeting and cost optimisation handled by one team.", tags: ["Facebook and Instagram", "YouTube", "X", "Pinterest"], visual: { tone: "sand" }, legacy: ["/social-media-advertising.html"] }),
  sub("social-media-marketing", { slug: "yearly-retainership", name: "Yearly Retainership", hasPage: true, summary: "One annual engagement for your social media: a year-long plan, a dedicated team and consistent content every month.", tags: ["Annual social media plan", "Monthly content calendars", "Page management", "Campaigns and reporting"], visual: { tone: "white" }, legacy: [] }),
  sub("resource-hiring", { slug: "hire-developers", name: "Developers", hasPage: true, summary: "Hire dedicated developers who build on your roadmap, from CompuBrain’s 80+ engineers and programmers in Ahmedabad.", tags: ["PHP: Laravel, WordPress, Magento", "JavaScript: React, Node.js", "Python: Django", "Shopify, WooCommerce"], visual: { tone: "stone" }, legacy: [] }),
  sub("resource-hiring", { slug: "hire-content-writers", name: "Content Writers", hasPage: true, summary: "A dedicated writer who learns your brand voice and keeps your website, blog and social channels supplied with clear, useful copy.", tags: ["Website & service pages", "SEO articles & blogs", "Social content", "Company profiles & newsletters"], visual: { tone: "sand" }, legacy: [] }),
  sub("resource-hiring", { slug: "hire-graphic-designers", name: "Graphic Designers", hasPage: true, summary: "A dedicated designer who works inside your brand guidelines and turns briefs into social, digital and print creative.", tags: ["Social creatives", "Ads & campaigns", "Brand assets & UI", "Print & packaging"], visual: { tone: "white" }, legacy: [] }),
  sub("resource-hiring", { slug: "hire-seo-specialists", name: "SEO Specialists", hasPage: true, summary: "A dedicated SEO specialist who works through your site’s technical, content and local search priorities, week after week.", tags: ["Technical & on-page SEO", "Local SEO & Google Business Profile", "Directory listings", "Answer Engine Optimization"], visual: { tone: "stone" }, legacy: [] }),
  sub("resource-hiring", { slug: "hire-it-specialists", name: "IT Specialists", hasPage: true, summary: "A dedicated IT specialist who looks after your servers, hosting, domains and email so your team can stay on its own work.", tags: ["Servers & hosting", "Domains, DNS & SSL", "Business email", "Backups & security"], visual: { tone: "sand" }, legacy: [] }),
  sub("resource-hiring", { slug: "hire-social-media-specialists", name: "Social Media Specialists", hasPage: true, summary: "A dedicated social media specialist who runs your pages day to day: calendars, posting, community replies and campaigns.", tags: ["Instagram, Facebook", "LinkedIn, YouTube", "X, Threads, Pinterest"], visual: { tone: "white" }, legacy: [] })
];
const allServices = [...coreServices, ...subServices];
const serviceHref = (s) => s.slug.includes("#") ? `/services/${s.slug.replace("#", "/#")}` : `/services/${s.slug}/`;
const servicesWithPages = allServices.filter((s) => s.hasPage);
const getCore = (slug) => coreServices.find((s) => s.slug === slug);
const childrenOf = (slug) => subServices.filter((s) => s.parent === slug);
const paths = {
  linkedin: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13v6.33h-4v-5.6c0-1.34-.03-3.06-1.86-3.06-1.87 0-2.16 1.46-2.16 2.96v5.7h-4z",
  instagram: "M12 2.2c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zm0 4.86a4.94 4.94 0 1 0 0 9.88 4.94 4.94 0 0 0 0-9.88zm0 8.15a3.2 3.2 0 1 1 0-6.41 3.2 3.2 0 0 1 0 6.41zm5.14-9.5a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3z",
  x: "M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78zm-1.08 16.18h1.7L7.4 4.73H5.58z",
  facebook: "M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.45 2.9h-2.33V22C18.34 21.24 22 17.08 22 12.06z",
  youtube: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6z",
  threads: "M16.7 11.1c-.1 0-.2-.1-.3-.1-.2-3-1.8-4.8-4.6-4.8-1.7 0-3.1.7-3.9 2l1.5 1c.6-.9 1.6-1.1 2.4-1.1 1 0 1.7.3 2.2.9.3.4.6 1 .7 1.7-.8-.1-1.7-.2-2.6-.1-2.6.2-4.3 1.7-4.2 3.8.1 1.1.6 2 1.5 2.6.8.5 1.8.7 2.8.7 1.4-.1 2.5-.6 3.2-1.6.6-.7.9-1.7 1-2.9.7.4 1.2 1 1.5 1.6.5 1.2.5 3.1-1 4.6-1.3 1.3-2.9 1.9-5.3 1.9-2.6 0-4.6-.9-5.9-2.5-1.2-1.5-1.8-3.7-1.9-6.4.1-2.7.7-4.9 1.9-6.4 1.3-1.7 3.3-2.5 5.9-2.5 2.7 0 4.7.9 6 2.5.7.8 1.1 1.8 1.4 2.9l1.8-.5c-.4-1.4-1-2.6-1.8-3.6C18.2 2.2 15.7 1 12.4 1 9.1 1 6.6 2.1 4.9 4.2 3.4 6.1 2.7 8.7 2.6 12c.1 3.3.8 5.9 2.3 7.8 1.7 2.1 4.2 3.2 7.5 3.2 2.9 0 4.9-.8 6.6-2.4 2.2-2.2 2.1-4.9 1.4-6.6-.5-1.2-1.5-2.2-2.9-2.9zm-4.5 4.4c-1.1.1-2.3-.4-2.3-1.5 0-.8.6-1.7 2.5-1.8h.6c.7 0 1.3.1 1.9.2-.2 2.4-1.4 3-2.7 3.1z"
};
function SocialIcon({ id, className }) {
  return /* @__PURE__ */ jsx("svg", { className, viewBox: "0 0 24 24", width: "20", height: "20", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ jsx("path", { fill: "currentColor", d: paths[id] }) });
}
const options = [
  { id: "system", label: "Use system theme", Icon: Monitor },
  { id: "light", label: "Light theme", Icon: Sun },
  { id: "dark", label: "Dark theme", Icon: Moon }
];
function ThemeToggle() {
  const [theme, setTheme] = useState("system");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("cb-theme");
      if (saved === "light" || saved === "dark") setTheme(saved);
    } catch {
    }
  }, []);
  const choose = (t) => {
    setTheme(t);
    const root = document.documentElement;
    if (t === "system") delete root.dataset.theme;
    else root.dataset.theme = t;
    try {
      if (t === "system") localStorage.removeItem("cb-theme");
      else localStorage.setItem("cb-theme", t);
    } catch {
    }
  };
  return /* @__PURE__ */ jsx("div", { className: "theme-toggle", role: "group", "aria-label": "Colour theme", children: options.map(({ id, label, Icon: Icon2 }) => /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      className: "theme-toggle__btn",
      "aria-pressed": theme === id,
      "aria-label": label,
      title: label,
      onClick: () => choose(id),
      children: /* @__PURE__ */ jsx(Icon2, { size: 16, strokeWidth: 1.5, "aria-hidden": "true" })
    },
    id
  )) });
}
function Footer() {
  const year = (/* @__PURE__ */ new Date()).getFullYear();
  const isHome = useLocation().pathname === "/";
  return /* @__PURE__ */ jsxs("footer", { className: "site-footer", children: [
    !isHome && /* @__PURE__ */ jsxs("div", { className: "site-footer__directory container", children: [
      /* @__PURE__ */ jsxs("section", { className: "site-footer__about", "aria-labelledby": "footer-about", children: [
        /* @__PURE__ */ jsx(Logo, { className: "site-footer__logo", title: "" }),
        /* @__PURE__ */ jsx("h2", { id: "footer-about", className: "visually-hidden", children: "About CompuBrain" }),
        /* @__PURE__ */ jsx("p", { children: company.description }),
        /* @__PURE__ */ jsx("p", { className: "site-footer__motto", children: company.motto })
      ] }),
      /* @__PURE__ */ jsxs("nav", { className: "site-footer__nav", "aria-label": "Footer", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label", children: "Services" }),
          /* @__PURE__ */ jsx("ul", { children: coreServices.map((s) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: serviceHref(s), children: s.name }) }, s.slug)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label", children: /* @__PURE__ */ jsx(Link, { to: productsPath, children: "Products" }) }),
          /* @__PURE__ */ jsx("ul", { children: saasProducts.map((p) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: saasHref(p.slug), children: p.name }) }, p.slug)) }),
          /* @__PURE__ */ jsx("p", { className: "mono-label", children: "Company" }),
          /* @__PURE__ */ jsxs("ul", { children: [
            /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/about/", children: "About CompuBrain" }) }),
            /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/insights/", children: "Insights & FAQs" }) }),
            /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/careers/", children: "Careers" }) }),
            /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/contact/", children: "Contact book" }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label", children: "Offices" }),
          offices.map((o) => /* @__PURE__ */ jsxs("address", { children: [
            /* @__PURE__ */ jsx("strong", { children: o.name }),
            /* @__PURE__ */ jsx("br", {}),
            o.building,
            ", ",
            o.street,
            ", ",
            o.locality,
            ", ",
            o.city,
            ", ",
            o.region,
            " ",
            o.postalCode,
            /* @__PURE__ */ jsx("br", {}),
            /* @__PURE__ */ jsxs("a", { href: mapsUrl(o), target: "_blank", rel: "noopener noreferrer", children: [
              "View ",
              o.name.toLowerCase(),
              " on Google Maps"
            ] })
          ] }, o.id)),
          /* @__PURE__ */ jsx("p", { className: "mono-label", children: "Reach us" }),
          /* @__PURE__ */ jsxs("ul", { children: [
            /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("a", { href: telHref(departments[0].phone), children: [
              "Call ",
              company.phone
            ] }) }),
            /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("a", { href: company.whatsappHref, target: "_blank", rel: "noopener noreferrer", children: [
              "WhatsApp ",
              company.whatsapp
            ] }) }),
            /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", { href: `mailto:${company.email}`, children: company.email }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "site-footer__industries", children: [
          /* @__PURE__ */ jsx("p", { className: "mono-label", children: /* @__PURE__ */ jsx(Link, { to: industriesPath, children: "Industries" }) }),
          /* @__PURE__ */ jsx("ul", { children: industries.map((i) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: industryHref(i.slug), children: i.name }) }, i.slug)) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "site-footer__bar container", children: [
      /* @__PURE__ */ jsxs("div", { className: "site-footer__cta", children: [
        /* @__PURE__ */ jsx("h2", { className: "site-footer__title", children: "Get in Touch" }),
        /* @__PURE__ */ jsx(Link, { to: "/contact/", className: "btn btn--accent", children: "Contact us" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "site-footer__meta", children: [
        /* @__PURE__ */ jsxs("div", { className: "site-footer__row", children: [
          /* @__PURE__ */ jsx(ThemeToggle, {}),
          /* @__PURE__ */ jsx(Link, { to: "/careers/", children: "Careers" }),
          /* @__PURE__ */ jsx("a", { href: "https://compubrain.com/meet/", target: "_blank", rel: "noopener noreferrer", children: "Meeting Rooms" }),
          /* @__PURE__ */ jsx("ul", { className: "site-footer__social", children: socials.map((s) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", "aria-label": `CompuBrain on ${s.label}`, children: /* @__PURE__ */ jsx(SocialIcon, { id: s.id }) }) }, s.id)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "site-footer__row site-footer__row--legal", children: [
          /* @__PURE__ */ jsxs("p", { children: [
            "© ",
            year,
            " ",
            company.legalName,
            "."
          ] }),
          legalNav.map((l) => /* @__PURE__ */ jsx(Link, { to: l.href, children: l.label }, l.href))
        ] })
      ] })
    ] })
  ] });
}
const LOGO = withBase("/white-logo.svg");
function SearchDock({ onOpen }) {
  const [value, setValue] = useState("");
  const handleSubmit = (e) => {
    e.preventDefault();
    const text = value.trim();
    onOpen(text || void 0);
    setValue("");
  };
  return /* @__PURE__ */ jsx("div", { className: "search-dock", children: /* @__PURE__ */ jsxs("form", { className: "search-dock__bar", role: "search", onSubmit: handleSubmit, children: [
    /* @__PURE__ */ jsx("label", { htmlFor: "search-dock-input", className: "visually-hidden", children: "Ask CompuBrain AI or search the site" }),
    /* @__PURE__ */ jsx(
      "input",
      {
        id: "search-dock-input",
        type: "text",
        placeholder: "Ask or Search anything",
        value,
        onChange: (e) => setValue(e.target.value),
        autoComplete: "off",
        enterKeyHint: "send",
        maxLength: 500
      }
    ),
    /* @__PURE__ */ jsx(
      "button",
      {
        type: "submit",
        className: "search-dock__btn",
        "aria-label": value.trim() ? "Send to CompuBrain AI assistant" : "Open CompuBrain AI assistant and site search",
        children: /* @__PURE__ */ jsx("span", { className: "search-dock__mono", "aria-hidden": "true", children: /* @__PURE__ */ jsx("img", { src: LOGO, alt: "", width: 22, height: 19, decoding: "async" }) })
      }
    )
  ] }) });
}
const ROBOTS_INDEX = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
const ROBOTS_NOINDEX = "noindex, follow";
const absoluteUrl = (path) => `${CANONICAL_BASE}${path.startsWith("/") ? path : `/${path}`}`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function renderHead(meta) {
  const url = absoluteUrl(meta.path);
  const image = meta.image ?? company.ogImage;
  const imageAlt = meta.imageAlt ?? "CompuBrain — Business | Technology | Innovations";
  return [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${meta.noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX}" />`,
    meta.noindex ? "" : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${company.name}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:type" content="${meta.ogType ?? "website"}" />`,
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
    `<meta name="twitter:image:alt" content="${esc(imageAlt)}" />`
  ].filter(Boolean).join("\n    ");
}
const ORG_ID = `${CANONICAL_BASE}/#organization`;
const WEBSITE_ID = `${CANONICAL_BASE}/#website`;
const postalAddress = (o = offices[0]) => ({
  "@type": "PostalAddress",
  streetAddress: `${o.building}, ${o.street}, ${o.locality}`,
  addressLocality: o.city,
  addressRegion: o.region,
  postalCode: o.postalCode,
  addressCountry: o.country
});
function organizationSchema() {
  return {
    "@type": ["Organization", "ProfessionalService"],
    "@id": ORG_ID,
    name: company.legalName,
    alternateName: company.name,
    url: `${CANONICAL_BASE}/`,
    logo: { "@type": "ImageObject", url: company.logo },
    image: company.ogImage,
    description: company.description,
    slogan: company.motto,
    foundingDate: String(company.foundingYear),
    founder: { "@type": "Person", name: company.founder },
    numberOfEmployees: { "@type": "QuantitativeValue", value: Number(metrics.team.value) },
    email: company.email,
    telephone: company.phone.replace(/\s/g, ""),
    address: postalAddress(),
    geo: { "@type": "GeoCoordinates", latitude: offices[0].lat, longitude: offices[0].lng },
    location: offices.map((o) => ({
      "@type": "Place",
      name: `CompuBrain ${o.name}`,
      address: postalAddress(o),
      geo: { "@type": "GeoCoordinates", latitude: o.lat, longitude: o.lng }
    })),
    areaServed: [{ "@type": "Country", name: "India" }, "Worldwide"],
    contactPoint: departments.map((d) => ({
      "@type": "ContactPoint",
      contactType: d.name,
      telephone: d.phone.replace(/\s/g, ""),
      areaServed: "IN",
      availableLanguage: ["English", "Hindi", "Gujarati"]
    })),
    sameAs: socials.map((s) => s.url),
    knowsAbout: [
      "Technology consultancy",
      "Website design and development",
      "E-commerce development",
      "Domain registration",
      "Web hosting",
      "Performance marketing",
      "Search engine marketing",
      "Search engine optimization",
      "Answer engine optimization",
      "Social media marketing",
      "Branding",
      "Photography and videography",
      "WhatsApp business messaging",
      "In-house products"
    ]
  };
}
function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${CANONICAL_BASE}/`,
    name: company.name,
    alternateName: company.legalName,
    inLanguage: "en-IN",
    publisher: { "@id": ORG_ID }
  };
}
function breadcrumbSchema(crumbs) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path)
    }))
  };
}
function webPageSchema(meta, type = "WebPage") {
  return {
    "@type": type,
    "@id": `${absoluteUrl(meta.path)}#webpage`,
    url: absoluteUrl(meta.path),
    name: meta.title,
    description: meta.description,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
    inLanguage: "en-IN"
  };
}
function serviceSchema(opts) {
  return {
    "@type": "Service",
    "@id": `${absoluteUrl(opts.path)}#service`,
    name: opts.name,
    serviceType: opts.serviceType,
    description: opts.description,
    url: absoluteUrl(opts.path),
    provider: { "@id": ORG_ID },
    areaServed: [{ "@type": "City", name: "Ahmedabad" }, { "@type": "State", name: "Gujarat" }, { "@type": "Country", name: "India" }],
    ...opts.parentName ? { category: opts.parentName } : {}
  };
}
function softwareSchema(opts) {
  return {
    "@type": "SoftwareApplication",
    "@id": `${absoluteUrl(opts.path)}#software`,
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    applicationCategory: "BusinessApplication",
    applicationSubCategory: opts.category,
    operatingSystem: "Web browser",
    featureList: opts.features,
    publisher: { "@id": ORG_ID },
    ...opts.offer ? {
      offers: {
        "@type": "Offer",
        price: opts.offer.price,
        priceCurrency: opts.offer.priceCurrency,
        description: opts.offer.description,
        seller: { "@id": ORG_ID }
      }
    } : {}
  };
}
function faqSchema(faqs, path) {
  return {
    "@type": "FAQPage",
    "@id": `${absoluteUrl(path)}#faq`,
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a }
    }))
  };
}
function itemListSchema(name, items) {
  return {
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      url: absoluteUrl(it.path)
    }))
  };
}
const graph = (...nodes) => ({ "@context": "https://schema.org", "@graph": nodes });
function useRouteMeta() {
  const matches = useMatches();
  for (let i = matches.length - 1; i >= 0; i--) {
    const h = matches[i].handle;
    if (h?.meta) return h.meta;
  }
  return void 0;
}
const setMeta = (selector, attr, value) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    const m = selector.match(/^(\w+)\[(\w+(?::\w+)?)="([^"]+)"\]$/);
    if (!m) return;
    el = document.createElement(m[1]);
    el.setAttribute(m[2], m[3]);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};
function HeadManager() {
  const meta = useRouteMeta();
  useEffect(() => {
    if (!meta) return;
    const url = absoluteUrl(meta.path);
    const image = meta.image ?? company.ogImage;
    document.title = meta.title;
    setMeta('meta[name="description"]', "content", meta.description);
    setMeta('meta[name="robots"]', "content", meta.noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX);
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[property="og:title"]', "content", meta.title);
    setMeta('meta[property="og:description"]', "content", meta.description);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[property="og:image"]', "content", image);
    setMeta('meta[name="twitter:title"]', "content", meta.title);
    setMeta('meta[name="twitter:description"]', "content", meta.description);
    setMeta('meta[name="twitter:image"]', "content", image);
  }, [meta]);
  return null;
}
function useReveal() {
  const { pathname } = useLocation();
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    root.classList.add("js-reveal");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-revealed");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    const els = document.querySelectorAll("[data-reveal]:not(.is-revealed)");
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) el.classList.add("is-revealed");
      else io.observe(el);
    });
    return () => io.disconnect();
  }, [pathname]);
}
function trackPageView(path, title) {
  const fullPath = withBase(path);
  window.gtag?.("event", "page_view", {
    page_location: `${SITE_URL}${fullPath}`,
    page_path: fullPath,
    page_title: title
  });
}
function useAnalytics() {
  const { pathname, search } = useLocation();
  const meta = useRouteMeta();
  const lastPath = useRef(void 0);
  useEffect(() => {
    const path = `${pathname}${search}`;
    if (lastPath.current === path) return;
    lastPath.current = path;
    trackPageView(path, meta?.title ?? document.title);
  }, [pathname, search, meta]);
}
const SearchOverlay = lazy(() => import("./assets/SearchOverlay-DAJLQ0Tr.js"));
function SiteLayout() {
  const [overlay, setOverlay] = useState(null);
  useReveal();
  useAnalytics();
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!el?.classList.contains("rcard")) return;
    const t = window.setTimeout(() => {
      el.scrollIntoView({ block: "center" });
      el.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(t);
  }, [hash, pathname]);
  return /* @__PURE__ */ jsxs(Fragment$1, { children: [
    /* @__PURE__ */ jsx(HeadManager, {}),
    /* @__PURE__ */ jsx(Header, {}),
    /* @__PURE__ */ jsx("main", { id: "main", tabIndex: -1, children: /* @__PURE__ */ jsx(Outlet, {}) }),
    /* @__PURE__ */ jsx(Footer, {}),
    /* @__PURE__ */ jsx(SearchDock, { onOpen: (message) => setOverlay({ message }) }),
    overlay && /* @__PURE__ */ jsx(Suspense, { fallback: null, children: /* @__PURE__ */ jsx(SearchOverlay, { initialMessage: overlay.message, onClose: () => setOverlay(null) }) }),
    /* @__PURE__ */ jsx(ScrollRestoration, {})
  ] });
}
const serviceContent = /* @__PURE__ */ Object.assign({ "./data/services/content/360-drone-shoot.ts": () => import("./assets/360-drone-shoot-DjubCvGL.js"), "./data/services/content/360-photoshoot.ts": () => import("./assets/360-photoshoot-DZ2l3JyB.js"), "./data/services/content/ad-shoot.ts": () => import("./assets/ad-shoot-BsS6t3d9.js"), "./data/services/content/answer-engine-optimization.ts": () => import("./assets/answer-engine-optimization-u9-5Piyl.js"), "./data/services/content/api-development-integration.ts": () => import("./assets/api-development-integration-CEVzchWV.js"), "./data/services/content/application-consulting.ts": () => import("./assets/application-consulting-DelSP0yA.js"), "./data/services/content/aws-hosting.ts": () => import("./assets/aws-hosting-0xfgXHqO.js"), "./data/services/content/blog-website-development.ts": () => import("./assets/blog-website-development-Amk0ljlB.js"), "./data/services/content/blog-writing.ts": () => import("./assets/blog-writing-BHNM2Du3.js"), "./data/services/content/brand-book.ts": () => import("./assets/brand-book-DOECoRcU.js"), "./data/services/content/brand-consulting.ts": () => import("./assets/brand-consulting-DAzSCHXa.js"), "./data/services/content/branding.ts": () => import("./assets/branding-YpUZVVou.js"), "./data/services/content/broadcasting-services.ts": () => import("./assets/broadcasting-services-CqiuzmSi.js"), "./data/services/content/brochure-design.ts": () => import("./assets/brochure-design-CEq05oX_.js"), "./data/services/content/campaign-naming.ts": () => import("./assets/campaign-naming-WGd4E0gv.js"), "./data/services/content/campaign-writing-designing.ts": () => import("./assets/campaign-writing-designing-CrVWIU1w.js"), "./data/services/content/catalogue-design.ts": () => import("./assets/catalogue-design-bCp2Rvl2.js"), "./data/services/content/cms-development.ts": () => import("./assets/cms-development-BWnO3Hua.js"), "./data/services/content/company-profile-writing.ts": () => import("./assets/company-profile-writing-SV9f3uVV.js"), "./data/services/content/content-marketing.ts": () => import("./assets/content-marketing-t9rFHEgU.js"), "./data/services/content/corporate-ad-films.ts": () => import("./assets/corporate-ad-films-BJ9lD3cH.js"), "./data/services/content/custom-web-development.ts": () => import("./assets/custom-web-development-B-kuQ5EO.js"), "./data/services/content/cyber-security-consulting.ts": () => import("./assets/cyber-security-consulting-Ciyk0iLA.js"), "./data/services/content/data-consulting.ts": () => import("./assets/data-consulting-B_jORdLU.js"), "./data/services/content/dedicated-hosting.ts": () => import("./assets/dedicated-hosting-DNsq375N.js"), "./data/services/content/digital-marketing-consulting.ts": () => import("./assets/digital-marketing-consulting-TWKp70NT.js"), "./data/services/content/directory-listing.ts": () => import("./assets/directory-listing-XfTwVB6V.js"), "./data/services/content/display-ads.ts": () => import("./assets/display-ads-Bmx_EC7-.js"), "./data/services/content/domain-broker-service.ts": () => import("./assets/domain-broker-service-bgJOficb.js"), "./data/services/content/domain-hosting-services.ts": () => import("./assets/domain-hosting-services-D3RvvyKF.js"), "./data/services/content/domain-investing.ts": () => import("./assets/domain-investing-BUFc5Sqf.js"), "./data/services/content/domain-registration.ts": () => import("./assets/domain-registration-Cqwh7MYu.js"), "./data/services/content/drone-photography.ts": () => import("./assets/drone-photography-D-HqGlCr.js"), "./data/services/content/ecommerce-consulting.ts": () => import("./assets/ecommerce-consulting-BrvVuzpj.js"), "./data/services/content/ecommerce-maintenance.ts": () => import("./assets/ecommerce-maintenance-NZvBOfKw.js"), "./data/services/content/ecommerce-website-development.ts": () => import("./assets/ecommerce-website-development-C5uvX4LR.js"), "./data/services/content/email-hosting.ts": () => import("./assets/email-hosting-C_byimC5.js"), "./data/services/content/email-marketing.ts": () => import("./assets/email-marketing-CRxGa98p.js"), "./data/services/content/facebook-marketing.ts": () => import("./assets/facebook-marketing-BvVw2hh6.js"), "./data/services/content/generative-engine-optimization.ts": () => import("./assets/generative-engine-optimization-CM3BSlMa.js"), "./data/services/content/google-ads.ts": () => import("./assets/google-ads-Y-hdJJEz.js"), "./data/services/content/google-business-profile.ts": () => import("./assets/google-business-profile-Bt7gh5Ab.js"), "./data/services/content/hire-content-writers.ts": () => import("./assets/hire-content-writers-CWOk7UXf.js"), "./data/services/content/hire-developers.ts": () => import("./assets/hire-developers-614XlxBq.js"), "./data/services/content/hire-graphic-designers.ts": () => import("./assets/hire-graphic-designers-BF5qbjNB.js"), "./data/services/content/hire-it-specialists.ts": () => import("./assets/hire-it-specialists-Cea4NDsX.js"), "./data/services/content/hire-seo-specialists.ts": () => import("./assets/hire-seo-specialists-CpadbmoI.js"), "./data/services/content/hire-social-media-specialists.ts": () => import("./assets/hire-social-media-specialists-CMdDjx2b.js"), "./data/services/content/influencer-marketing.ts": () => import("./assets/influencer-marketing-DbvHBXoP.js"), "./data/services/content/infrastructure-photoshoot.ts": () => import("./assets/infrastructure-photoshoot-BswidseU.js"), "./data/services/content/infrastructure-videography.ts": () => import("./assets/infrastructure-videography-CQHn6kBf.js"), "./data/services/content/instagram-marketing.ts": () => import("./assets/instagram-marketing-C37SEYUs.js"), "./data/services/content/instore-design.ts": () => import("./assets/instore-design-DvcIWDpG.js"), "./data/services/content/ipp-domain-registration.ts": () => import("./assets/ipp-domain-registration-20FRFmLA.js"), "./data/services/content/it-infrastructure-consulting.ts": () => import("./assets/it-infrastructure-consulting-BPCqOgR-.js"), "./data/services/content/landing-page-development.ts": () => import("./assets/landing-page-development-Dv76LwpR.js"), "./data/services/content/lead-generation.ts": () => import("./assets/lead-generation-5_3rhaux.js"), "./data/services/content/logo-design.ts": () => import("./assets/logo-design-CnLHizNy.js"), "./data/services/content/meta-ads.ts": () => import("./assets/meta-ads-pWUV-wiZ.js"), "./data/services/content/mobile-first-website-design.ts": () => import("./assets/mobile-first-website-design-Cvky4Xbg.js"), "./data/services/content/naming.ts": () => import("./assets/naming-CcIYZtAV.js"), "./data/services/content/newsletter-design.ts": () => import("./assets/newsletter-design-CmXkqqFl.js"), "./data/services/content/newsletter-writing.ts": () => import("./assets/newsletter-writing-CRmVxJMJ.js"), "./data/services/content/offline-advertising-design.ts": () => import("./assets/offline-advertising-design-se1BaAiK.js"), "./data/services/content/on-page-off-page-seo.ts": () => import("./assets/on-page-off-page-seo-l4walOKB.js"), "./data/services/content/online-advertising-design.ts": () => import("./assets/online-advertising-design-xycJEcd9.js"), "./data/services/content/online-reputation-management.ts": () => import("./assets/online-reputation-management-DmpbAVF8.js"), "./data/services/content/page-management.ts": () => import("./assets/page-management-CgDngsYI.js"), "./data/services/content/page-profile-creation.ts": () => import("./assets/page-profile-creation-D-F3bTE7.js"), "./data/services/content/page-promotion.ts": () => import("./assets/page-promotion-CZQv6H0t.js"), "./data/services/content/performance-marketing.ts": () => import("./assets/performance-marketing-BqoXc_jO.js"), "./data/services/content/photography-videography.ts": () => import("./assets/photography-videography-BTFgo2v-.js"), "./data/services/content/pinterest-marketing.ts": () => import("./assets/pinterest-marketing-BWVKXlUB.js"), "./data/services/content/post-promotion.ts": () => import("./assets/post-promotion-nQSw6asu.js"), "./data/services/content/premium-domain-buying.ts": () => import("./assets/premium-domain-buying-zXLZSBY8.js"), "./data/services/content/product-naming.ts": () => import("./assets/product-naming-sEAOKzvu.js"), "./data/services/content/product-photography.ts": () => import("./assets/product-photography-CXmZkKT4.js"), "./data/services/content/product-videography.ts": () => import("./assets/product-videography-DtwHfLTz.js"), "./data/services/content/product-writing.ts": () => import("./assets/product-writing-Dxky5k4g.js"), "./data/services/content/profile-management.ts": () => import("./assets/profile-management-DA1lF25_.js"), "./data/services/content/project-naming.ts": () => import("./assets/project-naming-D8hakuC7.js"), "./data/services/content/reel-shoot.ts": () => import("./assets/reel-shoot-5NVP_ZE2.js"), "./data/services/content/remarketing-ads.ts": () => import("./assets/remarketing-ads-CKhzV10U.js"), "./data/services/content/resource-hiring.ts": () => import("./assets/resource-hiring-BTJrAvsa.js"), "./data/services/content/search-ads.ts": () => import("./assets/search-ads-CAcDL6qo.js"), "./data/services/content/search-engine-marketing.ts": () => import("./assets/search-engine-marketing-AfDFAhGz.js"), "./data/services/content/search-marketing-consulting.ts": () => import("./assets/search-marketing-consulting-CWmvk8Si.js"), "./data/services/content/search-name-domain-registration.ts": () => import("./assets/search-name-domain-registration-DfbDr8kF.js"), "./data/services/content/seo-services.ts": () => import("./assets/seo-services-BZ-xcEoU.js"), "./data/services/content/service-naming.ts": () => import("./assets/service-naming-DMPRz8WB.js"), "./data/services/content/service-writing.ts": () => import("./assets/service-writing-Ce-zoUii.js"), "./data/services/content/shared-hosting.ts": () => import("./assets/shared-hosting-Dq-7FRCQ.js"), "./data/services/content/sms-marketing.ts": () => import("./assets/sms-marketing-DNSUNGrc.js"), "./data/services/content/social-commerce.ts": () => import("./assets/social-commerce-D03Mj_sf.js"), "./data/services/content/social-media-advertising.ts": () => import("./assets/social-media-advertising-C0dkBaLo.js"), "./data/services/content/social-media-consulting.ts": () => import("./assets/social-media-consulting-D8_Z0-8p.js"), "./data/services/content/social-media-listening.ts": () => import("./assets/social-media-listening-B8ax_BxZ.js"), "./data/services/content/social-media-marketing.ts": () => import("./assets/social-media-marketing-DLpNOTXn.js"), "./data/services/content/ssl-certificates.ts": () => import("./assets/ssl-certificates-RwX6TJnO.js"), "./data/services/content/stall-design.ts": () => import("./assets/stall-design-CKSEQiTB.js"), "./data/services/content/static-website-development.ts": () => import("./assets/static-website-development-BJDA44mn.js"), "./data/services/content/stationery-design.ts": () => import("./assets/stationery-design-C6VY7Kxe.js"), "./data/services/content/team-photoshoot.ts": () => import("./assets/team-photoshoot-D49wF6Lb.js"), "./data/services/content/technology-consultancy.ts": () => import("./assets/technology-consultancy-ijIRcLpP.js"), "./data/services/content/technology-consulting.ts": () => import("./assets/technology-consulting-Cp6xdLy1.js"), "./data/services/content/twitter-marketing.ts": () => import("./assets/twitter-marketing-CpO_dniS.js"), "./data/services/content/video-ad-films.ts": () => import("./assets/video-ad-films-Duf8nW3V.js"), "./data/services/content/video-ads.ts": () => import("./assets/video-ads-BnsJZfOF.js"), "./data/services/content/vps-hosting.ts": () => import("./assets/vps-hosting-EPg2AIha.js"), "./data/services/content/website-consulting.ts": () => import("./assets/website-consulting-BQW6ICyW.js"), "./data/services/content/website-development.ts": () => import("./assets/website-development-DGLNujJE.js"), "./data/services/content/website-maintenance.ts": () => import("./assets/website-maintenance-BDv4ZQpU.js"), "./data/services/content/website-repairs.ts": () => import("./assets/website-repairs-DSkUh52_.js"), "./data/services/content/whatsapp-marketing.ts": () => import("./assets/whatsapp-marketing-u3XPkNFW.js"), "./data/services/content/yearly-retainership.ts": () => import("./assets/yearly-retainership-lqwXe5eD.js"), "./data/services/content/youtube-ads.ts": () => import("./assets/youtube-ads-CCqNvIU9.js"), "./data/services/content/youtube-marketing.ts": () => import("./assets/youtube-marketing-BCT5n_5F.js") });
const saasContent = /* @__PURE__ */ Object.assign({ "./data/saas/content/care.ts": () => import("./assets/care-Cwp9DWvS.js"), "./data/saas/content/commune.ts": () => import("./assets/commune-BXyReySn.js"), "./data/saas/content/cortal.ts": () => import("./assets/cortal-BqhkvBuo.js"), "./data/saas/content/digidend.ts": () => import("./assets/digidend-Dgfo8fva.js"), "./data/saas/content/docbot.ts": () => import("./assets/docbot-_ZkvR7ia.js"), "./data/saas/content/footfall.ts": () => import("./assets/footfall-C9pPNI0p.js"), "./data/saas/content/networkking.ts": () => import("./assets/networkking-DMrgxWqt.js"), "./data/saas/content/probroker.ts": () => import("./assets/probroker-4WhJ2WEi.js"), "./data/saas/content/social-media-3-0.ts": () => import("./assets/social-media-3-0-CdXFxQSA.js"), "./data/saas/content/ticket-window.ts": () => import("./assets/ticket-window-BIfyPwNH.js"), "./data/saas/content/workwall.ts": () => import("./assets/workwall-BBg8lXKe.js") });
const industryContent = /* @__PURE__ */ Object.assign({ "./data/industries/content/agriculture.ts": () => import("./assets/agriculture-BgBwEqrk.js"), "./data/industries/content/automobile.ts": () => import("./assets/automobile-D0zEgn_o.js"), "./data/industries/content/consulting.ts": () => import("./assets/consulting-Byv76RL1.js"), "./data/industries/content/education.ts": () => import("./assets/education-We9vM0tX.js"), "./data/industries/content/energy.ts": () => import("./assets/energy-Dg4_36Ui.js"), "./data/industries/content/engineering.ts": () => import("./assets/engineering-Bxxsi6fJ.js"), "./data/industries/content/entertainment.ts": () => import("./assets/entertainment-DzisDioC.js"), "./data/industries/content/events.ts": () => import("./assets/events-D3DQgni_.js"), "./data/industries/content/fashion.ts": () => import("./assets/fashion-DC1mmsFB.js"), "./data/industries/content/finance.ts": () => import("./assets/finance-R4sJQEZU.js"), "./data/industries/content/fmcg.ts": () => import("./assets/fmcg-BpMnfg-B.js"), "./data/industries/content/food-beverage.ts": () => import("./assets/food-beverage-C2fAuUQ4.js"), "./data/industries/content/government.ts": () => import("./assets/government-GoW4Wdg6.js"), "./data/industries/content/healthcare.ts": () => import("./assets/healthcare-C9QWQZfv.js"), "./data/industries/content/hospitality.ts": () => import("./assets/hospitality-ftYdX2vW.js"), "./data/industries/content/individual.ts": () => import("./assets/individual-CSd59BdC.js"), "./data/industries/content/manufacturing.ts": () => import("./assets/manufacturing-CYRid0Ih.js"), "./data/industries/content/media-advertising.ts": () => import("./assets/media-advertising-DF52WUYj.js"), "./data/industries/content/not-for-profit.ts": () => import("./assets/not-for-profit-BHd3hZE1.js"), "./data/industries/content/pharmaceutical.ts": () => import("./assets/pharmaceutical-CPUFp1sl.js"), "./data/industries/content/real-estate.ts": () => import("./assets/real-estate-CRkWhbQu.js"), "./data/industries/content/retail.ts": () => import("./assets/retail-DrryM1wE.js"), "./data/industries/content/services.ts": () => import("./assets/services-dGxGoIWU.js"), "./data/industries/content/travel-logistics.ts": () => import("./assets/travel-logistics-DF4sb6tJ.js"), "./data/industries/content/wellness.ts": () => import("./assets/wellness-BKkm4JX2.js") });
const page = (load) => async () => {
  const m = await load();
  return { Component: m.default, handle: { meta: m.meta } };
};
const content = (map, dir, slug) => {
  const loader = map[`./data/${dir}/content/${slug}.ts`];
  if (!loader) throw new Error(`Missing content file src/data/${dir}/content/${slug}.ts`);
  return loader().then((m) => m.default);
};
const routes = [
  {
    path: "/",
    Component: SiteLayout,
    children: [
      { index: true, lazy: page(() => import("./assets/HomePage-C5k_b3ud.js")) },
      { path: "services", lazy: page(() => import("./assets/ServicesPage-B4LpDpJa.js")) },
      ...servicesWithPages.map(
        (entry) => ({
          path: `services/${entry.slug}`,
          lazy: async () => {
            const [mod, data] = await Promise.all([
              import("./assets/ServiceDetailPage-Bq_PcSBd.js"),
              content(serviceContent, "services", entry.slug)
            ]);
            return {
              Component: () => /* @__PURE__ */ jsx(mod.default, { entry, content: data }),
              handle: { meta: mod.serviceMeta(entry, data) }
            };
          }
        })
      ),
      { path: "products", lazy: page(() => import("./assets/ProductsPage-e5EGgO33.js")) },
      ...saasProducts.map(
        (entry) => ({
          path: `products/${entry.slug}`,
          lazy: async () => {
            const [mod, data] = await Promise.all([import("./assets/ProductDetailPage-HK6R1KRW.js"), content(saasContent, "saas", entry.slug)]);
            return {
              Component: () => /* @__PURE__ */ jsx(mod.default, { entry, content: data }),
              handle: { meta: mod.saasMeta(entry, data) }
            };
          }
        })
      ),
      { path: "industries", lazy: page(() => import("./assets/IndustriesPage-BEdO3X1i.js")) },
      ...industries.map(
        (entry) => ({
          path: `industries/${entry.slug}`,
          lazy: async () => {
            const [mod, data] = await Promise.all([
              import("./assets/IndustryDetailPage-Ct7E7IdZ.js"),
              content(industryContent, "industries", entry.slug)
            ]);
            return {
              Component: () => /* @__PURE__ */ jsx(mod.default, { entry, content: data }),
              handle: { meta: mod.industryMeta(entry, data) }
            };
          }
        })
      ),
      { path: "insights", lazy: page(() => import("./assets/InsightsPage-BiYcUDNT.js")) },
      { path: "about", lazy: page(() => import("./assets/AboutPage-DuLfL-He.js")) },
      { path: "careers", lazy: page(() => import("./assets/CareersPage-CfdBu2s3.js")) },
      { path: "contact", lazy: page(() => import("./assets/ContactPage-DZg3SOPr.js")) },
      { path: "privacy-policy", lazy: page(() => import("./assets/PrivacyPage-D1EWKT8P.js")) },
      { path: "terms-and-conditions", lazy: page(() => import("./assets/TermsPage-BbHyElem.js")) },
      { path: "sitemap", lazy: page(() => import("./assets/SitemapPage-BfSzXTDy.js")) },
      { path: "*", lazy: page(() => import("./assets/NotFoundPage-BlmaKdXK.js")) }
    ]
  }
];
const prerenderPaths = [
  "/",
  "/services/",
  ...servicesWithPages.map((s) => `/services/${s.slug}/`),
  "/products/",
  ...saasProducts.map((p) => `/products/${p.slug}/`),
  "/industries/",
  ...industries.map((i) => `/industries/${i.slug}/`),
  "/insights/",
  "/about/",
  "/careers/",
  "/contact/",
  "/privacy-policy/",
  "/terms-and-conditions/",
  "/sitemap/"
];
async function render(path) {
  const handler = createStaticHandler(routes, { basename: BASE_ROOT });
  const context = await handler.query(new Request(`${SITE_URL}${BASE_ROOT}${path}`));
  if (context instanceof Response) throw new Error(`Unexpected redirect while rendering ${path}`);
  const router = createStaticRouter(handler.dataRoutes, context);
  const html = renderToString(
    /* @__PURE__ */ jsx(StrictMode, { children: /* @__PURE__ */ jsx(StaticRouterProvider, { router, context, hydrate: false }) })
  );
  let meta;
  for (const m of context.matches) meta = m.route.handle?.meta ?? meta;
  if (!meta) throw new Error(`No page meta for ${path}`);
  return { html, head: renderHead(meta), meta, status: context.statusCode };
}
export {
  ArrowRight as A,
  careers as B,
  recaptcha as C,
  CANONICAL_BASE,
  mapsUrl as D,
  deploy as E,
  ORG_ID as O,
  SocialIcon as S,
  SITE_URL,
  websiteSchema as a,
  allServices,
  withBase as b,
  createLucideIcon as c,
  childrenOf,
  company,
  coreServices,
  categoryItems as d,
  departments,
  itemListSchema as e,
  breadcrumbSchema as f,
  graph as g,
  waHref as h,
  images as i,
  industries,
  industryHref,
  getCore as j,
  faqSchema as k,
  serviceSchema as l,
  softwareSchema as m,
  metrics,
  industriesPath as n,
  organizationSchema as o,
  offices,
  productsPath as p,
  partners,
  prerenderPaths,
  absoluteUrl as q,
  team as r,
  render,
  serviceCategories as s,
  saasHref,
  saasProducts,
  serviceHref,
  socials,
  telHref as t,
  clientLogos as u,
  values as v,
  webPageSchema as w,
  testimonials as x,
  yearlyThemes as y,
  contactForm as z
};
