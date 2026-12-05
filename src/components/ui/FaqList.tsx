import type { Faq } from '@/types/content';

/** Visible FAQ (native <details>) — the same Q&A text feeds FAQPage JSON-LD on the page. */
export function FaqList({ faqs, headingLevel = 3 }: { faqs: Faq[]; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <div className="faq">
      {faqs.map((f, i) => (
        <details key={i} open={i === 0}>
          <summary>
            <H>{f.q}</H>
          </summary>
          <p className="faq__answer">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
