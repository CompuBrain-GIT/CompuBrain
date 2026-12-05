import { company } from '@/config/site';
import { PageHeading } from '@/components/ui/PageHeading';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbSchema, graph, webPageSchema, type PageMeta } from '@/lib/seo';
import { LEGAL_UPDATED } from './PrivacyPage';

export const meta: PageMeta = {
  title: 'Terms & Conditions | CompuBrain Private Limited',
  description:
    'Terms for using compubrain.com, the website of CompuBrain Private Limited, Ahmedabad: content, intellectual property, links, liability and governing law.',
  path: '/terms-and-conditions/',
};

export default function TermsPage() {
  return (
    <>
      <PageHeading title="Terms & Conditions" large lede={`Last updated ${LEGAL_UPDATED}`} />
      <div className="container section--tight">
        <div className="prose legal">
          <p className="lead-text">
            These terms apply to your use of compubrain.com, operated by {company.legalName}, Ahmedabad, Gujarat, India. By using the
            website you agree to them. Services and products are supplied under separate written proposals or agreements.
          </p>
          <h2>Website content</h2>
          <p>
            Content on this website is general information about CompuBrain and its services. It is not a binding offer. Scope, timelines
            and prices are confirmed only in a written proposal.
          </p>
          <h2>Intellectual property</h2>
          <p>
            The CompuBrain name, logo, monogram, product names and website content belong to {company.legalName} unless stated otherwise.
            Client names and work samples are shown with reference to projects CompuBrain delivered and remain the property of their owners.
            Request the official logo kit through the brand manual rather than copying assets from this site.
          </p>
          <h2>Acceptable use</h2>
          <p>Do not misuse the website, attempt unauthorised access, or use it to send unlawful or harmful material.</p>
          <h2>Third-party links</h2>
          <p>We link to external services such as WhatsApp, Google Maps and social networks. We are not responsible for their content or practices.</p>
          <h2>Liability</h2>
          <p>
            The website is provided “as is”. To the extent permitted by law, CompuBrain is not liable for losses arising from use of the
            website or reliance on its general information.
          </p>
          <h2>Governing law</h2>
          <p>These terms are governed by the laws of India. Courts in Ahmedabad, Gujarat have jurisdiction.</p>
          <h2>Contact</h2>
          <p>
            Questions about these terms: <a href={`mailto:${company.email}`}>{company.email}</a> or <a href={company.phoneHref}>{company.phone}</a>.
          </p>
        </div>
      </div>
      <JsonLd data={graph(breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Terms & Conditions', path: meta.path }]),
          webPageSchema(meta))} />
    </>
  );
}
