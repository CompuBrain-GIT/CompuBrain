import { useEffect } from 'react';
import { useMatches } from 'react-router';
import { absoluteUrl, ROBOTS_INDEX, ROBOTS_NOINDEX, type PageMeta } from '@/lib/seo';
import { company } from '@/config/site';

export interface RouteHandle {
  meta?: PageMeta;
}

/** Finds the deepest route that declares page metadata. */
export function useRouteMeta(): PageMeta | undefined {
  const matches = useMatches();
  for (let i = matches.length - 1; i >= 0; i--) {
    const h = matches[i].handle as RouteHandle | undefined;
    if (h?.meta) return h.meta;
  }
  return undefined;
}

const setMeta = (selector: string, attr: 'content' | 'href', value: string) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    // Only happens in the dev server (production HTML ships every tag pre-rendered).
    const m = selector.match(/^(\w+)\[(\w+(?::\w+)?)="([^"]+)"\]$/);
    if (!m) return;
    el = document.createElement(m[1]);
    el.setAttribute(m[2], m[3]);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};

/**
 * Keeps <head> in sync during client-side navigation. The initial HTML already contains
 * the full head (rendered at build time), so this only runs after route changes.
 */
export function HeadManager() {
  const meta = useRouteMeta();
  useEffect(() => {
    if (!meta) return;
    const url = absoluteUrl(meta.path);
    const image = meta.image ?? company.ogImage;
    document.title = meta.title;
    setMeta('meta[name="description"]', 'content', meta.description);
    setMeta('meta[name="robots"]', 'content', meta.noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX);
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:title"]', 'content', meta.title);
    setMeta('meta[property="og:description"]', 'content', meta.description);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[property="og:image"]', 'content', image);
    setMeta('meta[name="twitter:title"]', 'content', meta.title);
    setMeta('meta[name="twitter:description"]', 'content', meta.description);
    setMeta('meta[name="twitter:image"]', 'content', image);
  }, [meta]);
  return null;
}
