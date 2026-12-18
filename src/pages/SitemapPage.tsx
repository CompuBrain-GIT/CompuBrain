import { Link } from 'react-router';
import { coreServices, childrenOf, serviceHref } from '@/data/services/catalog';
import { saasProducts, saasHref, productsPath } from '@/data/saas/catalog';
import { industries, industryHref, industriesPath } from '@/data/industries/catalog';
import { PageHeading } from '@/components/ui/PageHeading';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbSchema, graph, webPageSchema, type PageMeta } from '@/lib/seo';
import { withBase } from '@/lib/base-path';

export const meta: PageMeta = {
  title: 'Sitemap: All Pages on compubrain.com | CompuBrain',
  description:
    'Every page on compubrain.com in one place: CompuBrain digital marketing and technology services, SaaS products, industries served and company pages.',
  path: '/sitemap/',
};

const companyPages = [
  { label: 'Home', href: '/' },
  { label: 'About CompuBrain', href: '/about/' },
  { label: 'Insights & FAQs', href: '/insights/' },
  { label: 'Careers', href: '/careers/' },
  { label: 'Contact', href: '/contact/' },
  { label: 'Privacy Policy', href: '/privacy-policy/' },
  { label: 'Terms & Conditions', href: '/terms-and-conditions/' },
];

/**
 * Human-readable sitemap (/sitemap/): every indexable page, grouped the way the site is organised.
 * Built from the same catalogues as the routes, so new pages appear here automatically.
 * The machine-readable sitemaps (sitemap.xml and its section files) are generated at build time.
 */
export default function SitemapPage() {
  return (
    <>
      <PageHeading title="Sitemap" large lede="Every page on compubrain.com, grouped by section." />
      <div className="container section--tight">
        <div className="sitemap">
          <section aria-labelledby="sm-company">
            <h2 id="sm-company">Company</h2>
            <ul>
              {companyPages.map((p) => (
                <li key={p.href}>
                  <Link to={p.href}>{p.label}</Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="sm-products">
            <h2 id="sm-products">
              <Link to={productsPath}>Products</Link>
            </h2>
            <ul>
              {saasProducts.map((p) => (
                <li key={p.slug}>
                  <Link to={saasHref(p.slug)}>{p.name}</Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="sm-industries">
            <h2 id="sm-industries">
              <Link to={industriesPath}>Industries</Link>
            </h2>
            <ul>
              {industries.map((i) => (
                <li key={i.slug}>
                  <Link to={industryHref(i.slug)}>{i.name}</Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="sm-services" className="sitemap__wide">
            <h2 id="sm-services">
              <Link to="/services/">Services</Link>
            </h2>
            <div className="sitemap__groups">
              {coreServices
                .filter((c) => c.hasPage)
                .map((c) => {
                  const kids = childrenOf(c.slug).filter((s) => s.hasPage && s.slug !== c.slug);
                  return (
                    <div key={c.slug}>
                      <h3>
                        <Link to={serviceHref(c)}>{c.name}</Link>
                      </h3>
                      {kids.length > 0 && (
                        <ul>
                          {kids.map((s) => (
                            <li key={s.slug}>
                              <Link to={serviceHref(s)}>{s.name}</Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
            </div>
          </section>

          <section aria-labelledby="sm-files" className="sitemap__wide">
            <h2 id="sm-files">For search engines</h2>
            <ul className="sitemap__inline">
              <li>
                <a href={withBase('/sitemap.xml')}>XML sitemap</a>
              </li>
              <li>
                <a href={withBase('/robots.txt')}>robots.txt</a>
              </li>
            </ul>
          </section>
        </div>
      </div>
      <JsonLd data={graph(breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Sitemap', path: meta.path }]), webPageSchema(meta))} />
    </>
  );
}
