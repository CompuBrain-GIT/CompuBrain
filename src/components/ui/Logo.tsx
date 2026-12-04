import { brandPaths } from '@/data/images.generated';

interface LogoProps {
  className?: string;
  /** accessible name; pass '' when the logo sits inside a link that is already labelled */
  title?: string;
}

/** Official CompuBrain wordmark, traced from the brand master artwork. Inherits text colour. */
export function Logo({ className, title = 'CompuBrain' }: LogoProps) {
  return (
    <svg
      className={className}
      viewBox={brandPaths.logoViewBox}
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <path fillRule="evenodd" fill="currentColor" d={brandPaths.logoWordPath} />
      <path fillRule="evenodd" fill="var(--brand-orange)" d={brandPaths.logoBarPath} />
    </svg>
  );
}

export function Monogram({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={brandPaths.monoViewBox} aria-hidden="true" focusable="false">
      <path fillRule="evenodd" fill="currentColor" d={brandPaths.monoPath} />
    </svg>
  );
}
