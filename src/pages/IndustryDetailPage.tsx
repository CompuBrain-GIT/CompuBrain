import { Link } from 'react-router';
import type { IndustryEntry, LandingContent } from '@/types/content';
import { industries, industryHref } from '@/data/industries/catalog';
import { InnerPageLayout } from '@/components/sections/InnerPageLayout';
import { LandingBody } from '@/components/sections/LandingBody';
import { resolveRelated } from '@/lib/related';
import { imageUrl } from '@/components/ui/ResponsiveImage';
import { SITE_URL } from '@/config/site';
import { graph, webPageSchema, faqSchema, ORG_ID, absoluteUrl, type PageMeta, type Crumb } from '@/lib/seo';

export function industryMeta(entry: IndustryEntry, c: LandingContent): PageMeta {
  return {
    title: c.seo.title,
    description: c.seo.description,
    path: industryHref(entry.slug),
    image: entry.visual.image ? `${SITE_URL}${imageUrl(entry.visual.image)}` : undefined,
  };
}

export default function IndustryDetailPage({ entry, content: c }: { entry: IndustryEntry; content: LandingContent }) {
  const path = industryHref(entry.slug);
  const crumbs: Crumb[] = [
    { name: 'Home', path: '/' },
    { name: 'Industries', path: '/industries/' },
    { name: entry.name, path },
  ];
  const meta = industryMeta(entry, c);
  return (
    <InnerPageLayout
      crumbs={crumbs}
      back={{ name: 'Industries', path: '/industries/' }}
      identity="Industry"
      h1={c.h1}
      lede={c.lede}
      facts={c.facts}
      actions={
        <>
          <Link className="btn btn--dark btn--plain" to={`/contact/?topic=${encodeURIComponent(entry.name)}&dept=sales`}>
            Discuss your project
          </Link>
          <a className="btn btn--ghost btn--plain" href="#more">
            More about {entry.name}
          </a>
        </>
      }
      visual={{ ...entry.visual, wordmark: entry.name, imageAlt: `${entry.name} by CompuBrain` }}
      moreTitle={`CompuBrain for ${entry.name}`}
      aside={
        <nav className="aside-card" aria-label="Other industries">
          <p className="mono-label">Other industries</p>
          <ul>
            {industries
              .filter((i) => i.slug !== entry.slug)
              .map((i) => (
                <li key={i.slug}>
                  <Link to={industryHref(i.slug)}>{i.name}</Link>
                </li>
              ))}
          </ul>
        </nav>
      }
      relatedTitle="Services and products for this industry"
      related={resolveRelated(c.related)}
      cta={{ topic: entry.name, department: 'sales', title: `Let's talk ${entry.name.split(/[,&]/)[0].trim().toLowerCase()}.` }}
      jsonLd={graph(
        { ...webPageSchema(meta), about: [{ '@id': ORG_ID }, { '@type': 'Thing', name: entry.name }], url: absoluteUrl(path) },
        faqSchema(c.faqs, path),
      )}
    >
      <LandingBody key={c.slug} c={c} name={entry.name} />
    </InnerPageLayout>
  );
}
