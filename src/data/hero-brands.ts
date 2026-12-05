import type { ImageKey } from '@/data/images.generated';

/**
 * Master list of the 45 brands that can appear in the homepage hero carousel (client list of 5 Dec 2026).
 * Five of them are picked at random on each page load by `src/lib/hero-selection.ts`, favouring
 * five different industries. Name, industry, website and image stay together in one record, so a
 * card always opens the website of the brand it shows.
 *
 * Images: client-supplied artwork in /HeroImage (656×784), processed by `npm run images` into the
 * `hero-brand-<slug>` keys. The source filename for each slug is mapped in scripts/optimize-images.mjs
 * (HERO_SOURCES), because several filenames differ from the brand name (e.g. PATANG.jpg, PACHAM NA GARBA.jpg).
 */
export interface HeroBrand {
  slug: string;
  name: string;
  industry: string;
  url: string;
  image: ImageKey;
  imageAlt: string;
}

/** [slug, brand name, industry, website] — the slug is also the image key suffix */
const LIST: ReadonlyArray<readonly [string, string, string, string]> = [
  ['lotte-india', 'Lotte India', 'FMCG', 'https://www.lotteindia.com/'],
  ['kandoi-bhogilal-mulchand', 'Kandoi Bhogilal Mulchand', 'Food & Beverage', 'https://kandoisweets.com/'],
  ['sun-builders', 'Sun Builders', 'Real Estate', 'https://sunbuilders.in/'],
  ['zydus-life', 'Zydus Life', 'Pharmaceutical', 'https://zyduslife.com/'],
  ['style-audit', 'Style Audit by Jaina Lalbhai', 'Fashion', 'https://styleauditbyjainalalbhai.com/'],
  ['kbg-club', 'KBG Club', 'Hospitality', 'https://www.kbgclub.com/'],
  ['sharpex', 'Sharpex', 'Manufacturing', 'https://sharpex.com/'],
  ['adani-spices', 'Adani Spices', 'FMCG', 'https://www.adanispices.com/'],
  ['gujarat-police', 'Gujarat Police', 'Government', 'https://gujaratcybercrime.org/'],
  ['jyoti', 'Jyoti', 'Engineering', 'https://jyoti.co.in/'],
  ['rajoo', 'Rajoo', 'Engineering', 'https://rajoo.com/'],
  ['mamata', 'Mamata', 'Engineering', 'https://www.mamata.com/'],
  ['the-comedy-factory', 'The Comedy Factory', 'Entertainment', 'https://social.thecomedyfactory.in/'],
  ['pancham-na-garba', 'Pancham Na Garba', 'Events', 'https://pinwheelconcepts.in/paancham-na-garba.html'],
  ['arvind-limited', 'Arvind Limited', 'Manufacturing', 'https://www.arvind.com/'],
  ['suryam', 'Suryam', 'Real Estate', 'https://suryam.in/'],
  ['patang-hotel', 'Patang Hotel', 'Hospitality', 'https://www.patanghotel.com/'],
  ['ama', 'AMA', 'Education', 'https://www.amaindia.org/'],
  ['mb-phenix', 'MB Phenix', 'Engineering', 'https://mbphenix.com/'],
  ['kd-hospital', 'KD Hospital', 'Healthcare', 'https://kdhospital.co.in/'],
  ['zydus-hospital', 'Zydus Hospital', 'Healthcare', 'https://zydushospitals.com/'],
  ['messe-dusseldorf', 'Messe Düsseldorf', 'Events', 'https://plastfocus.org/'],
  ['the-golden-time', 'The Golden Time', 'Retail', 'https://luxurytime.in/'],
  ['raw-collabrative', 'Raw Collabrative', 'Events', 'https://www.rawcollaborative.com/'],
  ['accur8-diamonds', 'Accur8 Diamonds', 'Manufacturing', 'https://accur8diamonds.com/'],
  ['cid-crime-railways', 'CID Crime & Railways', 'Government', 'https://gujaratcybercrime.org/'],
  ['hof', 'HOF', 'Manufacturing', 'https://hofindia.com/'],
  ['sheth-opticals', 'Sheth Opticals', 'Retail', 'https://www.shethopticals.com/'],
  ['jannock-films', 'Jannock Films', 'Entertainment', 'https://jannockfilms.com/'],
  ['gala-infra', 'Gala Infra', 'Real Estate', 'https://galainfra.com/'],
  ['chitra', 'Chitra', 'Media & Advertising', 'https://chitrapublicity.com/'],
  ['parth-oza', 'Parth Oza', 'Individual', 'https://www.instagram.com/parthoza25/'],
  ['indigo-art-museum', 'Indigo Art Museum', 'Not For Profit', 'https://www.indigoartmuseum.org/'],
  ['havmor', 'Havmor', 'Food & Beverage', 'https://havmor.com/'],
  ['pramukh-group', 'Pramukh Group', 'Engineering', 'https://pramukh.com/'],
  ['chiripal', 'Chiripal', 'Engineering', 'https://cplppf.com/'],
  ['balaji-waffers', 'Balaji Waffers', 'FMCG', 'https://www.balajiwafers.com/'],
  ['cliantha-research', 'Cliantha Research', 'Pharmaceutical', 'https://www.cliantha.com/'],
  ['apex-hospital', 'Apex Hospital', 'Healthcare', 'https://www.apexheart.in/'],
  ['pensol', 'Pensol', 'Manufacturing', 'https://pensol.com/'],
  ['big-box', 'Big Box', 'Entertainment', 'https://bigboxseries.com/'],
  ['madhubhan', 'Madhubhan', 'Hospitality', 'https://madhubhanresortandspa.com/'],
  ['metrotel', 'Metrotel', 'Engineering', 'https://metrotelworks.com/'],
  ['bharatiya-janata-party', 'Bharatiya Janata Party', 'Not For Profit', 'https://bjpgujarat.org/'],
  ['ratnaafin', 'Ratnaafin', 'Finance', 'https://www.ratnaafin.com/'],
];

export const heroBrands: HeroBrand[] = LIST.map(([slug, name, industry, url]) => ({
  slug,
  name,
  industry,
  url,
  image: `hero-brand-${slug}` as ImageKey,
  imageAlt: `${name}, ${industry}: brand artwork`,
}));

/** How many brands the hero shows per page load. */
export const HERO_SLIDE_COUNT = 5;
