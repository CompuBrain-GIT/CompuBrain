import { Link } from 'react-router';
import type { LandingContent, SaasEntry } from '@/types/content';
import type { CSSProperties } from 'react';
import { saasProducts, saasHref, productsPath } from '@/data/saas/catalog';
import { productBrand, productTheme } from '@/config/product-brands';
import { departments, telHref, SITE_URL } from '@/config/site';
import { InnerPageLayout } from '@/components/sections/InnerPageLayout';
import { LandingBody } from '@/components/sections/LandingBody';
import { resolveRelated } from '@/lib/related';
import { imageUrl } from '@/components/ui/ResponsiveImage';
import { graph, webPageSchema, softwareSchema, faqSchema, type PageMeta, type Crumb } from '@/lib/seo';

export function saasMeta(entry: SaasEntry, c: LandingContent): PageMeta {
  return {
    title: c.seo.title,
    description: c.seo.description,
    path: saasHref(entry.slug),
    image: entry.visual.image ? `${SITE_URL}${imageUrl(entry.visual.image)}` : undefined,
    imageAlt: entry.visual.imageAlt,
    ogType: 'product',
  };
}

/** Only Social Media 3.0 publishes a price (USD 999/year, Master Brain §6). */
const offers: Record<string, { price: string; priceCurrency: string; description: string }> = {
  'social-media-3-0': { price: '999', priceCurrency: 'USD', description: 'Yearly plan, paid in advance. Taxes as per current law.' },
};

export default function ProductDetailPage({ entry, content: c }: { entry: SaasEntry; content: LandingContent }) {
  const path = saasHref(entry.slug);
  const crumbs: Crumb[] = [
    { name: 'Home', path: '/' },
    { name: 'Products', path: productsPath },
    { name: entry.name, path },
  ];
  const dept = departments.find((d) => d.id === 'saas')!;
  const meta = saasMeta(entry, c);
  const others = saasProducts.filter((p) => p.slug !== entry.slug);
  const brand = productBrand(entry.slug);

  return (
    <InnerPageLayout
      crumbs={crumbs}
      back={{ name: 'Products', path: productsPath }}
      identity={`Product · ${entry.category}`}
      product={{ logo: brand.logo, theme: productTheme(entry.slug) as CSSProperties | undefined }}
      h1={c.h1}
      lede={c.lede}
      facts={c.facts}
      actions={
        <>
          <Link className="btn btn--product btn--plain" to={`/contact/?topic=${encodeURIComponent(`${entry.name} demo`)}&dept=saas`}>
            Book a free demo
          </Link>
          {entry.externalUrl && (
            <a className="btn btn--ghost btn--plain" href={entry.externalUrl} target="_blank" rel="noopener noreferrer">
              Visit {entry.externalUrl.replace(/^https?:\/\/|\/$/g, '')}
            </a>
          )}
          <a className="btn btn--ghost btn--plain" href="#more">
            More about {entry.name}
          </a>
        </>
      }
      visual={{ ...entry.visual, image: entry.visual.image, wordmark: entry.name, wordmarkSub: entry.tagline, imageAlt: entry.visual.imageAlt }}
      moreTitle={`More about ${entry.name}`}
      aside={
        <>
          <div className="aside-card">
            <p className="mono-label">Free demo</p>
            <p>
              Products team
              <br />
              <a href={telHref(dept.phone)}>{dept.phone}</a>
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-small)' }}>Call or WhatsApp on the same number.</p>
          </div>
          <nav className="aside-card" aria-label="Other products">
            <p className="mono-label">Other products</p>
            <ul>
              {others.map((p) => (
                <li key={p.slug}>
                  <Link to={saasHref(p.slug)}>{p.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </>
      }
      relatedTitle="Other products and related services"
      related={resolveRelated(c.related)}
      cta={{ topic: `${entry.name} demo`, department: 'saas', title: `See ${entry.name} in action.`, text: `Book a free ${entry.name} demo with the CompuBrain products team. We will walk through your workflow, not a generic script.` }}
      jsonLd={graph(
        webPageSchema(meta),
        softwareSchema({
          name: entry.name,
          description: c.overview.answer,
          path,
          category: entry.category,
          features: c.features.map((f) => f.title),
          offer: offers[entry.slug],
        }),
        faqSchema(c.faqs, path),
      )}
    >
      <LandingBody key={c.slug} c={c} name={entry.name} />
    </InnerPageLayout>
  );
}
