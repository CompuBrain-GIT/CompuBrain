import { useEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * Lightweight scroll-reveal: elements with [data-reveal] fade up once when they enter the
 * viewport. Content is visible without JS (the hidden state is only applied under .js-reveal).
 */
export function useReveal() {
  const { pathname } = useLocation();
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    root.classList.add('js-reveal');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-revealed');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    const els = document.querySelectorAll('[data-reveal]:not(.is-revealed)');
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) el.classList.add('is-revealed');
      else io.observe(el);
    });
    return () => io.disconnect();
  }, [pathname]);
}
