import { Link } from 'react-router';
import { company, departments, telHref, waHref, type Department } from '@/config/site';

interface Props {
  title?: string;
  text?: string;
  /** department whose line should be offered */
  department?: Department['id'];
  topic?: string;
}

/** Closing consultation CTA used on every page — real phone/WhatsApp lines, no dead buttons. */
export function ContactCTA({
  title = "Let's make it great.",
  text = 'Tell us what you are building. A CompuBrainer will call you back with a plan, not a pitch.',
  department = 'website',
  topic,
}: Props) {
  const dept = departments.find((d) => d.id === department) ?? departments[0];
  const msg = `Hi CompuBrain, I'd like to discuss ${topic ?? 'a project'}.`;
  return (
    <section className="section container" aria-labelledby="cta-title" data-reveal>
      <div className="statement">
        <div>
          <h2 id="cta-title" className="statement__title">
            {title}
          </h2>
          <p className="lead-text" style={{ marginTop: 20, color: 'var(--text-muted)', maxWidth: '38rem' }}>
            {text}
          </p>
        </div>
        <div className="btn-row">
          <Link className="btn btn--accent" to={`/contact/?topic=${encodeURIComponent(topic ?? '')}&dept=${dept.id}`}>
            Book a consultation
          </Link>
          <a className="btn btn--ghost" href={waHref(dept.phone, msg)} target="_blank" rel="noopener noreferrer">
            WhatsApp {dept.name}
          </a>
          <a className="btn btn--ghost" href={telHref(dept.phone)}>
            Call {dept.phone}
          </a>
        </div>
      </div>
      <p className="visually-hidden">
        Or email {company.email}.
      </p>
    </section>
  );
}
