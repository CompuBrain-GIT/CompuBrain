/**
 * Picks the homepage hero brands for one page load.
 *
 * Rules, in priority order:
 *  1. No brand twice in one set.
 *  2. As many different industries as possible: a second brand from an industry is only taken when
 *     no unused industry is left, and then from the least-repeated industry.
 *  3. Fair rotation: brands not yet shown in the current cycle go first. A cycle ends once every
 *     brand has been shown, so all brands appear within a few refreshes.
 *  4. Brands from the previous refresh are avoided where possible, so the same set is not shown twice in a row.
 *
 * The rotation state (one short list of slugs) lives in localStorage. When storage is unavailable
 * (private mode, blocked), the selection is still random and still industry-diverse.
 */

export interface Selectable {
  slug: string;
  industry: string;
}

interface RotationState {
  /** slugs shown so far in the current cycle */
  seen: string[];
  /** slugs of the previous page load's set */
  last: string[];
}

const STORAGE_KEY = 'cb-hero-rotation-v1';

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Pure selection: no storage, deterministic for a given `rand`. Exported for testing. */
export function selectBrands<T extends Selectable>(
  brands: T[],
  count: number,
  state: RotationState,
  rand: () => number = Math.random,
): T[] {
  const seen = new Set(state.seen);
  const last = new Set(state.last);
  // lower tier = preferred: 0 unseen this cycle, 1 seen but not on the previous load, 2 on the previous load
  const tier = (b: T) => (!seen.has(b.slug) ? 0 : last.has(b.slug) ? 2 : 1);
  // Random order within each tier.
  const ordered = shuffle(brands, rand).sort((a, b) => tier(a) - tier(b));

  const picked: T[] = [];
  const perIndustry = new Map<string, number>();
  const target = Math.min(count, brands.length);
  while (picked.length < target) {
    let best: T | undefined;
    let bestScore = Infinity;
    for (const b of ordered) {
      if (picked.includes(b)) continue;
      // Industry repetition outweighs every rotation tier; ties keep the shuffled order.
      const score = (perIndustry.get(b.industry) ?? 0) * 10 + tier(b);
      if (score < bestScore) {
        best = b;
        bestScore = score;
      }
    }
    if (!best) break;
    picked.push(best);
    perIndustry.set(best.industry, (perIndustry.get(best.industry) ?? 0) + 1);
  }
  return shuffle(picked, rand);
}

/** Next rotation state after showing `picked`. */
export function nextState(brands: Selectable[], state: RotationState, picked: Selectable[]): RotationState {
  const valid = new Set(brands.map((b) => b.slug));
  const seen = new Set(state.seen.filter((s) => valid.has(s)));
  picked.forEach((b) => seen.add(b.slug));
  const pickedSlugs = picked.map((b) => b.slug);
  // Every brand shown: start a new cycle (this load's brands count towards it, so they are not
  // the first to come back).
  return { seen: seen.size >= valid.size ? pickedSlugs : [...seen], last: pickedSlugs };
}

function readState(): RotationState {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (raw && Array.isArray(raw.seen) && Array.isArray(raw.last)) {
      return { seen: raw.seen.filter((s: unknown) => typeof s === 'string'), last: raw.last.filter((s: unknown) => typeof s === 'string') };
    }
  } catch {
    /* storage blocked or corrupt: start fresh */
  }
  return { seen: [], last: [] };
}

function writeState(state: RotationState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: rotation simply is not remembered */
  }
}

let cached: unknown[] | undefined;

/**
 * Browser only. Selects once per page load (React StrictMode or remounting the homepage within the
 * same visit reuses the same set) and records it for the next load.
 */
export function pickHeroBrands<T extends Selectable>(brands: T[], count: number): T[] {
  if (cached) return cached as T[];
  const state = readState();
  const picked = selectBrands(brands, count, state);
  writeState(nextState(brands, state, picked));
  cached = picked;
  return picked;
}
