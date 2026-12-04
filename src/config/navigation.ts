import { serviceCategories } from '@/data/services/taxonomy';
import { saasProducts, saasHref, productsPath } from '@/data/saas/catalog';
import { industries, industryHref, industriesPath } from '@/data/industries/catalog';

export interface NavLink {
  label: string;
  href: string;
  description?: string;
}

export interface NavColumn {
  heading: NavLink;
  links: NavLink[];
  /** nested sub-groups shown under the heading (e.g. Branding → Naming Services → …) */
  groups?: NavColumn[];
}

export interface NavItem {
  label: string;
  href: string;
  /** mega-menu columns (parent → children) */
  columns?: NavColumn[];
  /** short intro shown in the mega-menu's first column */
  intro?: string;
  /**
   * 'tabs': category rail on the left, the selected category's subcategories on the right (Services).
   * 'grid': intro rail on the left, an even grid of links on the right (Products, Industries).
   */
  layout?: 'tabs' | 'grid';
}

/* The mega-menu lists the approved subcategories only (items marked menu: false appear on the Services page). */
const inMenu = <T extends { menu?: boolean }>(items: T[]) => items.filter((i) => i.menu !== false);
const serviceColumns: NavColumn[] = serviceCategories.map((c) => ({
  heading: { label: c.name, href: c.href, description: c.summary },
  links: inMenu(c.items),
  groups: c.groups?.map((g) => ({ heading: { label: g.label, href: g.href }, links: inMenu(g.items) })),
}));

export const mainNav: NavItem[] = [
  {
    label: 'Services',
    href: '/services/',
    intro: 'Consulting, hosting, websites, marketing, branding and media — under one roof since 2006.',
    columns: serviceColumns,
    layout: 'tabs',
  },
  {
    label: 'Products',
    href: productsPath,
    intro: 'In-house products for leads, documents, messaging, ticketing, customer care and real estate.',
    columns: [
      {
        heading: { label: 'All products', href: productsPath },
        links: saasProducts.map((p) => ({ label: p.name, href: saasHref(p.slug), description: p.category })),
      },
    ],
    // same layout as Industries (count + intro rail, ruled link grid) so the three menus match
    layout: 'grid',
  },
  {
    label: 'Industries',
    href: industriesPath,
    intro: `Digital, technology and marketing work across ${industries.length} industries.`,
    columns: [
      {
        heading: { label: 'All industries', href: industriesPath },
        links: industries.map((i) => ({ label: i.name, href: industryHref(i.slug) })),
      },
    ],
    layout: 'grid',
  },
  { label: 'Insights', href: '/insights/' },
  {
    label: 'About',
    href: '/about/',
    columns: [
      {
        heading: { label: 'About CompuBrain', href: '/about/' },
        links: [
          { label: 'Company profile', href: '/about/#profile' },
          { label: 'Team', href: '/about/#team' },
          { label: 'How we work', href: '/about/#approach' },
          { label: 'Values', href: '/about/#values' },
          { label: 'Client experiences', href: '/about/#clients' },
                ],
      },
    ],
  },
  { label: 'Careers', href: '/careers/' },
  { label: 'Contact', href: '/contact/' },
];

export const legalNav: NavLink[] = [
  { label: 'Privacy Policy', href: '/privacy-policy/' },
  { label: 'Terms & Conditions', href: '/terms-and-conditions/' },
  { label: 'Sitemap', href: '/sitemap/' },
];
