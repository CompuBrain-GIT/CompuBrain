import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { HeroBrand } from '@/data/hero-brands';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';

/**
 * The Accel hero "featured story" card. One story is rendered at a time (no hidden duplicates);
 * it rotates every 7s, pauses on hover/focus, and never auto-rotates for reduced-motion users.
 * Each card opens the brand's own website in a new tab.
 */
export function StoryCard({ stories }: { stories: HeroBrand[] }) {
  const [i, setI] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => {
      if (!paused.current && document.visibilityState === 'visible') setI((n) => (n + 1) % stories.length);
    }, 7000);
    return () => window.clearInterval(t);
  }, [stories.length]);

  const s = stories[i];
  return (
    <div
      className="hero__story"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      <a href={s.url} target="_blank" rel="noopener noreferrer" className="story-card" aria-live="polite">
        <ResponsiveImage key={s.slug} image={s.image} alt={s.imageAlt} sizes="(min-width: 1024px) 560px, 140vw" priority={i === 0} />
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
      <div className="story-pager" role="group" aria-label="Featured projects">
        {stories.map((st, n) => (
          <button key={st.slug} type="button" aria-label={`Show ${st.name}`} aria-current={n === i} onClick={() => setI(n)}>
            <span />
          </button>
        ))}
      </div>
    </div>
  );
}
