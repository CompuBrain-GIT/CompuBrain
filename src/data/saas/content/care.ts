import { defineContent } from '@/data/define';

/*
 * Care has no public product page on compubrain.com. This copy describes only the modules present in
 * the Care application itself (unit, pre-possession, possession, society and other tickets; stage-wise
 * document folders; photo/video attachments; WhatsApp updates; ticket reports and counters; role-based
 * access). Confirm wording, logo and brand colour before launch — see docs/OUTSTANDING-ITEMS.md.
 */
export default defineContent({
  slug: "care",
  seo: {
    title: "Care: Customer Complaint Management for Real Estate | CompuBrain",
    description: "Care by CompuBrain logs pre-possession, possession and society complaints as tickets, tracks each to closure and reports on it. Book a free demo.",
    primaryKeyword: "real estate complaint management software",
    secondaryKeywords: ["customer care software for builders", "possession complaint tracking", "society complaint management", "real estate after-sales ticketing"],
    intent: "commercial",
  },
  h1: "Care: complaint management for real-estate developers",
  lede: "Every buyer and society complaint — logged, assigned, tracked and closed in one portal.",
  intro: [
    "Care is CompuBrain’s real estate complaint management software. It gives a developer’s customer-care team one portal for every request a buyer raises between booking and long after handover: pre-possession changes, possession snags, society issues and everything else.",
    "Each request becomes a ticket with its own ID, attachments and history, so nothing lives only in a phone call or a WhatsApp chat — and management can see what is open, with whom, and for how long.",
  ],
  overview: {
    question: "What is Care?",
    answer: "Care is a customer-care and complaint-management portal for real-estate developers. It records unit, pre-possession, possession and society complaints as tickets with photos and videos, keeps stage-wise document folders for every member, sends WhatsApp updates and produces ticket reports and counters for the CRM team and management.",
  },
  facts: [
    { label: "Built for", values: ["Real-estate developers", "CRM & customer-care teams", "Housing societies"] },
    { label: "Covers", values: ["Pre-possession", "Possession", "Society", "Other requests"] },
  ],
  featuresHeading: "What Care does",
  features: [
    { title: "Unit and pre-possession tickets", text: "Log change requests and complaints against a specific unit before handover, each with a ticket ID." },
    { title: "Possession and snag tracking", text: "Move a unit’s open items from pre-possession to possession and track every snag to closure." },
    { title: "Society complaints", text: "A separate desk for common-area and society issues once the project is handed over." },
    { title: "Photos and videos on every ticket", text: "Attach multiple images and videos so site teams see the issue before they visit." },
    { title: "Stage-wise document folders", text: "Member, pre-possession, possession, society and other folders keep every file where it belongs." },
    { title: "WhatsApp updates and reports", text: "Update buyers on WhatsApp and review ticket reports, counters and summaries by stage." },
  ],
  sections: [
    {
      heading: "Why do developers need a complaint management system?",
      answer: "Because after-sales requests arrive by phone, email, WhatsApp and site visits, and spreadsheets cannot show which are open, who owns them or how long they have waited. A ticketed portal gives every request an owner and a history, which protects the developer’s reputation at the stage buyers remember most: handover.",
    },
    {
      heading: "How does Care fit with CompuBrain’s other products?",
      answer: "Care picks up where the sale ends. WorkWall tracks the lead and the deal, DocBot generates the agreements and Commune shares documents with buyers; Care then handles every complaint and request from pre-possession to society handover. Ticket Window remains the general-purpose ticketing tool for other support teams.",
      bullets: [
        "FootFall and DigiDend — capture and manage the lead",
        "WorkWall and ProBroker — track the deal and channel partners",
        "DocBot and Commune — create and share the paperwork",
        "Care — after-sales complaints, possession and society support",
      ],
    },
  ],
  useCases: {
    heading: "Where Care is used",
    items: [
      { title: "Pre-possession change requests", text: "Buyers’ layout or finishing requests recorded against the unit before work is done." },
      { title: "Handover snag lists", text: "Possession-stage defects logged with photos and closed one by one." },
      { title: "Society maintenance", text: "Common-area complaints tracked after the society takes over." },
      { title: "Management review", text: "Ticket reports and counters show open, closed and ageing requests by stage." },
    ],
  },
  faqs: [
    { q: "Who is Care for?", a: "Real-estate developers and their CRM or customer-care teams, and the housing societies they hand projects over to." },
    { q: "Can buyers attach photos or videos?", a: "Yes. Every ticket can carry multiple images and videos so the site team sees the issue first." },
    { q: "Does Care send updates to buyers?", a: "Yes. Ticket updates can be sent on WhatsApp from inside the portal." },
    { q: "How much does Care cost?", a: "Pricing is not published. Book a free demo with the CompuBrain products team and we will scope it to your projects." },
  ],
  related: ["saas:commune", "saas:docbot", "saas:workwall", "saas:ticket-window", "industry:real-estate", "custom-web-development"],
});
