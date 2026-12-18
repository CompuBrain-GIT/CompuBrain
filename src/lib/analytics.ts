import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { SITE_URL } from '@/config/site';
import { withBase } from '@/lib/base-path';
import { useRouteMeta } from '@/components/seo/HeadManager';

/** GA4 measurement ID for the compubrain.com web stream (the tag is loaded in index.html). */
export const GA_MEASUREMENT_ID = 'G-0D5Y6DH1CH';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Sends a GA4 page_view. gtag() queues into dataLayer until gtag.js has finished loading. */
export function trackPageView(path: string, title: string) {
  if (!import.meta.env.PROD) return; // keep localhost and dev traffic out of the reports
  const fullPath = withBase(path);
  window.gtag?.('event', 'page_view', {
    page_location: `${SITE_URL}${fullPath}`,
    page_path: fullPath,
    page_title: title,
  });
}

/**
 * Reports the page view for the first page and for every client-side navigation (the router swaps
 * pages without a full load, so gtag would otherwise only ever see the first URL).
 */
export function useAnalytics() {
  const { pathname, search } = useLocation();
  const meta = useRouteMeta();
  const lastPath = useRef<string | undefined>(undefined);

  useEffect(() => {
    const path = `${pathname}${search}`;
    if (lastPath.current === path) return;
    lastPath.current = path;
    trackPageView(path, meta?.title ?? document.title);
  }, [pathname, search, meta]);
}
