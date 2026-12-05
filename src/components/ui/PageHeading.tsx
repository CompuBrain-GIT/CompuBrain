import type { ReactNode } from 'react';

interface Props {
  title: ReactNode;
  count?: number;
  lede?: ReactNode;
  large?: boolean;
  children?: ReactNode;
}

/** Listing-page heading in the Accel "Companies (785)" style; `large` for editorial pages. */
export function PageHeading({ title, count, lede, large, children }: Props) {
  return (
    <div className={`page-heading container${large ? ' page-heading--large' : ''}`}>
      <div className="page-heading__row">
        <h1 className="page-heading__title">
          {title}
          {count !== undefined && <span className="count">({count})</span>}
        </h1>
        {lede && <p className="page-heading__lede">{lede}</p>}
      </div>
      {children}
    </div>
  );
}
