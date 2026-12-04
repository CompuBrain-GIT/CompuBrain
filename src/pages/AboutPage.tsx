import { Link } from 'react-router';
import { company, metrics, team, values, yearlyThemes, partners, testimonials, clientLogos } from '@/config/site';
import { PageHeading } from '@/components/ui/PageHeading';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { ContactCTA } from '@/components/sections/ContactCTA';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbSchema, graph, webPageSchema, organizationSchema, type PageMeta } from '@/lib/seo';

export const meta: PageMeta = {
  title: 'About CompuBrain: Ahmedabad Tech Consultancy Since 2006',
  description:
    'CompuBrain Private Limited, founded in 2006 by Bijoy Patel in Ahmedabad: 116 CompuBrainers, 5,300+ clients, 45+ industries, values and how we work.',
  path: '/about/',
};

const approach = [
  { title: 'Understand the business', text: 'Ideators — our strategists — start with your goals, customers and numbers before any design or code.' },
  { title: 'Assess what exists', text: 'Domains, hosting, website, analytics, ad accounts and social profiles are audited so nothing is rebuilt that should be kept.' },
  { title: 'Plan in data', text: 'Every proposal ties work to measurable outcomes and the dashboards that will track them.' },
  { title: 'Build in-house', text: 'Engineers, designers, writers and photographers sit in the same Ahmedabad teams — no hand-offs to unknown vendors.' },
  { title: 'Run and improve', text: 'Hosting, maintenance, campaigns and support continue after launch, each with its own department line.' },
];

const engagement = [
  'All hands on deck — a full 360-degree digital team',
  'Hosting agency — domains, servers and email only',
  'Web design and development projects',
  'Social media marketing retainers',
  'E-marketing and performance campaigns',
  'App and custom software development',
];

