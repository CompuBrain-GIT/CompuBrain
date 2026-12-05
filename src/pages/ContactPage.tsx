import { company, departments, offices, socials, telHref, waHref, mapsUrl } from '@/config/site';
import { EnquiryForm } from '@/components/sections/EnquiryForm';
import { PageHeading } from '@/components/ui/PageHeading';
import { SocialIcon } from '@/components/ui/SocialIcons';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbSchema, graph, webPageSchema, organizationSchema, type PageMeta } from '@/lib/seo';

export const meta: PageMeta = {
  title: 'Contact CompuBrain: Ahmedabad Office, Phone & WhatsApp',
  description:
    'Call +91 95121 50000 or WhatsApp CompuBrain. Lines for websites, SEO, ads, e-commerce, products, HR and photography; offices in Bodakdev and Maninagar.',
  path: '/contact/',
};

export default function ContactPage() {
  return (
    <>
      <PageHeading title="Contact" large lede="Every department has its own line ending in 50000. Call or WhatsApp on the same number." />
      <div className="container">
        <section className="section--tight" aria-labelledby="enquiry-title">
          <div className="split">
            <div>
              <h2 id="enquiry-title" className="section__title">
                Send an enquiry
              </h2>
              <ul className="kv-list" style={{ marginTop: 24 }}>
                <li>
                  <span>
                    Main line<span className="muted">Websites and general enquiries</span>
                  </span>
                  <a href={company.phoneHref}>{company.phone}</a>
                </li>
                <li>
                  <span>
                    WhatsApp<span className="muted">Chat with us</span>
                  </span>
                  <a href={company.whatsappHref} target="_blank" rel="noopener noreferrer">
                    {company.whatsapp}
                  </a>
                </li>
                <li>
                  <span>
                    Email<span className="muted">We reply on working days</span>
                  </span>
                  <a href={`mailto:${company.email}`}>{company.email}</a>
                </li>
              </ul>
            </div>
            <EnquiryForm />
          </div>
        </section>

        <section className="section" aria-labelledby="departments-title" data-reveal>
          <div className="split">
            <div>
              <p className="mono-label split__label">Contact book</p>
              <h2 id="departments-title" className="section__title" style={{ marginTop: 12 }}>
                Department lines
              </h2>
            </div>
            <ul className="kv-list">
              {departments.map((d) => (
                <li key={d.id}>
                  <span>
                    {d.name}
                    <span className="muted">{d.topics}</span>
                  </span>
                  <span className="actions">
                    <a className="btn btn--ghost btn--plain" href={telHref(d.phone)} aria-label={`Call ${d.name} on ${d.phone}`}>
                      {d.phone}
                    </a>
                    <a
                      className="btn btn--ghost"
                      href={waHref(d.phone, 'Hi, I contacted you through your website.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp ${d.name}`}
                    >
                      WhatsApp
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section--tight" aria-labelledby="offices-title" data-reveal>
          <div className="split">
            <div>
              <p className="mono-label split__label">Locations</p>
              <h2 id="offices-title" className="section__title" style={{ marginTop: 12 }}>
                Two offices in Ahmedabad
              </h2>
            </div>
            <div className="grid grid--2">
              {offices.map((o) => (
                <div key={o.id} className="aside-card">
                  <h3 style={{ fontSize: 'var(--fs-h3)' }}>{o.name}</h3>
                  <address>
                    {o.building}
                    <br />
                    {o.street}, {o.locality}
                    <br />
                    {o.city}, {o.region} {o.postalCode}, India
                    <br />
                    Plus Code {o.plusCode}
                  </address>
                  <a className="link-arrow" href={mapsUrl(o)} target="_blank" rel="noopener noreferrer">
                    Directions to the {o.name.toLowerCase()}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section--tight" aria-labelledby="online-title" data-reveal>
          <div className="split">
            <div>
              <p className="mono-label split__label">Online</p>
              <h2 id="online-title" className="section__title" style={{ marginTop: 12 }}>
                Meet online or follow us
              </h2>
            </div>
            <div>
              <p>
                Online meeting rooms on Google Meet and Microsoft Teams:{' '}
                <a href="https://compubrain.com/meet/" target="_blank" rel="noopener noreferrer">
                  CompuBrain meeting rooms
                </a>
                . Office hours are not published — call or WhatsApp to confirm a time.
              </p>
              <ul className="tag-list" style={{ marginTop: 20 }}>
                {socials.map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                      <SocialIcon id={s.id} /> {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
      <JsonLd data={graph(breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Contact', path: meta.path }]),
          webPageSchema(meta, 'ContactPage'), organizationSchema())} />
    </>
  );
}
