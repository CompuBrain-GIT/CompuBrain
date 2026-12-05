import { departments, telHref, waHref, metrics, team } from '@/config/site';
import { ApplicationForm } from '@/components/sections/ApplicationForm';
import { PageHeading } from '@/components/ui/PageHeading';
import { ContactCTA } from '@/components/sections/ContactCTA';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbSchema, graph, webPageSchema, type PageMeta } from '@/lib/seo';

export const meta: PageMeta = {
  title: 'Careers at CompuBrain: Jobs in Ahmedabad for Tech & Creative',
  description:
    'Join 116 CompuBrainers in Ahmedabad. Apply online for developer, design, content, SEO, social media and video roles — freshers and experienced professionals.',
  path: '/careers/',
};

const categories = [
  { title: 'Engineering', text: 'Developers and programmers for websites, e-commerce, APIs and CompuBrain’s own products.' },
  { title: 'Design', text: 'Graphic and UI designers for brands, websites, campaigns and packaging.' },
  { title: 'Content & copy', text: 'Copy and content writers for websites, SEO, social media and brand books.' },
  { title: 'Search & performance', text: 'SEO specialists and ad managers for Google, Meta and AI search.' },
  { title: 'Social media', text: 'Social media and influencer specialists who run 300+ client accounts.' },
  { title: 'Business analysis', text: 'Business analysts and Ideators who scope and plan client work.' },
  { title: 'Photo & video', text: 'Photographers and videographers for product, infrastructure, drone and film shoots.' },
  { title: 'IT & hosting', text: 'IT specialists for servers, domains, email and client infrastructure.' },
];

const perks = [
  { title: 'Competitive, deserving pay', text: 'Salary packages that reflect your skill and the work you deliver.' },
  { title: 'Health benefits', text: 'Health cover that looks after you, not just your output.' },
  { title: 'Like-minded co-workers', text: 'A team of curious people who become good friends — a sense of humour helps.' },
  { title: 'Mentoring and training', text: 'Stewardship is one of our values: we mentor, train and grow every CompuBrainer.' },
];

const hr = departments.find((d) => d.id === 'hr')!;

export default function CareersPage() {
  return (
    <>
      <PageHeading title="Careers" large lede="Become a CompuBrainer. Help make the internet a better place — from Ahmedabad." />
      <div className="container">
        <section className="section--tight" aria-labelledby="why-title">
          <div className="split">
            <p className="mono-label split__label">Join CompuBrain</p>
            <div className="prose">
              <h2 id="why-title" className="section__title">
                Where innovation is the goal, hard work is expected and creativity is rewarded.
              </h2>
              <p className="lead-text">
                Our approach to recruitment is different from the average firm’s. We look for brilliant people with enthusiasm and true spirit —
                and in return we offer real career progression on live client projects, hosting for {metrics.domains.value} domains and our own
                in-house products.
              </p>
              <p>
                Whether you are a seasoned professional, a recent graduate or a student, we know how much it matters to join an organisation
                that gives you certainty about your growth. Applications are open year-round.
              </p>
            </div>
          </div>
        </section>

        <section className="section--tight" aria-labelledby="perks-title" data-reveal>
          <div className="split">
            <p className="mono-label split__label">Life at CompuBrain</p>
            <div>
              <h2 id="perks-title" className="section__title">
                What CompuBrainers get
              </h2>
              <ul className="feature-grid" style={{ marginTop: 28 }}>
                {perks.map((p) => (
                  <li key={p.title}>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </li>
                ))}
              </ul>
              <ul className="stat-row" aria-label="The team today">
                <li>
                  <strong>{metrics.team.value}</strong>
                  <span>{metrics.team.label}</span>
                </li>
                {team.slice(0, 3).map((t) => (
                  <li key={t.label}>
                    <strong>{t.value}</strong>
                    <span>{t.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="roles-title" data-reveal>
          <div className="split">
            <p className="mono-label split__label">Job categories</p>
            <div>
              <h2 id="roles-title" className="section__title">
                Where you could fit
              </h2>
              <ul className="feature-grid" style={{ marginTop: 28 }}>
                {categories.map((c) => (
                  <li key={c.title}>
                    <h3>{c.title}</h3>
                    <p>{c.text}</p>
                  </li>
                ))}
              </ul>
              <p className="notice" style={{ marginTop: 20 }}>
                CompuBrain does not publish individual job openings. Send an open application and HR will match you to current needs.
              </p>
            </div>
          </div>
        </section>

        <section className="section--tight" aria-labelledby="process-title" data-reveal>
          <div className="split">
            <p className="mono-label split__label">How it works</p>
            <div>
              <h2 id="process-title" className="section__title">
                Apply in three steps
              </h2>
              <ol className="steps" style={{ marginTop: 28 }}>
                <li>
                  <h3>Fill in the application</h3>
                  <p>Tell us about yourself and the department you are interested in, add your experience and qualification, upload your CV and verify your phone number on WhatsApp.</p>
                </li>
                <li>
                  <h3>HR reviews your profile</h3>
                  <p>The Human Relationship team matches your skills to open needs across departments.</p>
                </li>
                <li>
                  <h3>Meet the team</h3>
                  <p>Shortlisted candidates meet the team in Ahmedabad or online.</p>
                </li>
              </ol>
            </div>
          </div>
        </section>

        <section id="apply" className="section" aria-labelledby="apply-title" data-reveal>
          <div className="split">
            <div>
              <p className="mono-label split__label">Application form</p>
              <h2 id="apply-title" className="section__title" style={{ marginTop: 12 }}>
                Apply to CompuBrain
              </h2>
              <div className="aside-card" style={{ marginTop: 24 }}>
                <p className="mono-label">Talk to HR</p>
                <p>
                  {hr.name}
                  <br />
                  <a href={telHref(hr.phone)}>{hr.phone}</a>
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-small)' }}>Call or WhatsApp on the same number.</p>
                <p>
                  <a className="link-arrow" href={waHref(hr.phone, 'Hi CompuBrain HR, I would like to apply for a role.')} target="_blank" rel="noopener noreferrer">
                    WhatsApp HR
                  </a>
                </p>
              </div>
            </div>
            <ApplicationForm />
          </div>
        </section>
      </div>
      <ContactCTA title="Hiring for your team instead?" text="Our resource hiring service gives you dedicated CompuBrain developers, designers and specialists." topic="resource hiring" department="sales" />
      <JsonLd data={graph(breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Careers', path: meta.path }]), webPageSchema(meta))} />
    </>
  );
}
