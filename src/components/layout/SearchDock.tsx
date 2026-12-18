import { useState, type FormEvent } from 'react';
import { withBase } from '@/lib/base-path';

const LOGO = withBase('/white-logo.svg');

/**
 * Floating "Ask or Search anything" bar. Submitting (Enter or the monogram button) opens the
 * assistant overlay; non-empty text is handed over as the first chat message, empty text just opens it.
 */
export function SearchDock({ onOpen }: { onOpen: (message?: string) => void }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = value.trim();
    onOpen(text || undefined);
    setValue('');
  };

  return (
    <div className="search-dock">
      <form className="search-dock__bar" role="search" onSubmit={handleSubmit}>
        <label htmlFor="search-dock-input" className="visually-hidden">
          Ask CompuBrain AI or search the site
        </label>
        <input
          id="search-dock-input"
          type="text"
          placeholder="Ask or Search anything"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="off"
          enterKeyHint="send"
          maxLength={500}
        />
        <button
          type="submit"
          className="search-dock__btn"
          aria-label={value.trim() ? 'Send to CompuBrain AI assistant' : 'Open CompuBrain AI assistant and site search'}
        >
          <span className="search-dock__mono" aria-hidden="true">
            <img src={LOGO} alt="" width={22} height={19} decoding="async" />
          </span>
        </button>
      </form>
    </div>
  );
}
