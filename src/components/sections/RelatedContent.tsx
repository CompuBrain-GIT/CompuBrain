import { Link } from 'react-router';
import { HorizontalShowcase } from '@/components/ui/HorizontalShowcase';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import type { ImageKey } from '@/data/images.generated';
import type { Visual } from '@/types/content';

export interface RelatedItem {
  name: string;
  href: string;
  meta: string;
  visual: Visual;
  image?: ImageKey;
}

/** "Other companies in our portfolio" strip from the Accel profile page. */
export function RelatedContent({ title, items }: { title: string; items: RelatedItem[] }) {
  if (!items.length) return null;
  return (
    <section className="related" aria-labelledby="related-title">
      <h2 id="related-title" className="related__title">
        {title}
      </h2>
      <HorizontalShowcase label={title}>
        {items.map((it) => {
          const img = it.image ?? it.visual.image;
          return (
            <Link key={it.href} to={it.href} className={`showcase__item${img ? '' : ` is-text tone-${it.visual.tone}`}`}>
              {img && <ResponsiveImage image={img} alt="" sizes="(min-width: 1440px) 334px, (min-width: 768px) 24vw, 220px" />}
              <span className="showcase__name">
                <span className="showcase__meta" style={img ? undefined : { color: 'inherit', opacity: 0.75 }}>
                  {it.meta}
                </span>
                {it.name}
              </span>
            </Link>
          );
        })}
      </HorizontalShowcase>
    </section>
  );
}
