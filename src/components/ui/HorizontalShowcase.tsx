import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface Props {
  label: string;
  children: ReactNode;
  /** slow auto-scroll like the Accel strip; pauses on hover, focus and touch, off for reduced motion */
  autoScroll?: boolean;
}

/**
 * Horizontal strip of square cards. Items are rendered once (no cloned marquee content),
 * so screen readers and crawlers never meet duplicate text.
 */
export function HorizontalShowcase({ label, children, autoScroll = false }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () =>
      setEdges({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    let raf = 0;
    let paused = false;
    let carry = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pause = () => (paused = true);
    const resume = () => (paused = false);
    if (autoScroll && !reduced) {
      el.addEventListener('pointerenter', pause);
      el.addEventListener('pointerleave', resume);
      el.addEventListener('focusin', pause);
      el.addEventListener('focusout', resume);
      el.addEventListener('touchstart', pause, { passive: true });
      const tick = () => {
        if (!paused && document.visibilityState === 'visible') {
          carry += 0.35;
          if (carry >= 1) {
            const step = Math.floor(carry);
            carry -= step;
            if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 1) el.scrollTo({ left: 0, behavior: 'smooth' });
            else el.scrollLeft += step;
          }
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      el.removeEventListener('pointerenter', pause);
      el.removeEventListener('pointerleave', resume);
      el.removeEventListener('focusin', pause);
      el.removeEventListener('focusout', resume);
      el.removeEventListener('touchstart', pause);
    };
  }, [autoScroll]);

  const page = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <div className="showcase">
      <div className="showcase__track" ref={track} role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
      <div className="showcase__controls">
        <button type="button" onClick={() => page(-1)} disabled={edges.start} aria-label="Scroll left">
          <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => page(1)} disabled={edges.end} aria-label="Scroll right">
          <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
