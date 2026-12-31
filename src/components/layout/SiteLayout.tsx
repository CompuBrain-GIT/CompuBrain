// Old built-in search bar + AI chat, replaced by the Monogram widget loaded in index.html:
// import { lazy, Suspense, useEffect, useState } from 'react';
import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { Header } from './Header';
import { Footer } from './Footer';
// import { SearchDock } from './SearchDock';
import { HeadManager } from '@/components/seo/HeadManager';
import { useReveal } from '@/lib/useReveal';
import { useAnalytics } from '@/lib/analytics';

// const SearchOverlay = lazy(() => import('./SearchOverlay'));

export function SiteLayout() {
  // null = closed; otherwise the overlay is open, optionally with a first chat message to send
  // const [overlay, setOverlay] = useState<{ message?: string } | null>(null);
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
      {/* Old search bar + AI chat, replaced by the Monogram widget (index.html):
      <SearchDock onOpen={(message) => setOverlay({ message })} />
      {overlay && (
        <Suspense fallback={null}>
          <SearchOverlay initialMessage={overlay.message} onClose={() => setOverlay(null)} />
        </Suspense>
      )} */}
      <ScrollRestoration />
    </>
  );
}
