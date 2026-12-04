import type { LandingContent } from '@/types/content';
import { FaqList } from '@/components/ui/FaqList';

/**
 * Long-form, answer-first body shared by services, product and industry pages:
 * AEO overview → intro → capabilities → use cases → question-led sections → process →
 * table → FAQs. (No client names or client work on these pages — client experiences live on /about/#clients.) Headings are H2/H3 only (the page H1 lives in the profile card).
 */
export function LandingBody({ c, name }: { c: LandingContent; name: string }) {
  return (
    <>
      <div className="answer-box" data-reveal>
        <h2>{c.overview.question}</h2>
        <p>{c.overview.answer}</p>
      </div>

      <div className="prose" data-reveal>
        {c.intro.map((p, i) => (
          <p key={i} className="lead-text">
            {p}
          </p>
        ))}
      </div>

      <section id="capabilities" aria-labelledby="capabilities-title" data-reveal>
        <h2 id="capabilities-title" className="block-title">
          {c.featuresHeading}
        </h2>
        <ul className="feature-grid">
          {c.features.map((f, i) => (
            <li key={i}>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {c.useCases && (
        <section aria-labelledby="usecases-title" data-reveal>
          <h2 id="usecases-title" className="block-title">
            {c.useCases.heading}
          </h2>
          <ul className="feature-grid">
            {c.useCases.items.map((f, i) => (
              <li key={i}>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {c.sections && c.sections.length > 0 && (
        <div>
          {c.sections.map((s, i) => (
            <section className="qa prose" key={i} data-reveal>
              <h2>{s.heading}</h2>
              <p className="qa__answer">{s.answer}</p>
              {s.paragraphs?.map((p, j) => <p key={j}>{p}</p>)}
              {s.bullets && (
                <ul>
                  {s.bullets.map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}

      {c.process && (
        <section aria-labelledby="process-title" data-reveal>
          <h2 id="process-title" className="block-title">
            {c.process.heading}
          </h2>
          <ol className="steps">
            {c.process.steps.map((s, i) => (
              <li key={i}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {c.table && (
        <section aria-labelledby="table-title" data-reveal>
          <h2 id="table-title" className="block-title">
            {c.table.caption}
          </h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {c.table.columns.map((col) => (
                    <th scope="col" key={col}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.table.rows.map((r, i) => (
                  <tr key={i}>
                    <th scope="row">{r[0]}</th>
                    {r.slice(1).map((cell, i) => (
                      <td key={i}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section aria-labelledby="faq-title" data-reveal>
        <h2 id="faq-title" className="block-title">
          Frequently asked questions about {name}
        </h2>
        <FaqList faqs={c.faqs} />
      </section>
    </>
  );
}
