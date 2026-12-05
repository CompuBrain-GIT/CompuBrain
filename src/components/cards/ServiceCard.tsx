import type { ServiceEntry } from '@/types/content';
import { serviceHref, coreServices, childrenOf } from '@/data/services/catalog';
import { RevealCard } from './RevealCard';

export function ServiceCard({ service, headingLevel = 3 }: { service: ServiceEntry; headingLevel?: 2 | 3 }) {
  const parent = coreServices.find((c) => c.slug === service.parent);
  const facts =
    service.kind === 'core'
      ? [{ label: 'Includes', values: childrenOf(service.slug).slice(0, 4).map((s) => s.name) }]
      : [
          { label: 'Service line', values: [parent?.name ?? ''] },
          ...(service.tags.length ? [{ label: 'Covers', values: service.tags.slice(0, 3) }] : []),
        ];
  return (
    <RevealCard
      href={serviceHref(service)}
      name={service.name}
      summary={service.summary}
      facts={facts.filter((f) => f.values.length)}
      cta={service.hasPage ? 'View service' : `Part of ${parent?.name}`}
      headingLevel={headingLevel}
    />
  );
}
