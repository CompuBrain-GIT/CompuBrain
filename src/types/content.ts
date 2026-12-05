import type { ImageKey } from '@/data/images.generated';

export interface Faq {
  q: string;
  a: string;
}

export interface Step {
  title: string;
  text: string;
}

export interface Feature {
  title: string;
  text: string;
}

/** A question-led section: H2 question, a 40–60 word direct answer, then supporting detail. */
export interface AnswerSection {
  heading: string;
  answer: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface DataTable {
  caption: string;
  columns: string[];
  rows: string[][];
}

export interface FactGroup {
  label: string;
  values: string[];
}

/** Identity used on cards and the right-hand visual panel (Accel 100ms layout). */
export interface Visual {
  /** Tile background token, e.g. 'ink', 'orange', 'sand' — see styles/tokens.css */
  tone: 'ink' | 'orange' | 'sand' | 'stone' | 'sage' | 'navy' | 'lime' | 'yellow' | 'green' | 'white';
  image?: ImageKey;
  imageAlt?: string;
}

export interface PageSeo {
  title: string;
  description: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  intent: 'commercial' | 'transactional' | 'informational' | 'navigational';
}

/** Full landing-page content shared by services, products and industries. */
export interface LandingContent {
  slug: string;
  seo: PageSeo;
  h1: string;
  /** one-line value proposition under the H1 */
  lede: string;
  /** opening paragraphs — first one includes the primary keyword */
  intro: string[];
  /** AEO overview: "What is X?" answered in ~40–60 words */
  overview: { question: string; answer: string };
  facts: FactGroup[];
  features: Feature[];
  featuresHeading: string;
  useCases?: { heading: string; items: Feature[] };
  sections?: AnswerSection[];
  process?: { heading: string; steps: Step[] };
  table?: DataTable;
  faqs: Faq[];
  related: string[];
}

export type ServiceKind = 'core' | 'sub';

export interface ServiceEntry {
  slug: string;
  name: string;
  /** parent core-service slug (equals slug for core services) */
  parent: string;
  kind: ServiceKind;
  summary: string;
  /** subcategories shown on the card and searchable */
  tags: string[];
  /** has a dedicated page (otherwise the card links to the parent page section) */
  hasPage: boolean;
  visual: Visual;
  legacy?: string[];
}

export interface SaasEntry {
  slug: string;
  name: string;
  category: string;
  summary: string;
  tagline: string;
  audience: string;
  visual: Visual;
  legacy?: string[];
  externalUrl?: string;
}

export interface IndustryEntry {
  slug: string;
  name: string;
  summary: string;
  /** the most relevant CompuBrain services, shown on the industry card */
  focus: string[];
  visual: Visual;
  /** old /industries/<slug>/ URLs that 301 to this page */
  legacy?: string[];
}
