import type { CSSProperties, ReactNode } from 'react';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { JsonLd } from '@/components/seo/JsonLd';
import { RelatedContent, type RelatedItem } from './RelatedContent';
import { ContactCTA } from './ContactCTA';
import type { Crumb } from '@/lib/seo';
import type { FactGroup, Visual } from '@/types/content';
import type { Department } from '@/config/site';
import { accentInk } from '@/config/card-accents';

export interface InnerPageProps {
  crumbs: Crumb[];
  back: Crumb;
  identity: string;
  h1: string;
  lede: string;
  facts: FactGroup[];
  actions: ReactNode;
  visual: Visual & { wordmark: string; wordmarkSub?: string; caption?: string };
  moreTitle: string;
  children: ReactNode;
  /** full-width content between the profile and "More about" (e.g. a category's sub-service cards) */
  beforeMore?: ReactNode;
  aside?: ReactNode;
  relatedTitle: string;
  related: RelatedItem[];
  cta: { title?: string; text?: string; department?: Department['id']; topic: string };
  jsonLd: object;
  /**
   * Product pages: the supplied logo is shown in the visual panel, and `theme` (CSS variables from
   * productTheme) re-points the page's accent to the product's brand colour.
   */
  /**
   * Service pages: the colour of the top-bar highlight on this service's card (Services page), used
   * as the visual panel's background so the card and its page match. Text switches to black/white.
   */
  accent?: string;
  product?: { logo: { src: string; darkSrc?: string; width: number; height: number } | null; theme?: CSSProperties };
}

/**
 * Shared template for every service, product and industry page — adapted from the Accel
 * company profile: back link → two-column profile cards → "More about …" → related strip → CTA.
 */
export function InnerPageLayout(p: InnerPageProps) {
  const { visual, product } = p;
  const logo = product?.logo;
  const content = (
    <>
      <Breadcrumb crumbs={p.crumbs} back={p.back} />
      <div className="container">
        <div className="profile">
          <section className="profile__card" aria-labelledby="page-title">
            <span className="profile__identity mono-label">{p.identity}</span>
            <h1 id="page-title" className="profile__title">
              {p.h1}
            </h1>
            <p className="profile__lede">{p.lede}</p>
            {p.facts.length > 0 && (
              <dl className="profile__facts">
                {p.facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    {f.values.map((v, j) => (
                      <dd key={j}>{v}</dd>
                    ))}
                  </div>
                ))}
              </dl>
            )}
            <div className="profile__actions">{p.actions}</div>
          </section>
          <figure
            className={
              logo
                ? 'profile__visual profile__visual--product'
                : p.accent
                  ? 'profile__visual is-accent'
                  : `profile__visual tone-${visual.tone}${visual.image ? ' is-photo' : ''}`
            }
            style={logo || !p.accent ? { margin: 0 } : { margin: 0, background: p.accent, color: accentInk(p.accent) }}
          >
            {logo ? (
              <figcaption className="profile__brand">
                <span className={`profile__logo${logo.width / logo.height < 3 ? ' is-mark' : ''}`}>
                  <img className="logo-light" src={logo.src} width={logo.width} height={logo.height} alt={`${visual.wordmark} logo`} decoding="async" />
                  {logo.darkSrc && <img className="logo-dark" src={logo.darkSrc} width={logo.width} height={logo.height} alt={`${visual.wordmark} logo`} decoding="async" />}
                </span>
                {visual.wordmarkSub && <small>{visual.wordmarkSub}</small>}
              </figcaption>
            ) : visual.image && !p.accent ? (
              <>
                <ResponsiveImage
                  image={visual.image}
                  alt={visual.imageAlt ?? visual.wordmark}
                  sizes="(min-width: 960px) 48vw, 100vw"
                  priority
                />
                {visual.caption && <figcaption className="profile__caption">{visual.caption}</figcaption>}
              </>
            ) : (
              <figcaption className="profile__wordmark">
                {visual.wordmark}
                {visual.wordmarkSub && <small>{visual.wordmarkSub}</small>}
              </figcaption>
            )}
          </figure>
        </div>
      </div>

      {p.beforeMore}

      <section
        className="more container"
        id="more"
        aria-labelledby="more-title"
        style={p.accent ? ({ '--page-accent': p.accent } as CSSProperties) : undefined}
      >
        <h2 id="more-title" className="more__title">
          {p.moreTitle}
        </h2>
        <div className="more__layout">
          <div className="more__main">{p.children}</div>
          {p.aside && <aside className="more__aside" aria-label="Related links">{p.aside}</aside>}
        </div>
      </section>

      <RelatedContent title={p.relatedTitle} items={p.related} />
      <ContactCTA {...p.cta} />
      <JsonLd data={p.jsonLd} />
    </>
  );
  if (!product) return content;
  return (
    <div className={`product-page${product.theme ? ' is-themed' : ''}`} style={product.theme}>
      {content}
    </div>
  );
}
