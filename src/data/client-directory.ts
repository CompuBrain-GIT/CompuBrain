/**
 * The CompuBrain client directory: every record in `client-directory.csv` (Company Name, Industry,
 * Services Provided), parsed once at module load for both pre-rendering and the browser.
 *
 * Rules (see docs/OUTSTANDING-ITEMS.md → "Proof and case studies"):
 * - Company names, industries and service labels are shown exactly as recorded; only surrounding
 *   whitespace is trimmed and a label repeated within one record is listed once.
 * - Records whose names differ only in case or spacing (e.g. "Corrtech" / "CORRTECH") are distinct
 *   rows with different services, so each keeps its own card and a unique anchor (`-2` suffix).
 * - The one-line summary is derived only from the industry and the listed services; it never states
 *   projects, outcomes, metrics or testimonials.
 *
 * To update the directory, edit the CSV. Nothing else needs to change.
 */
import csv from './client-directory.csv?raw';
import { slugify } from '@/lib/slug';

export interface DirectoryClient {
  /** unique, URL-safe anchor id */
  slug: string;
  name: string;
  industry: string;
  industrySlug: string;
  /** service labels exactly as recorded, in a consistent display order */
  services: string[];
  summary: string;
}

/** The recognised service lines, in display order. Labels outside this list are still shown. */
export const directoryServices = [
  'Website Development',
  'eCommerce Website',
  'Custom Development',
  'SEO Microsites',
  'SEO/GEO/AEO',
  'Digital Marketing',
  'Performance Marketing',
  'Branding',
  'Photography & Videography',
  '360 Virtual Tour',
  'CRM',
  'ERP',
  'Ticketing System',
  'Whatsapp Automation',
] as const;

/** Plain-language areas used in the summary sentence; each service maps to one area. */
const areas: { label: string; services: readonly string[] }[] = [
  { label: 'web and software development', services: ['Website Development', 'eCommerce Website', 'Custom Development', '360 Virtual Tour'] },
  { label: 'search visibility', services: ['SEO/GEO/AEO', 'SEO Microsites'] },
  { label: 'digital and performance marketing', services: ['Digital Marketing', 'Performance Marketing'] },
  { label: 'brand and visual content', services: ['Branding', 'Photography & Videography'] },
  { label: 'business systems', services: ['CRM', 'ERP', 'Ticketing System'] },
  { label: 'WhatsApp automation', services: ['Whatsapp Automation'] },
];

/** How each recorded industry reads inside a sentence ("this … client"). */
const industryPhrase: Record<string, string> = {
  Architect: 'architecture',
  'Event Management': 'event management',
  'Food & Beverages': 'food and beverage',
  'Health & Wellness': 'health and wellness',
  'Life Style': 'lifestyle',
  'Logistics & Supply Chain': 'logistics and supply chain',
  'Not for profit': 'not-for-profit',
  'Service Provider': 'service provider',
  'Travel & Transportation': 'travel and transportation',
  FMCG: 'FMCG',
  IT: 'IT',
};

const listJoin = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

function summarise(industry: string, services: string[]) {
  const covered = areas.filter((a) => a.services.some((s) => services.includes(s))).map((a) => a.label);
  const who = `this ${industryPhrase[industry] ?? industry.toLowerCase()} client`;
  return covered.length
    ? `CompuBrain’s work for ${who} covers ${listJoin(covered)}.`
    : `Services CompuBrain has delivered for ${who}.`;
}

/** Splits one CSV line (comma-separated, double-quoted fields may contain commas). */
function parseLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') (cur += '"'), i++;
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') out.push(cur), (cur = '');
    else cur += ch;
  }
  out.push(cur);
  return out;
}

const order = (s: string) => {
  const i = (directoryServices as readonly string[]).indexOf(s);
  return i === -1 ? directoryServices.length : i;
};

function parse(): DirectoryClient[] {
  const used = new Map<string, number>();
  return csv
    .split(/\r?\n/)
    .slice(1)
    .filter((l) => l.trim())
    .map((line) => {
      const [rawName = '', rawIndustry = '', rawServices = ''] = parseLine(line);
      const name = rawName.trim();
      const industry = rawIndustry.trim();
      const services = [...new Set(rawServices.split(',').map((s) => s.trim()).filter(Boolean))].sort((a, b) => order(a) - order(b));
      const base = slugify(name) || 'client';
      const n = (used.get(base) ?? 0) + 1;
      used.set(base, n);
      return {
        slug: n === 1 ? base : `${base}-${n}`,
        name,
        industry,
        industrySlug: slugify(industry),
        services,
        summary: summarise(industry, services),
      };
    });
}

/** Every client record, in the order of the source file. */
export const directory: DirectoryClient[] = parse();

/** Industries A–Z with their clients sorted by name (case-insensitive). */
export const directoryByIndustry = [...new Set(directory.map((c) => c.industry))]
  .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
  .map((industry) => ({
    industry,
    slug: slugify(industry),
    clients: directory
      .filter((c) => c.industry === industry)
      .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base', numeric: true })),
  }));

/** Anchor for a client by name (case-insensitive exact match), if the directory lists it. */
export const directorySlug = (name: string) => directory.find((c) => c.name.toLowerCase() === name.toLowerCase())?.slug;
