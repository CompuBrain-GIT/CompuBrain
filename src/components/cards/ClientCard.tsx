import { Link } from 'react-router';
import type { Client } from '@/data/clients';
import { RevealCard } from './RevealCard';

/** Client tile: name at rest; on hover, what CompuBrain did for them with links to each service. */
export function ClientCard({ client, headingLevel = 3 }: { client: Client; headingLevel?: 2 | 3 }) {
  return (
    <RevealCard
      id={client.slug}
      name={client.name}
      summary={client.summary}
      facts={[
        { label: 'Industry', values: [client.industry] },
        { label: 'Work done', values: client.work.map((w) => w.title) },
      ]}
      footer={
        <ul className="tag-list rcard__tags" aria-label={`Services delivered to ${client.name}`}>
          {[...new Map(client.work.map((w) => [w.href, w])).values()].map((w) => (
            <li key={w.href}>
              <Link to={w.href}>{w.service}</Link>
            </li>
          ))}
        </ul>
      }
      headingLevel={headingLevel}
    />
  );
}
