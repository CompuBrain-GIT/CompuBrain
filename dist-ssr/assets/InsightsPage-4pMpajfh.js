import { jsxs, Fragment, jsx } from "react/jsx-runtime";
import { Link } from "react-router";
import { P as PageHeading } from "./PageHeading-DVMIpbGq.js";
import { F as FaqList } from "./FaqList-8zLvuBYw.js";
import { C as ContactCTA } from "./ContactCTA-DFwhEnn2.js";
import { J as JsonLd } from "./JsonLd-CHd-QimF.js";
import { company, g as graph, j as faqSchema, w as webPageSchema, e as breadcrumbSchema } from "../entry-server.js";
import "react";
import "react-dom/server";
const insightGroups = [
  {
    id: "about-compubrain",
    title: "About CompuBrain",
    link: { label: "Company profile", href: "/about/" },
    faqs: [
      { q: "What is CompuBrain?", a: "CompuBrain Private Limited is a technology consultancy and digital agency in Ahmedabad, Gujarat, founded in 2006. It offers consulting, domains and hosting, website development, digital marketing, branding, photo and video, and its own in-house products." },
      { q: "Who founded CompuBrain?", a: "Bijoy Patel founded CompuBrain in 2006 and still leads the company." },
      { q: "How big is the CompuBrain team?", a: "116 CompuBrainers, including 80+ engineers and programmers, 16+ graphic designers, 12+ content writers, 6+ business analysts and 2+ video and photographers." },
      { q: "How many clients has CompuBrain served?", a: "More than 5,300 qualified clients across 45+ industries, with 100,000+ projects delivered since 2006." },
      { q: "What is CompuBrain’s motto?", a: "“Here to make THE INTERNET a better place.” The brand line is Business | Technology | Innovations, and the 2026 theme is “Transcend. Command.”" },
      { q: "What does “We Do Not Buy Awards” mean?", a: "It is CompuBrain’s stated policy of not paying for award nominations or magazine coverage. The company prefers its reputation to come from client work." }
    ]
  },
  {
    id: "websites-and-hosting",
    title: "Websites, domains & hosting",
    link: { label: "Website development", href: "/services/website-development/" },
    faqs: [
      { q: "Does CompuBrain build e-commerce websites?", a: "Yes — on Shopify, WooCommerce and Magento, with payment gateways, social media integration, maintenance and back-end management." },
      { q: "Which CMS platforms does CompuBrain use?", a: "WordPress, Magento, Shopify, Joomla, Drupal and headless CMS options, chosen to fit the project’s content and team." },
      { q: "How long does a website take?", a: "A basic mobile-first site takes about 4–8 weeks; a landing page can take a few days. Exact time depends on scope." },
      { q: "Does CompuBrain maintain existing websites?", a: "Yes: content updates, bug fixes, security monitoring, backups, performance work and CMS or plugin updates, quoted per website." },
      { q: "Can CompuBrain register and manage my domain?", a: "Yes, including premium domain buying, transfers, privacy protection and auto-renewal. CompuBrain keeps and hosts 18,000+ domains." },
      { q: "What hosting does CompuBrain offer?", a: "AWS, VPS and dedicated hosting, plus SSL certificates and business email on Google Workspace, Microsoft 365 or managed mail." }
    ]
  },
  {
    id: "marketing-and-search",
    title: "Marketing, SEO & AI search",
    link: { label: "SEO services", href: "/services/seo-services/" },
    faqs: [
      { q: "Does CompuBrain run Google and Meta ads?", a: "Yes: Google Search, Display, YouTube and Remarketing ads, and Meta lead generation, video, page and post promotion." },
      { q: "What does CompuBrain’s SEO service include?", a: "On-page and off-page optimisation, Google Business Profile, directory listings, online reputation management, content marketing and Answer Engine Optimization." },
      { q: "What is Answer Engine Optimization (AEO)?", a: "AEO structures your content so AI tools such as ChatGPT, Perplexity and Google AI Overviews cite your brand in their answers. CompuBrain says early results typically take 4–8 weeks." },
      { q: "Does CompuBrain manage social media?", a: "Yes — Instagram, Facebook, X and Threads, LinkedIn, YouTube and Pinterest: content, posting, engagement, influencers, ads, listening and social commerce. 300+ accounts are managed." },
      { q: "Does CompuBrain offer WhatsApp marketing?", a: "Yes, through WhatsApp for Business broadcasting and the NetworkKing and Cortal platforms, alongside email and SMS." },
      { q: "Does CompuBrain build AI chatbots or AI agents?", a: "CompuBrain’s knowledge base lists AI chatbots, AI agents, AI voice assistants, WhatsApp chatbots and OpenAI and Gemini integration among its service topics. Discuss your use case with the Developers team." }
    ]
  },
  {
    id: "saas-products",
    title: "Products",
    link: { label: "All products", href: "/products/" },
    faqs: [
      { q: "What products does CompuBrain have?", a: "CompuBrain has 11 in-house products: WorkWall, Commune, Care, FootFall, DigiDend, Social Media 3.0, Cortal, ProBroker, DocBot, NetworkKing and Ticket Window." },
      { q: "How much do CompuBrain’s products cost?", a: "Product pricing is not published, except Social Media 3.0 at USD 999 per year. Every product offers a free demo through the Products line, +91 63598 50000." },
      { q: "Can I get a product demo?", a: "Yes. Every product offers a free demo — book one on the contact page or call or WhatsApp +91 63598 50000." },
      { q: "Is my data safe in CompuBrain products?", a: "CompuBrain cites a zero data seepage policy, and its products use SSL encryption and multi-factor or two-factor login." }
    ]
  },
  {
    id: "working-with-us",
    title: "Working with CompuBrain",
    link: { label: "Contact book", href: "/contact/" },
    faqs: [
      { q: "How do I contact CompuBrain?", a: "Call +91 95121 50000, WhatsApp +91 75748 50000, or email info@compubrain.com. Every department has its own line ending in 50000." },
      { q: "What are CompuBrain’s office hours?", a: "Office hours are not published. Call +91 95121 50000 or send a WhatsApp message to confirm a time." },
      { q: "Does CompuBrain work outside Ahmedabad?", a: "Yes. CompuBrain serves clients across Gujarat — including Surat and Rajkot — the rest of India and abroad, and runs online meetings on Google Meet and Microsoft Teams." },
      { q: "How is pricing decided for websites and marketing?", a: "Pricing is quoted per project after scoping. Call the relevant department line for a quote." },
      { q: "Can I hire a dedicated developer or designer?", a: "Yes. Resource hiring covers developers, content writers, graphic designers, SEO, IT and social media specialists, and photographers." },
      { q: "Is CompuBrain a Google or Meta partner?", a: "CompuBrain lists Meta, AWS, Microsoft, Google and GoDaddy as official partners." }
    ]
  }
];
const meta = {
  title: "Insights & Answers on Web, SEO, AEO and Products | CompuBrain",
  description: "Direct answers from CompuBrain on websites, hosting, SEO, Answer Engine Optimization, ads, social media, products, pricing, timelines and contact.",
  path: "/insights/"
};
function InsightsPage() {
  const all = insightGroups.flatMap((g) => g.faqs);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      PageHeading,
      {
        title: "Insights",
        large: true,
        lede: "Answers to the questions businesses ask CompuBrain most — written to be direct, factual and current."
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsx("section", { className: "section--tight", "aria-labelledby": "founder-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("p", { className: "mono-label split__label", children: "Founder perspective" }),
        /* @__PURE__ */ jsxs("div", { className: "prose", children: [
          /* @__PURE__ */ jsx("h2", { id: "founder-title", className: "section__title", children: "“For everything that is free on the Internet, you are the product.”" }),
          /* @__PURE__ */ jsxs("p", { className: "lead-text", children: [
            "— ",
            company.founder,
            ", founder of CompuBrain. His working principle for clients: your digital content should live on your own website first. Own your domain, your website and your data, and treat social platforms as distribution — not as the place your brand lives."
          ] }),
          /* @__PURE__ */ jsxs("p", { children: [
            "That idea runs through CompuBrain’s work: keeping and hosting 18,000+ domains for clients, building",
            " ",
            /* @__PURE__ */ jsx(Link, { to: "/products/social-media-3-0/", children: "Social Media 3.0" }),
            " to bring social posts back onto brand websites, and now",
            " ",
            /* @__PURE__ */ jsx(Link, { to: "/services/answer-engine-optimization/", children: "Answer Engine Optimization" }),
            " so AI assistants cite the brand’s own pages."
          ] })
        ] })
      ] }) }),
      insightGroups.map((g) => /* @__PURE__ */ jsx("section", { id: g.id, className: "section--tight", "aria-labelledby": `${g.id}-title`, "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { id: `${g.id}-title`, className: "section__title", children: g.title }),
          g.link && /* @__PURE__ */ jsx("p", { style: { marginTop: 16 }, children: /* @__PURE__ */ jsx(Link, { className: "link-arrow", to: g.link.href, children: g.link.label }) })
        ] }),
        /* @__PURE__ */ jsx(FaqList, { faqs: g.faqs })
      ] }) }, g.id)),
      /* @__PURE__ */ jsx("section", { className: "section--tight", "aria-labelledby": "kb-title", "data-reveal": true, children: /* @__PURE__ */ jsxs("div", { className: "split", children: [
        /* @__PURE__ */ jsx("h2", { id: "kb-title", className: "section__title", children: "Knowledge base" }),
        /* @__PURE__ */ jsxs("div", { className: "prose", children: [
          /* @__PURE__ */ jsx("p", { children: "The CompuBrain Knowledge Base maps hundreds of digital services, categories and technology platforms CompuBrain works with — from AI chatbots and WhatsApp APIs to Shopify, AWS and GA4." }),
          /* @__PURE__ */ jsx("p", { children: /* @__PURE__ */ jsx("a", { className: "link-arrow", href: "https://compubrain.com/knowledge/", target: "_blank", rel: "noopener noreferrer", children: "Open the CompuBrain Knowledge Base" }) })
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ jsx(ContactCTA, { title: "Didn't find your answer?", text: "Ask a CompuBrainer directly. If we don't know, we will say so and find out.", topic: "a question" }),
    /* @__PURE__ */ jsx(JsonLd, { data: graph(
      breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Insights", path: meta.path }]),
      webPageSchema(meta),
      faqSchema(all, "/insights/")
    ) })
  ] });
}
export {
  InsightsPage as default,
  meta
};
