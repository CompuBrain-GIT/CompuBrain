import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { X, ArrowRight } from 'lucide-react';
import { searchSite } from '@/lib/search';

/** Site-wide search dialog (opened from the floating search button, as on Accel). */
export default function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const results = useMemo(() => searchSite(q), [q]);

  useEffect(() => {
    const d = dialogRef.current;
    d?.showModal();
    inputRef.current?.focus();
    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    d?.addEventListener('cancel', onCancel);
    return () => d?.removeEventListener('cancel', onCancel);
  }, [onClose]);

  return (
    <dialog ref={dialogRef} className="search-dialog" aria-label="Site search">
      <div className="search-dialog__inner container">
        <div className="search-dialog__bar">
          <label htmlFor="site-search" className="visually-hidden">
            Search CompuBrain
          </label>
          <input
            ref={inputRef}
            id="site-search"
            type="search"
            placeholder="Search services, products, industries…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
          />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search">
            <X size={22} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <p className="search-dialog__count mono-label" aria-live="polite">
          {q ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Popular: SEO, Shopify, WhatsApp, AWS, real estate'}
        </p>
        <ul className="search-dialog__results">
          {results.map((r) => (
            <li key={r.href + r.title}>
              <Link to={r.href} onClick={onClose}>
                <span className="mono-label">{r.type}</span>
                <span className="search-dialog__title">{r.title}</span>
                <span className="search-dialog__summary">{r.summary}</span>
                <ArrowRight size={18} strokeWidth={1.4} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
