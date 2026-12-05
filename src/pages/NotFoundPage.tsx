import { Link } from 'react-router';
import { coreServices, serviceHref } from '@/data/services/catalog';
import type { PageMeta } from '@/lib/seo';

export const meta: PageMeta = {
  title: 'Page not found | CompuBrain',
  description: 'The page you were looking for does not exist or has moved. Find CompuBrain services, products and contact details here.',
  path: '/404/',
  noindex: true,
};

export default function NotFoundPage() {
  return (
    <div className="container not-found">
      <p className="mono-label" style={{ color: 'var(--label)' }}>
        Error 404
      </p>
      <h1 className="page-heading__title" style={{ fontSize: 'var(--fs-display)', fontWeight: 300, lineHeight: 1.12 }}>
        This page doesn’t exist.
      </h1>
      <p className="lead-text" style={{ color: 'var(--text-muted)', maxWidth: '38rem' }}>
        It may have moved when we rebuilt compubrain.com. Use the search button at the bottom right, or start from one of these pages.
      </p>
      <div className="btn-row">
        <Link className="btn btn--accent" to="/">
          Go to the homepage
        </Link>
        <Link className="btn btn--ghost" to="/services/">
          Browse services
        </Link>
        <Link className="btn btn--ghost" to="/products/">
          See our products
        </Link>
        <Link className="btn btn--ghost" to="/contact/">
          Contact CompuBrain
        </Link>
      </div>
      <nav aria-label="Popular services">
        <ul className="tag-list" style={{ marginTop: 16 }}>
          {coreServices.map((s) => (
            <li key={s.slug}>
              <Link to={serviceHref(s)}>{s.name}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
