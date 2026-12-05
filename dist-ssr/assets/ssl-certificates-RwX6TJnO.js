import { d as defineContent } from "./define-DiDW4MrA.js";
const sslCertificates = defineContent({
  slug: "ssl-certificates",
  seo: {
    title: "SSL Certificates: DV, OV, EV & Wildcard | CompuBrain",
    description: "Buy and install SSL certificates with CompuBrain: DV, OV, EV and wildcard certificates, free Let’s Encrypt where suitable, renewals and HTTPS set-up.",
    primaryKeyword: "SSL certificates",
    secondaryKeywords: ["buy SSL certificate India", "wildcard SSL", "EV SSL certificate", "SSL installation"],
    intent: "transactional"
  },
  h1: "SSL Certificates & HTTPS Set-up",
  lede: "SSL certificates supplied, installed and renewed for you — DV, OV, EV and wildcard — so every page loads over HTTPS.",
  intro: [
    "CompuBrain supplies and installs SSL certificates for websites, stores and applications. We choose the right certificate type, install it on your server, redirect all traffic to HTTPS and track renewals.",
    "For many sites a free Let's Encrypt certificate is enough. Businesses that need verified organisation details or cover many subdomains choose OV, EV or wildcard certificates."
  ],
  overview: {
    question: "What does an SSL certificate do?",
    answer: "An SSL (TLS) certificate encrypts data travelling between a visitor's browser and your server and proves the site's identity, enabling HTTPS and the padlock icon. It protects data in transit only; it does not make a website secure on its own, so servers and software still need updates and firewalls."
  },
  facts: [
    { label: "Types", values: ["DV", "OV", "EV", "Wildcard"] },
    { label: "Free option", values: ["Let’s Encrypt"] },
    { label: "Included", values: ["Installation", "HTTPS redirects", "Renewal tracking"] }
  ],
  featuresHeading: "SSL services",
  features: [
    { title: "Domain Validated (DV)", text: "Fast, low-cost encryption for blogs and business sites." },
    { title: "Organisation Validated (OV)", text: "Verifies your business identity for corporate and lead-generation sites." },
    { title: "Extended Validation (EV)", text: "The strictest validation, around $100–500 a year at market rates." },
    { title: "Wildcard certificates", text: "One certificate for all subdomains of a domain." },
    { title: "Installation & redirects", text: "Certificate installed, HTTP redirected to HTTPS, mixed content fixed." },
    { title: "Renewals", text: "Expiry tracked so browsers never show a security warning." }
  ],
  table: {
    caption: "SSL certificate types compared",
    columns: ["Type", "Validates", "Typical use"],
    rows: [
      ["DV", "Domain control", "Blogs, brochure sites"],
      ["OV", "Domain and organisation", "Corporate and lead-generation sites"],
      ["EV", "Domain and organisation, extended checks", "Finance, e-commerce, high-trust sites"],
      ["Wildcard", "A domain and all its subdomains", "Sites with many subdomains"]
    ]
  },
  process: {
    heading: "How SSL set-up works",
    steps: [
      { title: "Choose", text: "Match the certificate type to your site and compliance needs." },
      { title: "Validate", text: "Complete domain or organisation validation with the certificate authority." },
      { title: "Install", text: "Install on the server and redirect all traffic to HTTPS." },
      { title: "Renew", text: "Track expiry and renew before the certificate lapses." }
    ]
  },
  faqs: [
    { q: "Is a free SSL certificate good enough?", a: "For many sites, yes. Let’s Encrypt provides the same encryption; paid OV and EV certificates add identity validation and support." },
    { q: "Does SSL make my website secure?", a: "SSL protects data in transit only. Server updates, backups, firewalls and malware scanning are still needed." },
    { q: "Does HTTPS help SEO?", a: "HTTPS is a lightweight ranking signal and browsers warn users about non-HTTPS pages, so it matters for trust and conversions." },
    { q: "Is SSL included with premium domains?", a: "No. SSL is a separate certificate that CompuBrain supplies and installs." },
    { q: "What happens if my SSL expires?", a: "Browsers show security warnings that drive visitors away. CompuBrain tracks renewals to prevent this." }
  ],
  related: ["domain-registration", "vps-hosting", "aws-hosting", "website-maintenance", "domain-hosting-services"]
});
export {
  sslCertificates as default
};
