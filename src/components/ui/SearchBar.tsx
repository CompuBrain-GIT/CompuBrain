import { Search, X } from 'lucide-react';

interface Props {
  value: string;
  onChange: (v: string) => void;
  label: string;
  placeholder?: string;
  id?: string;
}

export function SearchBar({ value, onChange, label, placeholder, id = 'listing-search' }: Props) {
  return (
    <div className="searchbar" role="search">
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      <Search size={18} strokeWidth={1.5} aria-hidden="true" />
      <input
        id={id}
        type="search"
        value={value}
        placeholder={placeholder ?? label}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        enterKeyHint="search"
      />
      {value && (
        <button type="button" className="icon-btn searchbar__clear" onClick={() => onChange('')} aria-label="Clear search">
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
