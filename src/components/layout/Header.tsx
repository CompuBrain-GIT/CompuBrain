import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ChevronDown } from 'lucide-react';
import { mainNav } from '@/config/navigation';
import { Logo } from '@/components/ui/Logo';
import { MegaMenu } from './MegaMenu';
import { MobileNavigation } from './MobileNavigation';

export function Header() {
  const [openItem, setOpenItem] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);

  // close everything on navigation
  useEffect(() => {
    setOpenItem(null);
    setDrawer(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenItem(null);
        setDrawer(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpenItem(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, []);

  const close = () => {
    setOpenItem(null);
    setDrawer(false);
  };

  return (
    <header
      ref={headerRef}
      className={`site-header${scrolled ? ' is-scrolled' : ''}${openItem ? ' has-mega' : ''}${drawer ? ' drawer-open' : ''}`}
      onMouseLeave={() => setOpenItem(null)}
    >
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="site-header__bar">
        <Link to="/" className="site-header__logo" aria-label="CompuBrain home" onClick={close}>
          <Logo title="" />
        </Link>
        <MobileNavigation open={drawer} onToggle={() => setDrawer((d) => !d)} controls="primary-nav" />
        <nav id="primary-nav" className="primary-nav" aria-label="Primary">
          <ul className="primary-nav__list">
            {mainNav.map((item) => {
              const panelId = `mega-${item.label.toLowerCase()}`;
              const isOpen = openItem === item.label;
              return (
                <li
                  key={item.label}
                  className={`primary-nav__item${item.columns ? ' has-children' : ''}${isOpen ? ' is-open' : ''}`}
                  onMouseEnter={() => item.columns && window.matchMedia('(min-width: 1100px)').matches && setOpenItem(item.label)}
                >
                  <NavLink
                    to={item.href}
                    className="primary-nav__link"
                    onClick={close}
                    end={item.href === '/'}
                  >
                    {item.label}
                  </NavLink>
                  {item.columns && (
                    <button
                      type="button"
                      className="primary-nav__expand"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      aria-label={`${isOpen ? 'Hide' : 'Show'} ${item.label} menu`}
                      onClick={() => setOpenItem(isOpen ? null : item.label)}
                    >
                      <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  )}
                  <MegaMenu item={item} id={panelId} open={isOpen} onNavigate={close} />
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
