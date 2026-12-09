import { useMemo, useState } from 'react';
import { saasProducts, saasHref, productsPath } from '@/data/saas/catalog';
import { ProductCard } from '@/components/cards/ProductCard';
import { PageHeading } from '@/components/ui/PageHeading';
import { SearchBar } from '@/components/ui/SearchBar';
import { ContactCTA } from '@/components/sections/ContactCTA';
import { JsonLd } from '@/components/seo/JsonLd';
import { matches } from '@/lib/search';
import { breadcrumbSchema, graph, webPageSchema, itemListSchema, type PageMeta } from '@/lib/seo';

export const meta: PageMeta = {
  title: 'Products for Leads, Documents, Care & Messaging | CompuBrain',
  description:
    'CompuBrain’s in-house products: WorkWall, Commune, Care, FootFall, DigiDend, Social Media 3.0, Cortal, ProBroker, DocBot, NetworkKing, Ticket Window.',
  path: productsPath,
};

export default function ProductsPage() {
  const [q, setQ] = useState('');
  const results = useMemo(
    () => saasProducts.filter((p) => matches([p.name, p.category, p.summary, p.tagline, p.audience].join(' '), q)),
    [q],
  );
  return (
    <>
      <PageHeading
        title="Products"
        large
        count={saasProducts.length}
        lede="CompuBrain has built 11 in-house products to take manual work and data loss out of sales, documents, messaging, customer care and support. Every product offers a free demo."
      />
      <div className="container">
        <div className="listing-toolbar">
          <SearchBar value={q} onChange={setQ} label="Search products" placeholder="Search products, e.g. leads, WhatsApp, documents" />
          <p className="result-count" aria-live="polite">
            {results.length} of {saasProducts.length} products
          </p>
        </div>
        {results.length ? (
          <ul className="card-grid">
            {results.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} headingLevel={2} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <p className="lead-text">No products match “{q}”.</p>
            <button type="button" className="btn btn--dark" onClick={() => setQ('')}>
              Clear search
            </button>
          </div>
        )}
        <section className="section--tight" aria-labelledby="stack-title" style={{ marginTop: 'var(--section)' }} data-reveal>
          <div className="split">
            <h2 id="stack-title" className="section__title">
              How the products work together
            </h2>
            <div className="prose">
              <p className="lead-text">
                Several CompuBrain products connect into one lead-to-close flow, used most by real-estate developers.
              </p>
              <ol>
                <li>FootFall captures visitors at site visits, showrooms and events.</li>
                <li>DigiDend collects every enquiry — website, Facebook, Instagram, Google Ads — in one dashboard.</li>
                <li>WorkWall tracks each lead’s timeline, transactions and follow-ups.</li>
                <li>DocBot generates the agreements; Commune stores and shares them with buyers.</li>
                <li>Care logs and tracks every buyer complaint from pre-possession to society handover.</li>
                <li>ProBroker keeps channel partners informed; NetworkKing and Cortal handle broadcasts and personalised messages.</li>
                <li>Ticket Window resolves after-sales support requests.</li>
              </ol>
            </div>
          </div>
        </section>
      </div>
      <ContactCTA title="See a product in action." text="Every CompuBrain product offers a free demo. Tell us your workflow and we will show you the parts that matter." department="saas" topic="a product demo" />
      <JsonLd
        data={graph(
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Products', path: meta.path }]),
          webPageSchema(meta, 'CollectionPage'),
          itemListSchema('CompuBrain products', saasProducts.map((p) => ({ name: p.name, path: saasHref(p.slug) }))),
        )}
      />
    </>
  );
}
