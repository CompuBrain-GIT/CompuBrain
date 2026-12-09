import { industries, industryHref, industriesPath } from '@/data/industries/catalog';
import { RevealCard } from '@/components/cards/RevealCard';
import { PageHeading } from '@/components/ui/PageHeading';
import { ContactCTA } from '@/components/sections/ContactCTA';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbSchema, graph, webPageSchema, itemListSchema, type PageMeta } from '@/lib/seo';

export const meta: PageMeta = {
  title: `Industries We Serve: ${industries.length} Sectors | CompuBrain`,
  description: `Websites, marketing, branding, CRM and automation for ${industries.length} industries — from media and agriculture to real estate, retail, healthcare and travel.`,
  path: industriesPath,
};

export default function IndustriesPage() {
  return (
    <>
      <PageHeading
        title="Industries"
        large
        count={industries.length}
        lede="The sectors CompuBrain works in, and the technology, digital, marketing and business solutions we bring to each."
      />
      <div className="container">
        <ul className="card-grid listing-grid" aria-label="Industries">
          {industries.map((i) => (
            <li key={i.slug}>
              <RevealCard
                id={i.slug}
                href={industryHref(i.slug)}
                name={i.name}
                summary={i.summary}
                facts={[{ label: 'Key services', values: i.focus }]}
                cta="Explore industry"
                headingLevel={2}
              />
            </li>
          ))}
        </ul>
      </div>
      <ContactCTA title="Your industry, our playbook." text="Tell us your sector and goals. We will share relevant work and the team that has done it before." topic="our industry" department="sales" />
      <JsonLd
        data={graph(
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Industries', path: meta.path }]),
          webPageSchema(meta, 'CollectionPage'),
          itemListSchema('Industries served by CompuBrain', industries.map((i) => ({ name: i.name, path: industryHref(i.slug) }))),
        )}
      />
    </>
  );
}
