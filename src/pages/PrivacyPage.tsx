import { company, offices } from '@/config/site';
import { PageHeading } from '@/components/ui/PageHeading';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbSchema, graph, webPageSchema, type PageMeta } from '@/lib/seo';

export const meta: PageMeta = {
  title: 'Privacy Policy | CompuBrain Private Limited',
  description:
    'How CompuBrain Private Limited handles information on compubrain.com: what we collect, why, how long we keep it, your rights and how to contact us.',
  path: '/privacy-policy/',
};

export const LEGAL_UPDATED = '20 November 2026';

export default function PrivacyPage() {
  const o = offices[0];
  return (
    <>
      <PageHeading title="Privacy Policy" large lede={`Last updated ${LEGAL_UPDATED}`} />
      <div className="container section--tight">
        <div className="prose legal">
          <p className="lead-text">
            This policy explains how {company.legalName} (“CompuBrain”, “we”) handles information when you use compubrain.com. It covers
            this website only; client projects and products are governed by their own agreements.
          </p>
          <h2>What we collect</h2>
          <p>
            This website does not use advertising or analytics cookies and does not ask you to create an account. We receive personal
            information only when you choose to contact us — by phone, WhatsApp, email or the enquiry form. The form does not store your
            details on our website: it opens WhatsApp or your email app with your message, and we receive what you send there (typically
            your name, company, phone number and message).
          </p>
          <p>
            Our hosting provider may record standard server logs (IP address, browser type, pages requested and time) for security and
            reliability.
          </p>
          <h2>Why we use it</h2>
          <ul>
            <li>To reply to your enquiry and provide quotes, demos or services you request.</li>
            <li>To keep the website secure and working.</li>
            <li>To meet legal, tax and accounting obligations.</li>
          </ul>
          <p>We do not sell personal information. We do not share it with third parties except service providers who help us operate (such as email, messaging and hosting providers), or where the law requires it.</p>
          <h2>Third-party services</h2>
          <p>
            Links to WhatsApp, Google Maps, social networks and other websites take you to services with their own privacy policies.
            Messages you send through WhatsApp are also subject to WhatsApp’s terms.
          </p>
          <h2>How long we keep it</h2>
          <p>We keep enquiry information for as long as needed to respond and maintain the business relationship, and longer only where the law requires.</p>
          <h2>Your rights</h2>
          <p>
            Subject to applicable Indian law, including the Digital Personal Data Protection Act, 2023, you may ask to access, correct or
            erase personal data we hold about you, or withdraw consent. Write to us using the details below.
          </p>
          <h2>Security</h2>
          <p>This website is served over HTTPS with modern security headers. No method of transmission is perfectly secure, but we take reasonable measures to protect information.</p>
          <h2>Contact</h2>
          <address>
            {company.legalName}
            <br />
            {o.building}, {o.street}, {o.locality}, {o.city}, {o.region} {o.postalCode}, India
            <br />
            Email: <a href={`mailto:${company.email}`}>{company.email}</a> · Phone: <a href={company.phoneHref}>{company.phone}</a>
          </address>
          <h2>Changes</h2>
          <p>We may update this policy. The date at the top shows the latest version.</p>
        </div>
      </div>
      <JsonLd data={graph(breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Privacy Policy', path: meta.path }]),
          webPageSchema(meta))} />
    </>
  );
}
