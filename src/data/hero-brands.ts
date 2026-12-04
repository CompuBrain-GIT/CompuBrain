import type { ImageKey } from '@/data/images.generated';

/**
 * Brands shown in the homepage hero carousel, in display order (client list of 26 Nov 2026).
 * `industry` is the label on the card exactly as supplied; each card opens the brand's own website.
 * Images: the client-supplied artwork in /HeroImage (656×784), processed by `npm run images` into
 * the `hero-brand-*` keys. PRAMUKH.jpeg is used for Pramukh Group (PramukhGroup.jpeg is the alternative).
 */
export interface HeroBrand {
  slug: string;
  name: string;
  industry: string;
  url: string;
  image: ImageKey;
  imageAlt: string;
}

export const heroBrands: HeroBrand[] = [
  { slug: 'lotte-india', name: 'Lotte India', industry: 'FMCG', url: 'https://www.lotteindia.com/', image: 'hero-brand-lotte-india', imageAlt: 'Lotte Choco Pie pack on a red stage with the Lotte logo' },
  { slug: 'style-audit', name: 'Style Audit by Jaina Lalbhai', industry: 'Fashion & Retail', url: 'https://styleauditbyjainalalbhai.com/', image: 'hero-brand-style-audit', imageAlt: 'Style Audit by Jaina Lalbhai store interior with two women in saris' },
  { slug: 'zydus-life', name: 'Zydus Life', industry: 'Pharmaceutical', url: 'https://zyduslife.com/', image: 'hero-brand-zydus-life', imageAlt: 'Zydus building with its logo under a blue sky' },
  { slug: 'pramukh-group', name: 'Pramukh Group', industry: 'Real Estate', url: 'https://pramukh.com/', image: 'hero-brand-pramukh-group', imageAlt: 'Pramukh residential tower at dusk with the Pramukh logo' },
  { slug: 'the-comedy-factory', name: 'The Comedy Factory', industry: 'Entertainment', url: 'https://social.thecomedyfactory.in/', image: 'hero-brand-comedy-factory', imageAlt: 'The Comedy Factory comedians posing on a yellow background' },
  { slug: 'arvind-limited', name: 'Arvind Limited', industry: 'Corporate', url: 'https://www.arvind.com/', image: 'hero-brand-arvind-limited', imageAlt: 'Arvind logo above folds of indigo denim fabric' },
  { slug: 'kbg-club', name: 'KBG Club', industry: 'Hospitality', url: 'https://kbgclub.com/', image: 'hero-brand-kbg-club', imageAlt: 'KBG Club clubhouse and golf course at sunset' },
  { slug: 'patang-hotel', name: 'Patang Hotel', industry: 'F&B', url: 'https://www.patanghotel.com/', image: 'hero-brand-patang-hotel', imageAlt: 'Patang Hotel revolving tower in Ahmedabad at dusk' },
  { slug: 'gujarat-police', name: 'Gujarat Police', industry: 'Government', url: 'https://gujaratcybercrime.org/', image: 'hero-brand-gujarat-police', imageAlt: 'Gujarat Police emblem' },
  { slug: 'jyoti', name: 'Jyoti', industry: 'Engineering', url: 'https://jyoti.co.in/', image: 'hero-brand-jyoti', imageAlt: 'Jyoti CNC Automation building with the Jyoti logo' },
];
