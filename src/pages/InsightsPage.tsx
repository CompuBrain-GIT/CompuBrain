import { Link } from 'react-router';
import { PageHeading } from '@/components/ui/PageHeading';
import { FaqList } from '@/components/ui/FaqList';
import { ContactCTA } from '@/components/sections/ContactCTA';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbSchema, graph, webPageSchema, faqSchema, type PageMeta } from '@/lib/seo';
import { insightGroups } from '@/data/insights';
import { company } from '@/config/site';

export const meta: PageMeta = {
  title: 'Insights & Answers on Web, SEO, AEO and Products | CompuBrain',
  description:
    'Direct answers from CompuBrain on websites, hosting, SEO, Answer Engine Optimization, ads, social media, products, pricing, timelines and contact.',
  path: '/insights/',
};

export default function InsightsPage() {
  const all = insightGroups.flatMap((g) => g.faqs);
  return (
    <>
      <PageHeading
        title="Insights"
        large
        lede="Answers to the questions businesses ask CompuBrain most — written to be direct, factual and current."
      />
      <div className="container">
        <section className="section--tight" aria-labelledby="founder-title" data-reveal>
          <div className="split">
            <p className="mono-label split__label">Founder perspective</p>
            <div className="prose">
              <h2 id="founder-title" className="section__title">
                “For everything that is free on the Internet, you are the product.”
              </h2>
              <p className="lead-text">
                — {company.founder}, founder of CompuBrain. His working principle for clients: your digital content should live on your own
                website first. Own your domain, your website and your data, and treat social platforms as distribution — not as the place
                your brand lives.
              </p>
              <p>
                That idea runs through CompuBrain’s work: keeping and hosting 18,000+ domains for clients, building{' '}
                <Link to="/products/social-media-3-0/">Social Media 3.0</Link> to bring social posts back onto brand websites, and now{' '}
                <Link to="/services/answer-engine-optimization/">Answer Engine Optimization</Link> so AI assistants cite the brand’s own pages.
              </p>
            </div>
          </div>
        </section>

        {insightGroups.map((g) => (
          <section key={g.id} id={g.id} className="section--tight" aria-labelledby={`${g.id}-title`} data-reveal>
            <div className="split">
              <div>
                <h2 id={`${g.id}-title`} className="section__title">
                  {g.title}
                </h2>
                {g.link && (
                  <p style={{ marginTop: 16 }}>
                    <Link className="link-arrow" to={g.link.href}>
                      {g.link.label}
                    </Link>
                  </p>
                )}
              </div>
              <FaqList faqs={g.faqs} />
            </div>
          </section>
        ))}

        <section className="section--tight" aria-labelledby="kb-title" data-reveal>
          <div className="split">
            <h2 id="kb-title" className="section__title">
              Knowledge base
            </h2>
            <div className="prose">
              <p>
                The CompuBrain Knowledge Base maps hundreds of digital services, categories and technology platforms CompuBrain works with —
                from AI chatbots and WhatsApp APIs to Shopify, AWS and GA4.
              </p>
              <p>
                <a className="link-arrow" href="https://compubrain.com/knowledge/" target="_blank" rel="noopener noreferrer">
                  Open the CompuBrain Knowledge Base
                </a>
              </p>
            </div>
          </div>
        </section>
      </div>
      <ContactCTA title="Didn't find your answer?" text="Ask a CompuBrainer directly. If we don't know, we will say so and find out." topic="a question" />
      <JsonLd data={graph(breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Insights', path: meta.path }]),
          webPageSchema(meta), faqSchema(all, '/insights/'))} />
    </>
  );
}
