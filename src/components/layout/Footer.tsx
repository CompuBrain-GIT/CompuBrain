import { Link, useLocation } from 'react-router';
import { company, offices, socials, departments, telHref, mapsUrl } from '@/config/site';
import { coreServices, serviceHref } from '@/data/services/catalog';
import { saasProducts, saasHref, productsPath } from '@/data/saas/catalog';
import { industries, industryHref, industriesPath } from '@/data/industries/catalog';
import { legalNav } from '@/config/navigation';
import { Logo } from '@/components/ui/Logo';
import { SocialIcon } from '@/components/ui/SocialIcons';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export function Footer() {
  const year = new Date().getFullYear();
  // The homepage follows accel.com: hero, then only the compact "Get in Touch" bar.
  const compact = useLocation().pathname === '/';
  return (
    <footer className={`site-footer${compact ? ' site-footer--compact' : ''}`}>
      {!compact && (
        <div className="site-footer__directory container">
          <section className="site-footer__about" aria-labelledby="footer-about">
            <Logo className="site-footer__logo" title="" />
            <h2 id="footer-about" className="visually-hidden">
              About CompuBrain
            </h2>
            <p>{company.description}</p>
            <p className="site-footer__motto">{company.motto}</p>
          </section>
          <nav className="site-footer__nav" aria-label="Footer">
            <div>
              <p className="mono-label">Services</p>
              <ul>
                {coreServices.map((s) => (
                  <li key={s.slug}>
                    <Link to={serviceHref(s)}>{s.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mono-label">
                <Link to={productsPath}>Products</Link>
              </p>
              <ul>
                {saasProducts.map((p) => (
                  <li key={p.slug}>
                    <Link to={saasHref(p.slug)}>{p.name}</Link>
                  </li>
                ))}
              </ul>
              <p className="mono-label">Company</p>
              <ul>
                <li>
                  <Link to="/about/">About CompuBrain</Link>
                </li>
                <li>
                  <Link to="/insights/">Insights &amp; FAQs</Link>
                </li>
                <li>
                  <Link to="/careers/">Careers</Link>
                </li>
                <li>
                  <Link to="/contact/">Contact book</Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="mono-label">Offices</p>
              {offices.map((o) => (
                <address key={o.id}>
                  <strong>{o.name}</strong>
                  <br />
                  {o.building}, {o.street}, {o.locality}, {o.city}, {o.region} {o.postalCode}
                  <br />
                  <a href={mapsUrl(o)} target="_blank" rel="noopener noreferrer">
                    View {o.name.toLowerCase()} on Google Maps
                  </a>
                </address>
              ))}
              <p className="mono-label">Reach us</p>
              <ul>
                <li>
                  <a href={telHref(departments[0].phone)}>Call {company.phone}</a>
                </li>
                <li>
                  <a href={company.whatsappHref} target="_blank" rel="noopener noreferrer">
                    WhatsApp {company.whatsapp}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${company.email}`}>{company.email}</a>
                </li>
              </ul>
            </div>
            {/* Industries: a full-width multi-column list, so 26 links don't make one very long column */}
            <div className="site-footer__industries">
              <p className="mono-label">
                <Link to={industriesPath}>Industries</Link>
              </p>
              <ul>
                {industries.map((i) => (
                  <li key={i.slug}>
                    <Link to={industryHref(i.slug)}>{i.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
      )}

      <div className="site-footer__bar container">
        <div className="site-footer__cta">
          <h2 className="site-footer__title">Get in Touch</h2>
          <Link to="/contact/" className="btn btn--accent">
            Contact us
          </Link>
        </div>
        <div className="site-footer__meta">
          <div className="site-footer__row">
            <ThemeToggle />
            <Link to="/careers/">Careers</Link>
            <a href="https://compubrain.com/meet/" target="_blank" rel="noopener noreferrer">
              Meet online
            </a>
            <ul className="site-footer__social">
              {socials.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`CompuBrain on ${s.label}`}>
                    <SocialIcon id={s.id} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="site-footer__row site-footer__row--legal">
            <p>
              © {year} {company.legalName}.
            </p>
            {legalNav.map((l) => (
              <Link key={l.href} to={l.href}>
                {l.label}
              </Link>
            ))}
            {/* static crawl files: plain links (not router links) so they open the files themselves */}
            <a href="/sitemap.xml">XML Sitemap</a>
            <a href="/robots.txt">Robots.txt</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
