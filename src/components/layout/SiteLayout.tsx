import { lazy, Suspense, useEffect, useState } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { Search } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { HeadManager } from '@/components/seo/HeadManager';
import { useReveal } from '@/lib/useReveal';
import { useAnalytics } from '@/lib/analytics';

const SearchOverlay = lazy(() => import('./SearchOverlay'));

export function SiteLayout() {
  const [searchOpen, setSearchOpen] = useState(false);
  useReveal();
  useAnalytics();
  const { hash, pathname } = useLocation();
  // /industries/#legal etc.: client-side navigation doesn't update :target, so open the card by focusing it
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!el?.classList.contains('rcard')) return;
    const t = window.setTimeout(() => {
      el.scrollIntoView({ block: 'center' });
      el.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(t);
  }, [hash, pathname]);
  return (
    <>
      <HeadManager />
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <button
        type="button"
        className="search-fab"
        aria-label="Search services, products and industries"
        onClick={() => setSearchOpen(true)}
      >
        <Search size={26} strokeWidth={1.4} aria-hidden="true" />
      </button>
      {searchOpen && (
        <Suspense fallback={null}>
          <SearchOverlay onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}
      <ScrollRestoration />
    </>
  );
}
