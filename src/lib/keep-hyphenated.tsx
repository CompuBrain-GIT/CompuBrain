import { Fragment, type ReactNode } from 'react';

/**
 * Keeps hyphenated words ("e-commerce", "mobile-first") on one line: browsers may break a line
 * after a hard hyphen, which splits "e-" from "commerce". Each such word is wrapped in a
 * nowrap span; the text itself is unchanged, so copy/paste and search are unaffected.
 */
export function keepHyphenated(text: string): ReactNode {
  const parts = text.split(/(\S*\w-\w\S*)/);
  if (parts.length === 1) return text;
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <span key={i} style={{ whiteSpace: 'nowrap' }}>
        {p}
      </span>
    ) : (
      <Fragment key={i}>{p}</Fragment>
    ),
  );
}
