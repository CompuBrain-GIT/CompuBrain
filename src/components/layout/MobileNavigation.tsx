import { useEffect } from 'react';

interface Props {
  open: boolean;
  onToggle: () => void;
  controls: string;
}

/** Hamburger toggle for the responsive navigation drawer; also locks page scroll while open. */
export function MobileNavigation({ open, onToggle, controls }: Props) {
  useEffect(() => {
    document.documentElement.classList.toggle('nav-locked', open);
    return () => document.documentElement.classList.remove('nav-locked');
  }, [open]);

  return (
    <button
      type="button"
      className={`nav-toggle${open ? ' is-open' : ''}`}
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
    >
      <span className="nav-toggle__label">{open ? 'Close' : 'Menu'}</span>
      <span className="nav-toggle__bars" aria-hidden="true">
        <span />
        <span />
      </span>
    </button>
  );
}
