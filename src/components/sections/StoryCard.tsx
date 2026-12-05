import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { HeroBrand } from '@/data/hero-brands';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { pickHeroBrands } from '@/lib/hero-selection';

const ROTATE_MS = 7000;
/** horizontal travel (px) that counts as a swipe rather than a tap */
const SWIPE_PX = 40;
/** finger movement (px) before deciding between a horizontal swipe and a vertical page scroll */
const AXIS_LOCK_PX = 8;
/** space between neighbouring cards while they slide */
const GAP_PX = 12;

/** Signed distance from the current slide, wrapped to the shortest way round (−2…2 for five slides). */
const offsetOf = (n: number, i: number, len: number) => {
  const d = (((n - i) % len) + len) % len;
  return d > len / 2 ? d - len : d;
};

interface Gesture {
  id: number;
  x: number;
  y: number;
  axis: 'x' | 'y' | null;
}

/**
 * The Accel hero "featured story" card. A few brands are picked from `brands` on each page load
 * (see lib/hero-selection) and shown one at a time: they slide every 7s, pause on mouse hover or
 * keyboard focus, never auto-rotate for reduced-motion users, and can be swiped on touch screens.
 * Each card opens its own brand's website in a new tab.
 *
 * The pick happens in the browser, so the pre-rendered HTML holds an empty card of the same size
 * (no layout shift) that is filled in once the page hydrates.
 */
export function StoryCard({ brands, count }: { brands: HeroBrand[]; count: number }) {
  const [stories, setStories] = useState<HeroBrand[] | null>(null);
  const [pos, setPos] = useState({ i: 0, from: 0 });
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [mounted, setMounted] = useState<ReadonlySet<number>>(() => new Set());
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const paused = useRef({ hover: false, focus: false });
  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);

  const len = stories?.length ?? count;
  const { i, from } = pos;

  useEffect(() => setStories(pickHeroBrands(brands, count)), [brands, count]);

  const go = useCallback((n: number) => setPos((p) => ({ i: ((n % len) + len) % len, from: p.i })), [len]);

  // Images: the current slide and both neighbours, so the next card is ready before it slides in.
  useEffect(() => {
    if (!stories) return;
    setMounted((m) => (m.has(i) && m.has((i + 1) % len) && m.has((i - 1 + len) % len) ? m : new Set([...m, i, (i + 1) % len, (i - 1 + len) % len])));
  }, [stories, i, len]);

  // Auto-rotate. Restarts after every slide change, so a swipe or pager tap gets a full 7s before the next move.
  useEffect(() => {
    if (!stories || stories.length < 2 || dragging) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => {
      const p = paused.current;
      if (!p.hover && !p.focus && document.visibilityState === 'visible') go(i + 1);
    }, ROTATE_MS);
    return () => window.clearInterval(t);
  }, [stories, i, dragging, go]);

  const endGesture = () => {
    gesture.current = null;
    setDrag(0);
    setDragging(false);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    suppressClick.current = false;
    if (e.pointerType === 'mouse' || !stories || stories.length < 2) return;
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, axis: null };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.axis) {
      if (Math.abs(dx) < AXIS_LOCK_PX && Math.abs(dy) < AXIS_LOCK_PX) return;
      g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (g.axis === 'y') return; // vertical: leave it to the page scroll (touch-action: pan-y)
      setDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (g.axis === 'x') setDrag(dx);
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    if (g.axis === 'x') {
      suppressClick.current = true; // a swipe is not a tap: do not open the brand's website
      const dx = e.clientX - g.x;
      if (dx <= -SWIPE_PX) go(i + 1);
      else if (dx >= SWIPE_PX) go(i - 1);
    }
    endGesture();
  };

  const onPointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (gesture.current?.id === e.pointerId) endGesture();
  };

  return (
    <div
      className="hero__story"
      onPointerEnter={(e) => e.pointerType === 'mouse' && (paused.current.hover = true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && (paused.current.hover = false)}
      // pause for keyboard focus only: a tapped card keeps focus after its new tab opens, and must not stop the rotation
      onFocus={(e) => (paused.current.focus = e.target.matches(':focus-visible'))}
      onBlur={() => (paused.current.focus = false)}
    >
      <div
        className={`story-viewport${dragging ? ' is-dragging' : ''}`}
        aria-live="polite"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClickCapture={(e) => {
          if (suppressClick.current) {
            e.preventDefault();
            e.stopPropagation();
            suppressClick.current = false;
          }
        }}
      >
        {stories ? (
          stories.map((s, n) => {
            const off = offsetOf(n, i, len);
            const was = offsetOf(n, from, len);
            const current = off === 0;
            // Slides only animate when they pass through view; one wrapping round behind the
            // others (e.g. from far left to far right) moves instantly, out of sight.
            const animate = !dragging && (Math.abs(off) <= 1 || Math.abs(was) <= 1);
            return (
              <a
                key={s.slug}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="story-card"
                draggable={false}
                aria-hidden={!current}
                inert={!current}
                style={{
                  transform: `translate3d(calc(${off * 100}% + ${off * GAP_PX + drag}px), 0, 0)`,
                  transition: animate ? undefined : 'none',
                }}
              >
                {mounted.has(n) && !failed.has(s.slug) && (
                  <ResponsiveImage
                    image={s.image}
                    alt={s.imageAlt}
                    sizes="(min-width: 1024px) 560px, 140vw"
                    priority={n === 0}
                    loading="eager"
                    onError={() => setFailed((f) => new Set(f).add(s.slug))}
                  />
                )}
                <span className="story-card__client">
                  <span className="mono-label">{s.industry}</span>
                </span>
                <span className="story-card__foot">
                  <span className="story-card__text">
                    {s.name}
                    <span className="visually-hidden"> — {s.industry}, opens {new URL(s.url).hostname.replace(/^www\./, '')} in a new tab</span>
                  </span>
                  <span className="story-card__arrow" aria-hidden="true">
                    <ArrowUpRight size={22} strokeWidth={1.4} />
                  </span>
                </span>
              </a>
            );
          })
        ) : (
          // pre-rendered placeholder: same size and colour as a card, replaced on hydration
          <div className="story-card" aria-hidden="true" />
        )}
      </div>
      <div className="story-pager" role="group" aria-label="Featured projects">
        {stories
          ? stories.map((st, n) => (
              <button key={st.slug} type="button" aria-label={`Show ${st.name}`} aria-current={n === i} onClick={() => go(n)}>
                <span />
              </button>
            ))
          : Array.from({ length: count }, (_, n) => (
              <button key={n} type="button" aria-hidden="true" tabIndex={-1} aria-current={n === 0} disabled>
                <span />
              </button>
            ))}
      </div>
    </div>
  );
}
