/**
 * Client-safe static locale & route availability configuration for naamakaran.com.
 *
 * IMPORTANT: Never import NAMES_DB or heavy server modules here so client
 * components like Navbar stay lightweight and only render links to languages
 * that actually have genuinely translated, indexable pages.
 */

export const ALL_LOCALES = ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'bn', 'gu', 'pa', 'mr'] as const;
export type Locale = typeof ALL_LOCALES[number];

export const LANGUAGE_LABELS: Record<Locale, string> = {
  en: 'English',
  hi: 'हिंदी',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  kn: 'ಕನ್ನಡ',
  ml: 'മലയാളം',
  bn: 'বাংলা',
  gu: 'ગુજરાતી',
  pa: 'ਪੰਜਾਬੀ',
  mr: 'मराठी',
};

/**
 * Indexable locales per route type — gated strictly to languages that are:
 *   1. Genuinely translated (not English fallback or mixed-English body copy)
 *   2. >= 250 unique body words in server-rendered HTML
 */
export const INDEXABLE_LOCALES_HOME: Locale[] = ['en', 'hi'];
export const INDEXABLE_LOCALES_RASHI_HUB: Locale[] = ['en', 'hi'];
export const INDEXABLE_LOCALES_RASHI_DETAIL: Locale[] = ['en'];
export const INDEXABLE_LOCALES_NAKSHATRA: Locale[] = ['en'];
export const INDEXABLE_LOCALES_NAMES_HUB: Locale[] = ['en'];
export const INDEXABLE_LOCALES_NAMES: Locale[] = ['en']; // Expanded only when hi/mr translationReviewed === true
export const INDEXABLE_LOCALES_BLOG: Locale[] = ['en'];
export const INDEXABLE_LOCALES_LEGAL: Locale[] = ['en']; // Non-en privacy/terms/contact/editorial stubs stay noindex until translated >= 250w
export const INDEXABLE_LOCALES_DOB_LETTERS: Locale[] = ['en', 'hi', 'bn', 'gu', 'mr', 'pa']; // 6 locales >= 250 SSR words when guide/FAQ rendered SSR; ta/te/kn/ml stay noindex until >= 250w
export const INDEXABLE_LOCALES_COMBINE_NAMES: Locale[] = ['en']; // Deep guide & FAQ sections below hero are English-only
export const INDEXABLE_LOCALES_KUNDLI: Locale[] = ['en']; // Localized Kundli guides (<250w) stay noindex until translated
export const INDEXABLE_LOCALES_DEFAULT: Locale[] = ['en'];

export type RouteType =
  | 'home'
  | 'rashi-hub'
  | 'rashi-detail'
  | 'nakshatra-hub'
  | 'nakshatra-detail'
  | 'nakshatra-pada'
  | 'rashi-gender'
  | 'names-hub'
  | 'names-letter'
  | 'name-detail'
  | 'blog-index'
  | 'blog-post'
  | 'letters-by-dob'
  | 'birth-chart-letters'
  | 'combine-names'
  | 'name-blender'
  | 'kundli'
  | 'tools-hub'
  | 'tools-parents-combiner'
  | 'tools-parents-combiner-variant'
  | 'tools-couple-generator'
  | 'tools-baby-name-combiner'
  | 'shortlist'
  | 'embed-rashi-finder'
  | 'methodology'
  | 'press'
  | 'about'
  | 'contact'
  | 'editorial-policy'
  | 'privacy'
  | 'terms';

export function getIndexableLocales(routeType: RouteType): Locale[] {
  switch (routeType) {
    case 'home':
      return INDEXABLE_LOCALES_HOME;
    case 'rashi-hub':
      return INDEXABLE_LOCALES_RASHI_HUB;
    case 'rashi-detail':
      return INDEXABLE_LOCALES_RASHI_DETAIL;
    case 'nakshatra-hub':
    case 'nakshatra-detail':
    case 'nakshatra-pada':
      return INDEXABLE_LOCALES_NAKSHATRA;
    case 'rashi-gender':
      return INDEXABLE_LOCALES_RASHI_DETAIL;
    case 'names-hub':
    case 'names-letter':
      return INDEXABLE_LOCALES_NAMES_HUB;
    case 'name-detail':
      return INDEXABLE_LOCALES_NAMES;
    case 'blog-index':
    case 'blog-post':
      return INDEXABLE_LOCALES_BLOG;
    case 'letters-by-dob':
      return INDEXABLE_LOCALES_DOB_LETTERS;
    case 'combine-names':
      return INDEXABLE_LOCALES_COMBINE_NAMES;
    case 'kundli':
      return INDEXABLE_LOCALES_KUNDLI;
    case 'tools-hub':
    case 'methodology':
    case 'press':
    case 'about':
    case 'contact':
    case 'editorial-policy':
    case 'privacy':
    case 'terms':
      return INDEXABLE_LOCALES_LEGAL;
    default:
      return [];
  }
}

export function isRouteIndexable(routeType: RouteType, locale: string): boolean {
  return getIndexableLocales(routeType).includes(locale as Locale);
}

/**
 * Resolves the route path inside `pathname` (stripping leading `/{locale}`)
 * and returns the available indexable locales so the language switcher only
 * displays languages actually served for that route.
 */
export function getAvailableLocalesForPath(pathname: string): Locale[] {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const match = clean.match(/^\/(?:en|hi|ta|te|kn|ml|bn|gu|pa|mr)(\/.*)?$/);
  const sub = match ? match[1] || '' : clean === '/' ? '' : clean;

  if (sub === '') return INDEXABLE_LOCALES_HOME;
  if (sub === '/rashi') return INDEXABLE_LOCALES_RASHI_HUB;
  if (sub === '/name-starting-letter-by-dob-time') return INDEXABLE_LOCALES_DOB_LETTERS;
  return ['en'];
}

/**
 * Resolves a hub href for Navbar / Footer links so non-English pages only link to
 * localized paths that are genuinely translated & indexable, otherwise linking to `/en/...`.
 */
export function resolveIndexableNavHref(subPath: string, currentLang: string): string {
  const cleanSub = subPath === '/' ? '' : subPath;
  if (cleanSub === '' && INDEXABLE_LOCALES_HOME.includes(currentLang as Locale)) {
    return `/${currentLang}`;
  }
  if (cleanSub === '/rashi' && INDEXABLE_LOCALES_RASHI_HUB.includes(currentLang as Locale)) {
    return `/${currentLang}/rashi`;
  }
  if (
    cleanSub === '/name-starting-letter-by-dob-time' &&
    INDEXABLE_LOCALES_DOB_LETTERS.includes(currentLang as Locale)
  ) {
    return `/${currentLang}/name-starting-letter-by-dob-time`;
  }
  return `/en${cleanSub}`;
}
