import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { servicesWithPages } from '@/data/services/catalog';
import { saasProducts } from '@/data/saas/catalog';
import { industries } from '@/data/industries/catalog';
import type { LandingContent } from '@/types/content';
import type { PageMeta } from '@/lib/seo';

type PageModule = { default: ComponentType; meta: PageMeta };
type ContentModule = { default: LandingContent };

/* Heavy page content is code-split per page and only downloaded for the page being viewed. */
const serviceContent = import.meta.glob<ContentModule>('./data/services/content/*.ts');
const saasContent = import.meta.glob<ContentModule>('./data/saas/content/*.ts');
const industryContent = import.meta.glob<ContentModule>('./data/industries/content/*.ts');

const page = (load: () => Promise<PageModule>) => async () => {
  const m = await load();
  return { Component: m.default, handle: { meta: m.meta } };
};

const content = (map: Record<string, () => Promise<ContentModule>>, dir: string, slug: string) => {
  const loader = map[`./data/${dir}/content/${slug}.ts`];
  if (!loader) throw new Error(`Missing content file src/data/${dir}/content/${slug}.ts`);
  return loader().then((m) => m.default);
};

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: SiteLayout,
    children: [
      { index: true, lazy: page(() => import('./pages/HomePage')) },
      { path: 'services', lazy: page(() => import('./pages/ServicesPage')) },
      ...servicesWithPages.map(
        (entry): RouteObject => ({
          path: `services/${entry.slug}`,
          lazy: async () => {
            const [mod, data] = await Promise.all([
              import('./pages/ServiceDetailPage'),
              content(serviceContent, 'services', entry.slug),
            ]);
            return {
              Component: () => <mod.default entry={entry} content={data} />,
              handle: { meta: mod.serviceMeta(entry, data) },
            };
          },
        }),
      ),
      { path: 'products', lazy: page(() => import('./pages/ProductsPage')) },
      ...saasProducts.map(
        (entry): RouteObject => ({
          path: `products/${entry.slug}`,
          lazy: async () => {
            const [mod, data] = await Promise.all([import('./pages/ProductDetailPage'), content(saasContent, 'saas', entry.slug)]);
            return {
              Component: () => <mod.default entry={entry} content={data} />,
              handle: { meta: mod.saasMeta(entry, data) },
            };
          },
        }),
      ),
      { path: 'industries', lazy: page(() => import('./pages/IndustriesPage')) },
      ...industries.map(
        (entry): RouteObject => ({
          path: `industries/${entry.slug}`,
          lazy: async () => {
            const [mod, data] = await Promise.all([
              import('./pages/IndustryDetailPage'),
              content(industryContent, 'industries', entry.slug),
            ]);
            return {
              Component: () => <mod.default entry={entry} content={data} />,
              handle: { meta: mod.industryMeta(entry, data) },
            };
          },
        }),
      ),
      { path: 'insights', lazy: page(() => import('./pages/InsightsPage')) },
      { path: 'about', lazy: page(() => import('./pages/AboutPage')) },
      { path: 'careers', lazy: page(() => import('./pages/CareersPage')) },
      { path: 'contact', lazy: page(() => import('./pages/ContactPage')) },
      { path: 'privacy-policy', lazy: page(() => import('./pages/PrivacyPage')) },
      { path: 'terms-and-conditions', lazy: page(() => import('./pages/TermsPage')) },
      { path: 'sitemap', lazy: page(() => import('./pages/SitemapPage')) },
      { path: '*', lazy: page(() => import('./pages/NotFoundPage')) },
    ],
  },
];

/** Every indexable URL, pre-rendered to static HTML at build time. */
export const prerenderPaths: string[] = [
  '/',
  '/services/',
  ...servicesWithPages.map((s) => `/services/${s.slug}/`),
  '/products/',
  ...saasProducts.map((p) => `/products/${p.slug}/`),
  '/industries/',
  ...industries.map((i) => `/industries/${i.slug}/`),
  '/insights/',
  '/about/',
  '/careers/',
  '/contact/',
  '/privacy-policy/',
  '/terms-and-conditions/',
  '/sitemap/',
];
