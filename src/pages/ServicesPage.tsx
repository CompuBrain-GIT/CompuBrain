import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { serviceCategories, categoryItems } from '@/data/services/taxonomy';
import { ServiceCards } from '@/components/sections/ServiceCards';
import { PageHeading } from '@/components/ui/PageHeading';
import { ContactCTA } from '@/components/sections/ContactCTA';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbSchema, graph, webPageSchema, itemListSchema, type PageMeta } from '@/lib/seo';

export const meta: PageMeta = {
  title: 'Digital & Technology Services in Ahmedabad | CompuBrain',
  description:
    'Explore every CompuBrain service: consulting, domains and hosting, websites, e-commerce, Google and Meta ads, SEO, AEO, branding, social media and video.',
  path: '/services/',
};

const subcategoryCount = serviceCategories.reduce((n, c) => n + categoryItems(c).length, 0);

export default function ServicesPage() {
  return (
    <>
      <PageHeading
        title="Services"
        large
        count={serviceCategories.length}
        lede={`${serviceCategories.length} service lines and ${subcategoryCount} specialisms — consulting, hosting, websites, marketing, branding, social media, broadcasting and resource hiring — from one Ahmedabad team.`}
      />

      <div className="container service-directory">
        {serviceCategories.map((c) => {
          const items = categoryItems(c);
          return (
            <section key={c.slug} id={c.slug} className="svc-section" aria-labelledby={`${c.slug}-title`}>
              <div className="svc-section__head">
                <h2 id={`${c.slug}-title`} className="svc-section__title">
                  {c.name} <span className="count">({items.length})</span>
                </h2>
                <Link to={c.href} className="svc-section__link">
                  Explore {c.name} expertise
                  <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>
              {c.groups ? (
                c.groups.map((g) => (
                  <div key={g.label} className="svc-group">
                    <h3 className="svc-group__title">
                      <Link to={g.href}>{g.label}</Link> <span className="count">({g.items.length})</span>
                    </h3>
                    <ServiceCards items={g.items} />
                  </div>
                ))
              ) : (
                <ServiceCards items={c.items} />
              )}
            </section>
          );
        })}
      </div>

      <ContactCTA title="Not sure which service you need?" text="Describe the problem. We will tell you which of our teams should own it — or if you need us at all." topic="which service fits" />
      <JsonLd
        data={graph(
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Services', path: meta.path }]),
          webPageSchema(meta, 'CollectionPage'),
          itemListSchema(
            'CompuBrain services',
            serviceCategories.flatMap((c) => categoryItems(c).map((i) => ({ name: i.label, path: i.href }))),
          ),
        )}
      />
    </>
  );
}
