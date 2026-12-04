import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import type { Crumb } from '@/lib/seo';
import { breadcrumbSchema } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';

interface Props {
  crumbs: Crumb[];
  /** "Back to …" link to the parent listing (Accel 100ms) */
  back?: Crumb;
  /** emit BreadcrumbList JSON-LD (default true) */
  schema?: boolean;
}

/** Visible breadcrumb + matching BreadcrumbList structured data. */
export function Breadcrumb({ crumbs, back, schema = true }: Props) {
  return (
    <div className="page-nav container">
      {back && (
        <Link to={back.path} className="back-link">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
          Back to {back.name}
        </Link>
      )}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <ol>
          {crumbs.map((c, i) => (
            <li key={c.path}>
              {i === crumbs.length - 1 ? (
                <span aria-current="page">{c.name}</span>
              ) : (
                <Link to={c.path}>{c.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      {schema && <JsonLd data={{ '@context': 'https://schema.org', ...breadcrumbSchema(crumbs) }} />}
    </div>
  );
}
