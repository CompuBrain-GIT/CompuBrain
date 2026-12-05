import type { TaxLink } from '@/data/services/taxonomy';
import { allServices } from '@/data/services/catalog';
import { RevealCard } from '@/components/cards/RevealCard';

/** The landing page behind a card link, for its hover summary. */
const entryFor = (href: string) => allServices.find((s) => s.hasPage && href === `/services/${s.slug}/`);

/** Sub-service cards: each opens that service's own page. */
export function ServiceCards({ items, headingLevel = 3 }: { items: TaxLink[]; headingLevel?: 2 | 3 }) {
  return (
    <ul className="card-grid">
      {items.map((i) => {
        const e = entryFor(i.href);
        return (
          <li key={i.label}>
            <RevealCard
              href={i.href}
              name={i.label}
              summary={e?.summary ?? ''}
              facts={e && e.tags.length ? [{ label: 'Includes', values: e.tags.slice(0, 3) }] : []}
              cta="View service"
              headingLevel={headingLevel}
            />
          </li>
        );
      })}
    </ul>
  );
}
