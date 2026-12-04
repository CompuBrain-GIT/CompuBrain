import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

type Theme = 'system' | 'light' | 'dark';
const options: { id: Theme; label: string; Icon: typeof Sun }[] = [
  { id: 'system', label: 'Use system theme', Icon: Monitor },
  { id: 'light', label: 'Light theme', Icon: Sun },
  { id: 'dark', label: 'Dark theme', Icon: Moon },
];

/** Three-way theme switch (as on the Accel footer). Choice is a per-browser convenience only. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cb-theme');
      if (saved === 'light' || saved === 'dark') setTheme(saved);
    } catch {
      /* storage unavailable — stay on system */
    }
  }, []);

  const choose = (t: Theme) => {
    setTheme(t);
    const root = document.documentElement;
    if (t === 'system') delete root.dataset.theme;
    else root.dataset.theme = t;
    try {
      if (t === 'system') localStorage.removeItem('cb-theme');
      else localStorage.setItem('cb-theme', t);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="theme-toggle" role="group" aria-label="Colour theme">
      {options.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          className="theme-toggle__btn"
          aria-pressed={theme === id}
          aria-label={label}
          title={label}
          onClick={() => choose(id)}
        >
          <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
