import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter, matchRoutes, RouterProvider } from 'react-router';
import '@fontsource/poppins/latin-300.css';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@/styles/index.css';
import { routes } from './routes';

declare global {
  interface Window {
    __cbStarted?: boolean;
  }
}

/** "/services/seo/index.html" and "/services/seo" → "/services/seo/" (the URLs pages are pre-rendered at). */
const cleanPath = (p: string) => {
  const x = p.replace(/\/index\.html$/i, '/');
  return /\/$|\.[a-z0-9]{2,5}$/i.test(x) ? x : `${x}/`;
};

async function start() {
  // Start once. If a host or optimiser injects or re-executes the bundle, a second hydrateRoot on
  // the same container would mount a second React tree over the first and every section would appear twice.
  if (window.__cbStarted) return;
  window.__cbStarted = true;

  // Keep one canonical address per page: /x/index.html would otherwise be the same page under two URLs.
  const path = cleanPath(window.location.pathname);
  if (path !== window.location.pathname) window.history.replaceState(window.history.state, '', path + window.location.search + window.location.hash);

  // Resolve the lazy route modules for the current URL *before* hydrating, so the first client
  // render matches the pre-rendered HTML exactly.
  const lazyMatches = matchRoutes(routes, window.location)?.filter((m) => m.route.lazy);
  if (lazyMatches?.length) {
    await Promise.all(
      lazyMatches.map(async (m) => {
        const mod = await (m.route.lazy as () => Promise<object>)();
        Object.assign(m.route, { ...mod, lazy: undefined });
      }),
    );
  }
  const router = createBrowserRouter(routes);
  const container = document.getElementById('root')!;
  const app = (
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>
  );
  // Hydrate only markup that was rendered for this URL (404.html is rendered for any unknown URL).
  const ssr = container.dataset.ssr;
  if (container.firstElementChild && (ssr === path || ssr === '/404/' || ssr === undefined)) {
    hydrateRoot(container, app);
  } else {
    // Markup for a different page (e.g. a host's catch-all fallback serving the home page): discard it
    // and render fresh, instead of letting React reconcile two different pages into one tree.
    container.replaceChildren();
    createRoot(container).render(app);
  }
}

start();