export default function AboutPage() {
  return (
    <>
      <PageHeading title="About CompuBrain" large lede={company.motto} />
      <div className="container">
        <section id="profile" className="section--tight" aria-labelledby="profile-title">
          <div className="split">
            <p className="mono-label split__label">Company profile</p>
            <div className="prose">
              <h2 id="profile-title" className="section__title">
                A technology consultancy and digital agency, built in Ahmedabad since {company.foundingYear}.
              </h2>
              <p className="lead-text">
                {company.legalName} was founded in {company.foundingYear} by {company.founder}. Today {metrics.team.value} CompuBrainers
                work from two Ahmedabad offices for {metrics.clients.value} qualified clients across {metrics.industries.value} industries.
              </p>
              <p>
                Our mission is {company.mission.charAt(0).toLowerCase() + company.mission.slice(1)} We do that across four kinds of work:
                technology consultancy; domain keeping and hosting; website design and development; and branding and digital marketing —
                plus in-house products and dedicated resource hiring.
              </p>
              <p>
                We call ourselves <em>website architects</em>, not website developers: we design around structure, traffic and analytics,
                not just code. And we own the infrastructure layer — {metrics.domains.value} domains kept and hosted — so clients have one
                accountable partner from domain to campaign.
              </p>
            </div>
          </div>
        </section>

        <section className="section--tight" aria-labelledby="numbers-title" data-reveal>
          <h2 id="numbers-title" className="visually-hidden">
            CompuBrain in numbers
          </h2>
          <dl className="metrics">
            {[metrics.clients, metrics.projects, metrics.industries, metrics.years, metrics.websites, metrics.domains, metrics.socialAccounts, metrics.retention].map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="team" className="section" aria-labelledby="team-title" data-reveal>
          <div className="split">
            <p className="mono-label split__label">Team</p>
            <div>
              <h2 id="team-title" className="section__title">
                {metrics.team.value} CompuBrainers
              </h2>
              <p className="lead-text" style={{ marginTop: 16, maxWidth: '40rem' }}>
                Led by founder {company.founder}. Our strategists are called Ideators; our coders live by “Develop. Code. Develop.”
              </p>
              <ul className="kv-list" style={{ marginTop: 28 }}>
                {team.map((t) => (
                  <li key={t.label}>
                    <span>{t.label}</span>
                    <strong>{t.value}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="approach" className="section--tight" aria-labelledby="approach-title" data-reveal>
          <div className="split">
            <p className="mono-label split__label">How we work</p>
            <div>
              <h2 id="approach-title" className="section__title">
                Difficult will be delivered on time. Impossible may take time, but will be done.
              </h2>
              <ol className="steps" style={{ marginTop: 28 }}>
                {approach.map((s) => (
                  <li key={s.title}>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </li>
                ))}
              </ol>
              <h3 style={{ fontSize: 'var(--fs-h3)', marginTop: 40 }}>Ways to work with us</h3>
              <ul className="tag-list" style={{ marginTop: 16 }}>
                {engagement.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="values" className="section" aria-labelledby="values-title" data-reveal>
          <div className="split">
            <p className="mono-label split__label">Values</p>
            <div>
              <h2 id="values-title" className="section__title">
                Six values, drafted by our founder
              </h2>
              <ul className="feature-grid" style={{ marginTop: 28 }}>
                {values.map((v) => (
                  <li key={v.title}>
                    <h3>{v.title}</h3>
                    <p>{v.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section--tight" aria-labelledby="awards-title" data-reveal>
          <div className="split">
            <div>
              <p className="mono-label split__label">Our position</p>
              <h2 id="awards-title" className="section__title" style={{ marginTop: 12 }}>
                We do not buy awards.
              </h2>
              <p style={{ color: 'var(--text-muted)', marginTop: 16 }}>
                We decline paid nominations and “negotiable” award packages. Client work is the only credential we put forward.
              </p>
            </div>
            <figure style={{ margin: 0 }}>
              <ResponsiveImage
                image="no-awards"
                alt="CompuBrain statement: a year has passed and, like the last 17 years, we continue our dogma of not buying awards"
                sizes="(min-width: 1024px) 60vw, 100vw"
              />
            </figure>
          </div>
        </section>

        <section className="section--tight" aria-labelledby="themes-title" data-reveal>
          <div className="split">
            <p className="mono-label split__label">Company history</p>
            <div>
              <h2 id="themes-title" className="section__title">
                A two-word theme, every year since 2014
              </h2>
              <ol className="timeline" style={{ marginTop: 28 }}>
                {yearlyThemes.map(([y, t]) => (
                  <li key={y}>
                    <span className="mono-label">{y}</span>
                    {t}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="clients" className="section" aria-labelledby="clients-title" data-reveal>
          <div className="split">
            <p className="mono-label split__label">Client experiences</p>
            <div>
              <h2 id="clients-title" className="section__title">
                Patrons and long-running clients
              </h2>
              <ul className="tag-list" style={{ marginTop: 24 }}>
                {clientLogos.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <div className="quotes" style={{ marginTop: 32 }}>
                {testimonials.map((t) => (
                  <figure className="quote" key={t.name}>
                    <blockquote>
                      <p>{t.quote}</p>
                    </blockquote>
                    <figcaption>
                      <ResponsiveImage image={t.image} alt={`${t.name}, ${t.role}, ${t.organization}`} sizes="56px" />
                      <div>
                        {t.name}
                        <span>
                          {t.role}, {t.organization}
                        </span>
                      </div>
                    </figcaption>
                  </figure>
                ))}
              </div>
              <p style={{ marginTop: 24 }}>
                <Link to="/industries/" className="link-arrow">
                  Explore the industries we serve
                </Link>
              </p>
            </div>
          </div>
        </section>

        <section className="section--tight" aria-labelledby="partners-title" data-reveal>
          <div className="split">
            <p className="mono-label split__label">Official partners</p>
            <div>
              <h2 id="partners-title" className="section__title">
                Listed partners
              </h2>
              <ul className="client-grid" style={{ marginTop: 24 }}>
                {partners.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
      <ContactCTA title="Work with CompuBrain." topic="working together" department="sales" />
      <JsonLd data={graph(breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'About', path: meta.path }]),
          webPageSchema(meta, 'AboutPage'), organizationSchema())} />
    </>
  );
}
