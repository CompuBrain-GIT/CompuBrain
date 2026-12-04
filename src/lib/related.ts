import type { RelatedItem } from '@/components/sections/RelatedContent';
import { allServices, coreServices, serviceHref } from '@/data/services/catalog';
import { saasProducts, saasHref } from '@/data/saas/catalog';
import { industries, industryHref } from '@/data/industries/catalog';
import type { Department } from '@/config/site';

/**
 * Resolves related-content references: "aws-hosting" (service), "saas:digidend" (product), "industry:real-estate".
 * Unknown references are dropped silently so a typo never produces a broken link.
 */
export function resolveRelated(refs: string[]): RelatedItem[] {
  return refs.flatMap((ref): RelatedItem[] => {
    if (ref.startsWith('saas:')) {
      const p = saasProducts.find((x) => x.slug === ref.slice(5));
      return p ? [{ name: p.name, href: saasHref(p.slug), meta: p.category, visual: p.visual }] : [];
    }
    if (ref.startsWith('industry:')) {
      const i = industries.find((x) => x.slug === ref.slice(9));
      return i ? [{ name: i.name, href: industryHref(i.slug), meta: 'Industry', visual: i.visual }] : [];
    }
    const s = allServices.find((x) => x.slug === ref && x.hasPage);
    if (!s) return [];
    const parent = coreServices.find((c) => c.slug === s.parent);
    return [{ name: s.name, href: serviceHref(s), meta: s.kind === 'core' ? 'Service line' : parent?.name ?? 'Service', visual: s.visual }];
  });
}

/** Which department line answers enquiries for each service line. */
export const departmentFor: Record<string, Department['id']> = {
  'technology-consultancy': 'sales',
  'domain-hosting-services': 'website',
  'website-development': 'website',
  'ecommerce-website-development': 'ecommerce',
  'performance-marketing': 'digital',
  'search-engine-marketing': 'sem',
  'seo-services': 'sem',
  branding: 'sales',
  'photography-videography': 'photography',
  'social-media-marketing': 'digital',
  'influencer-marketing': 'influencers',
  'broadcasting-services': 'saas',
  'resource-hiring': 'sales',
  'api-development-integration': 'developers',
};
