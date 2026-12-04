import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router';
import { routes, prerenderPaths } from './routes';
import { renderHead, type PageMeta } from '@/lib/seo';
import type { RouteHandle } from '@/components/seo/HeadManager';

export { prerenderPaths };

/** Renders one URL to static HTML + head tags. Used by scripts/prerender.mjs. */
export async function render(path: string) {
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request(`https://compubrain.com${path}`));
  if (context instanceof Response) throw new Error(`Unexpected redirect while rendering ${path}`);
  const router = createStaticRouter(handler.dataRoutes, context);
  const html = renderToString(
    <StrictMode>
      <StaticRouterProvider router={router} context={context} hydrate={false} />
    </StrictMode>,
  );
  let meta: PageMeta | undefined;
  for (const m of context.matches) meta = (m.route.handle as RouteHandle | undefined)?.meta ?? meta;
  if (!meta) throw new Error(`No page meta for ${path}`);
  return { html, head: renderHead(meta), meta, status: context.statusCode };
}

/* Data re-exported for the build scripts (sitemap, llms.txt, redirects). */
export { SITE_URL, company, metrics, offices, departments, socials, partners } from '@/config/site';
export { allServices, coreServices, childrenOf, serviceHref } from '@/data/services/catalog';
export { saasProducts, saasHref } from '@/data/saas/catalog';
export { industries, industryHref } from '@/data/industries/catalog';
