import { Link } from 'react-router';
import type { LandingContent, ServiceEntry } from '@/types/content';
import { getCore, childrenOf, serviceHref, coreServices } from '@/data/services/catalog';
import { serviceCategories, categoryItems, type TaxLink } from '@/data/services/taxonomy';
import { ServiceCards } from '@/components/sections/ServiceCards';
import { departments, telHref } from '@/config/site';
import { cardAccent } from '@/config/card-accents';
import { InnerPageLayout } from '@/components/sections/InnerPageLayout';
import { LandingBody } from '@/components/sections/LandingBody';
import { resolveRelated, departmentFor } from '@/lib/related';
import { graph, webPageSchema, serviceSchema, faqSchema, type PageMeta, type Crumb } from '@/lib/seo';
import { imageUrl } from '@/components/ui/ResponsiveImage';
import { SITE_URL } from '@/config/site';

export function serviceMeta(entry: ServiceEntry, c: LandingContent): PageMeta {
  return {
    title: c.seo.title,
    description: c.seo.description,
    path: `/services/${entry.slug}/`,
    image: entry.visual.image ? `${SITE_URL}${imageUrl(entry.visual.image)}` : undefined,
    imageAlt: entry.visual.image ? `${entry.name} by CompuBrain` : undefined,
  };
}

export default function ServiceDetailPage({ entry, content: c }: { entry: ServiceEntry; content: LandingContent }) {
  const isCore = entry.kind === 'core';
  const parent = getCore(entry.parent)!;
  const path = `/services/${entry.slug}/`;
  const crumbs: Crumb[] = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services/' },
    ...(isCore ? [] : [{ name: parent.name, path: serviceHref(parent) }]),
    { name: entry.name, path },
  ];
  const deptId = departmentFor[entry.slug] ?? departmentFor[entry.parent] ?? 'website';
  const dept = departments.find((d) => d.id === deptId)!;
  const family = isCore ? childrenOf(entry.slug) : childrenOf(parent.slug).filter((s) => s.slug !== entry.slug);
  const meta = serviceMeta(entry, c);

  // Category pages list every sub-service as a card, each opening its own page (same set as /services/)
  const category = isCore ? serviceCategories.find((k) => k.href === path) : undefined;
  const subCards: TaxLink[] = category
    ? categoryItems(category)
    : isCore
      ? family.filter((s) => s.hasPage).map((s) => ({ label: s.name, href: serviceHref(s) }))
      : [];
  const subSection = subCards.length > 0 && (
    <section className="container svc-section svc-section--page" aria-labelledby="specialisms-title">
      <div className="svc-section__head">
        <h2 id="specialisms-title" className="svc-section__title">
          {entry.name} services <span className="count">({subCards.length})</span>
        </h2>
      </div>
      {category?.groups ? (
        category.groups.map((g) => (
          <div key={g.label} className="svc-group">
            <h3 className="svc-group__title">
              {g.label} <span className="count">({g.items.length})</span>
            </h3>
            <ServiceCards items={g.items} />
          </div>
        ))
      ) : (
        <ServiceCards items={subCards} />
      )}
    </section>
  );

  return (
    <InnerPageLayout
      crumbs={crumbs}
      back={isCore ? { name: 'Services', path: '/services/' } : { name: parent.name, path: serviceHref(parent) }}
      identity={isCore ? 'Service line' : parent.name}
      h1={c.h1}
      lede={c.lede}
      facts={c.facts}
      actions={
        <>
          <Link className="btn btn--dark btn--plain" to={`/contact/?topic=${encodeURIComponent(entry.name)}&dept=${dept.id}`}>
            Get a proposal
          </Link>
          <a className="btn btn--ghost btn--plain" href="#more">
            More about {entry.name}
          </a>
        </>
      }
      accent={cardAccent(serviceHref(entry))}
      visual={{ ...entry.visual, wordmark: entry.name, wordmarkSub: isCore ? 'CompuBrain service line' : parent.name, imageAlt: `${entry.name} by CompuBrain` }}
      moreTitle={`More about ${entry.name}`}
      beforeMore={subSection || undefined}
      aside={
        <>
          <div className="aside-card">
            <p className="mono-label">Talk to the team</p>
            <p>
              {dept.name}
              <br />
              <a href={telHref(dept.phone)}>{dept.phone}</a>
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-small)' }}>Call or WhatsApp on the same number.</p>
          </div>
          {family.length > 0 && (
            <nav className="aside-card" aria-label={isCore ? `${entry.name} specialisms` : `More in ${parent.name}`}>
              <p className="mono-label">{isCore ? 'Specialisms' : `More in ${parent.name}`}</p>
              <ul>
                {!isCore && (
                  <li>
                    <Link to={serviceHref(parent)}>{parent.name} overview</Link>
                  </li>
                )}
                {family
                  .filter((s) => s.hasPage)
                  .map((s) => (
                    <li key={s.slug}>
                      <Link to={serviceHref(s)}>{s.name}</Link>
                    </li>
                  ))}
              </ul>
            </nav>
          )}
          {isCore && (
            <div className="aside-card">
              <p className="mono-label">Also includes</p>
              <ul className="tag-list">
                {entry.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      }
      relatedTitle={isCore ? 'Other CompuBrain services' : `Related services`}
      related={resolveRelated(c.related.length ? c.related : coreServices.filter((s) => s.slug !== entry.slug).map((s) => s.slug))}
      cta={{ topic: entry.name, department: dept.id, title: `Talk to us about ${entry.name.replace(/\s*\(.*\)/, '')}.` }}
      jsonLd={graph(
        webPageSchema(meta),
        serviceSchema({ name: entry.name, description: c.overview.answer, path, serviceType: c.seo.primaryKeyword, parentName: isCore ? undefined : parent.name }),
        faqSchema(c.faqs, path),
      )}
    >
      <LandingBody key={c.slug} c={c} name={entry.name} />
    </InnerPageLayout>
  );
}
