import { heroBrands, HERO_SLIDE_COUNT } from '@/data/hero-brands';
import { StoryCard } from '@/components/sections/StoryCard';
import { JsonLd } from '@/components/seo/JsonLd';
import { graph, organizationSchema, websiteSchema, webPageSchema, type PageMeta } from '@/lib/seo';

export const meta: PageMeta = {
  title: 'CompuBrain: Digital Agency & Tech Consultancy in Ahmedabad',
  description:
    'CompuBrain is an Ahmedabad technology consultancy and digital agency since 2006: websites, hosting, SEO, ads, branding and products for 5,300+ clients.',
  path: '/',
};


export default function HomePage() {
  return (
    <>
      {/* Hero — the whole homepage, as on accel.com: headline + featured-work carousel, then the footer */}
      <section className="hero container" aria-labelledby="hero-title">
        <div className="hero__grid">
          <h1 id="hero-title" className="hero__title">
            <span className="hero__line">We're here to</span>{' '}
            <span className="hero__line">
              make the <span className="hero__mark"> internet</span>
            </span>{' '}
            <span className="hero__line">
              a <span className="hero__mark">better</span> place
            </span>
          </h1>
          <StoryCard brands={heroBrands} count={HERO_SLIDE_COUNT} />
        </div>
      </section>

      <JsonLd data={graph(organizationSchema(), websiteSchema(), webPageSchema(meta))} />
    </>
  );
}
