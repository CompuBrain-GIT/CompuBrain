import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import type { FactGroup, Visual } from '@/types/content';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { cardAccent } from '@/config/card-accents';

export interface RevealCardProps {
  name: string;
  summary: string;
  /** mono-labelled facts revealed on hover, e.g. { label: 'Clients include', values: [...] } */
  facts?: FactGroup[];
  /** whole card is a link; omit when the card holds its own links (see `footer`) */
  href?: string;
  cta?: string;
  /** optional media shown at rest; folds away on hover */
  media?: { visual: Visual; alt: string; sizes: string; caption?: string; /** 'contain' shows the whole image (posters) */ fit?: 'cover' | 'contain' };
  footer?: ReactNode;
  id?: string;
  headingLevel?: 2 | 3;
  /**
   * Product cards: the supplied logo replaces the name at rest (as on Accel's company tiles) and the
   * product's brand colour (CSS variables from productTheme) drives the bar, name and focus states.
   */
  brand?: { logo?: { src: string; darkSrc?: string; width: number; height: number } | null; style?: CSSProperties };
}

/**
 * The single card pattern used by every listing grid (services, products, industries, work).
 * Rest: a grey tile with the name. Hover / keyboard focus (pointer devices ≥768px): a white panel
 * lifts over its neighbours with a single-colour top bar (from the card accent palette, or the
 * product's brand colour), orange name, summary and labelled facts —
 * after Accel's company tiles. Touch devices get a static tile with the summary.
 */
export function RevealCard({ name, summary, facts = [], href, cta, media, footer, id, headingLevel = 3, brand }: RevealCardProps) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const logo = brand?.logo;
  // near-square marks (e.g. Social Media 3.0's "3.0") need the product name beside them to be identifiable
  const isMark = logo ? logo.width / logo.height < 3 : false;
  // one palette colour per card, stable across refreshes; product cards use their brand colour instead
  const style = brand ? brand.style : ({ '--card-accent': cardAccent(href ?? id ?? name) } as CSSProperties);
  const cls = `rcard${media ? ' rcard--media' : ''}${brand ? ' rcard--product' : ''}${brand?.style ? ' is-themed' : ''}${logo ? ' has-logo' : ''}${isMark ? ' has-mark' : ''}`;

  const body = (
    <div className="rcard__panel">
      {media && (
        <div className="rcard__media-wrap">
          <figure className={`rcard__media tone-${media.visual.tone}${media.fit === 'contain' ? ' rcard__media--contain' : ''}`}>
            {media.visual.image ? (
              <ResponsiveImage image={media.visual.image} alt={media.alt} sizes={media.sizes} />
            ) : (
              <span className="rcard__initial" aria-hidden="true">
                {name.charAt(0)}
              </span>
            )}
            {media.caption && <figcaption className="visually-hidden">{media.caption}</figcaption>}
          </figure>
        </div>
      )}
      <div className="rcard__head">
        {logo && (
          <span className="rcard__logo">
            <img className="logo-light" src={logo.src} width={logo.width} height={logo.height} alt="" loading="lazy" decoding="async" />
            {logo.darkSrc && <img className="logo-dark" src={logo.darkSrc} width={logo.width} height={logo.height} alt="" loading="lazy" decoding="async" />}
          </span>
        )}
        <H className="rcard__name">{name}</H>
      </div>
      <div className="rcard__more">
        <div className="rcard__inner">
          <p className="rcard__summary">{summary}</p>
          {facts.length > 0 && (
            <dl className="rcard__facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  {f.values.map((v, j) => (
                    <dd key={j}>{v}</dd>
                  ))}
                </div>
              ))}
            </dl>
          )}
          {footer}
          {cta && (
            <span className="rcard__cta">
              {cta}
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </span>
          )}
        </div>
      </div>
    </div>
  );

  return href ? (
    <Link to={href} className={cls} id={id} style={style}>
      {body}
    </Link>
  ) : (
    <article className={cls} id={id} style={style}>
      {body}
    </article>
  );
}
