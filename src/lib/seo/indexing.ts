/**
 * Central SEO indexing configuration for naamakaran.com
 *
 * RULE: Default is NOINDEX. Every route type and locale must be explicitly
 * allowlisted here based on genuine translated / non-placeholder content and
 * minimum unique content thresholds.
 */

import fs from 'fs';
import path from 'path';
import { NAMES_DB, NameRecord, isNameTranslationReviewed } from '@/lib/names-db';
import { RASHI_DATA, NAKSHATRA_DATA, nakshatraToSlug, RashiKey } from '@/lib/astro';
import {
  ALL_LOCALES,
  Locale,
  RouteType,
  LANGUAGE_LABELS,
  INDEXABLE_LOCALES_HOME,
  INDEXABLE_LOCALES_RASHI_HUB,
  INDEXABLE_LOCALES_RASHI_DETAIL,
  INDEXABLE_LOCALES_NAKSHATRA,
  INDEXABLE_LOCALES_NAMES_HUB,
  INDEXABLE_LOCALES_NAMES,
  INDEXABLE_LOCALES_BLOG,
  INDEXABLE_LOCALES_LEGAL,
  INDEXABLE_LOCALES_DOB_LETTERS,
  INDEXABLE_LOCALES_COMBINE_NAMES,
  INDEXABLE_LOCALES_KUNDLI,
  INDEXABLE_LOCALES_DEFAULT,
  getIndexableLocales,
  isRouteIndexable,
  getAvailableLocalesForPath,
  resolveIndexableNavHref,
} from './locales';

export {
  ALL_LOCALES,
  LANGUAGE_LABELS,
  INDEXABLE_LOCALES_HOME,
  INDEXABLE_LOCALES_RASHI_HUB,
  INDEXABLE_LOCALES_RASHI_DETAIL,
  INDEXABLE_LOCALES_NAKSHATRA,
  INDEXABLE_LOCALES_NAMES_HUB,
  INDEXABLE_LOCALES_NAMES,
  INDEXABLE_LOCALES_BLOG,
  INDEXABLE_LOCALES_LEGAL,
  INDEXABLE_LOCALES_DOB_LETTERS,
  INDEXABLE_LOCALES_COMBINE_NAMES,
  INDEXABLE_LOCALES_KUNDLI,
  INDEXABLE_LOCALES_DEFAULT,
  getIndexableLocales,
  isRouteIndexable,
  getAvailableLocalesForPath,
  resolveIndexableNavHref,
};
export type { Locale, RouteType };

// ─── Canonical host ──────────────────────────────────────────────────────────
export const CANONICAL_HOST = 'https://naamakaran.com';

export function canonicalUrl(pathStr: string): string {
  const clean = pathStr.replace(/\/+$/, '') || '/';
  return `${CANONICAL_HOST}${clean}`;
}

/**
 * Builds consistent robots + alternates metadata for any route.
 * RULE:
 *  - Never combine `noindex` with a canonical pointing to a different URL.
 *  - Only include `languages` (hreflang) when indexable AND >= 1 indexable locale exists.
 *  - `hreflang` ONLY links reciprocal indexable URLs (+ x-default -> /en/...).
 */
export function buildSeoRobotsAndAlternates(
  routeType: RouteType,
  locale: string,
  subPath: string,
) {
  const cleanSub = subPath.startsWith('/') || subPath === '' ? subPath : `/${subPath}`;
  const selfCanonical = canonicalUrl(`/${locale}${cleanSub}`);
  const indexableLocales = getIndexableLocales(routeType);
  const indexable = indexableLocales.includes(locale as Locale);

  if (!indexable) {
    return {
      robots: 'noindex,follow' as const,
      alternates: {
        canonical: selfCanonical,
      },
    };
  }

  const languages: Record<string, string> = {
    'x-default': canonicalUrl(`/en${cleanSub}`),
  };
  for (const loc of indexableLocales) {
    languages[loc] = canonicalUrl(`/${loc}${cleanSub}`);
  }

  return {
    robots: 'index,follow' as const,
    alternates: {
      canonical: selfCanonical,
      languages,
    },
  };
}

// ─── Name-detail allowlist (Two Waves based on real scripturalCitation + etymologyRoot) ─
/**
 * Progressive rollout flag for curated English name detail pages:
 *   Wave 1 (`INDEX_WAVE = 1`): Top 150 unique Mythological names with real,
 *     non-placeholder `scripturalCitation` AND `etymologyRoot` (deduplicated
 *     by `name_latin` so duplicate names like Brijesh/Dhruv/Tarini cannot create
 *     duplicate H1s or opening paragraphs).
 *   Wave 2 (`INDEX_WAVE = 2`): All unique names (up to 810+ deduplicated records)
 *     passing `hasRealCitationAndEtymology` after user approval.
 */
export const INDEX_WAVE: 1 | 2 = 1;
export const NAME_ALLOWLIST_WAVE: 1 | 2 = INDEX_WAVE;
export const WAVE_1_NAME_CAP = 150;

const PLACEHOLDER_CITATION_REGEX =
  /lexicon|folklore|\blore\b|syncretism|grammar|poetics|calendar|tradition|renaissance|\btexts?\b|\bhymns?\b|\bepics?\b|poetry|devotional|classics|history|gatha|works/i;

const PLACEHOLDER_ETYMOLOGY_REGEX =
  /^(modern|contemporary|poetic|global|unknown|todo|placeholder|n\/a)/i;

const NON_ETYMOLOGY_EXACT = new Set([
  'Modern Lexicon',
  'Poetic Lore',
  'Valmiki Ramayana',
  'Ramayana Ikshvaku',
]);

export function hasRealCitationAndEtymology(name: NameRecord): boolean {
  const sc = (name.scripturalCitation || '').trim();
  const er = (name.etymologyRoot || '').trim();
  if (!sc || !er) return false;
  if (PLACEHOLDER_CITATION_REGEX.test(sc)) return false;
  if (PLACEHOLDER_ETYMOLOGY_REGEX.test(er)) return false;
  if (NON_ETYMOLOGY_EXACT.has(er)) return false;
  return true;
}

function buildNameAllowlist(): Set<string> {
  const candidates = NAMES_DB.filter((n) => {
    if ((n as { hasUniqueContent?: boolean }).hasUniqueContent === true) return true;
    return hasRealCitationAndEtymology(n);
  });

  // Sort deterministically: Mythological first, then higher popularity, then ID ascending
  const ordered = [...candidates].sort((a, b) => {
    const aMyth = a.classification === 'Mythological' ? 0 : 1;
    const bMyth = b.classification === 'Mythological' ? 0 : 1;
    if (aMyth !== bMyth) return aMyth - bMyth;
    const scoreDiff = (b.modernPopularityScore || 0) - (a.modernPopularityScore || 0);
    if (scoreDiff !== 0) return scoreDiff;
    return a.id.localeCompare(b.id);
  });

  const allowed = new Set<string>();
  const seenLatin = new Set<string>();

  for (const name of ordered) {
    const isManual = (name as { hasUniqueContent?: boolean }).hasUniqueContent === true;
    if (INDEX_WAVE === 1 && !isManual && name.classification !== 'Mythological') {
      continue;
    }
    const latinKey = name.name_latin.trim().toLowerCase();
    if (seenLatin.has(latinKey)) {
      continue; // Deduplicate identical names across Rashis so only canonical entry indexes
    }
    seenLatin.add(latinKey);
    allowed.add(name.id);

    if (INDEX_WAVE === 1 && allowed.size >= WAVE_1_NAME_CAP) {
      break;
    }
  }
  return allowed;
}

let _nameAllowlistCache: Set<string> | null = null;
export function getNameAllowlist(): Set<string> {
  if (!_nameAllowlistCache) {
    _nameAllowlistCache = buildNameAllowlist();
  }
  return _nameAllowlistCache;
}

export function isNameIndexable(nameId: string): boolean {
  return getNameAllowlist().has(nameId);
}

/**
 * Computed repository counts — single source of truth used across pages
 * so name counts never drift ("1,000+" vs "1,028" vs "1,200+").
 */
export const NAME_STATS = {
  totalRecords: NAMES_DB.length,
  rashiCount: Object.keys(RASHI_DATA).length,
  nakshatraCount: NAKSHATRA_DATA.length,
  wave1IndexableCount: getNameAllowlist().size,
  realCitationAndEtymologyCount: NAMES_DB.filter(hasRealCitationAndEtymology).length,
} as const;

/**
 * Letter directories stay indexable in English only when they contain >= 2 names
 * (excluding ultra-sparse single-name letter pages like `o` unless expanded).
 */
export function isLetterIndexable(letter: string, lang: string): boolean {
  if (lang !== 'en') return false;
  const clean = letter.toLowerCase();
  const count = NAMES_DB.filter((n) => n.name_latin.charAt(0).toLowerCase() === clean).length;
  return count >= 2;
}

// ─── Phase B: Human-gated non-English name translations ───────────────────────
export const REVIEWED_NAME_TRANSLATION_LOCALES = ['hi', 'mr'] as const;

export function isNameLocaleIndexable(nameId: string, lang: string): boolean {
  if (!isNameIndexable(nameId)) return false;
  if (lang === 'en') return true;
  if (!REVIEWED_NAME_TRANSLATION_LOCALES.includes(lang as 'hi' | 'mr')) {
    return false;
  }
  return isNameTranslationReviewed(nameId, lang);
}

export function getIndexableNameLocales(nameId: string): Locale[] {
  if (!isNameIndexable(nameId)) return [];
  const result: Locale[] = ['en'];
  for (const loc of REVIEWED_NAME_TRANSLATION_LOCALES) {
    if (isNameLocaleIndexable(nameId, loc)) {
      result.push(loc);
    }
  }
  return result;
}

// ─── Phase 2 Item 10: Data-gated long-tail pages (English only) ───────────────
export interface PadaDataEntry {
  slug: string;
  pada: number;
  syllable: string;
  rashiKey: RashiKey;
  rashiName: string;
  startDeg: number;
  endDeg: number;
  commentary?: string;
  reviewed?: boolean;
}

let _padaDataCache: Record<string, PadaDataEntry> | null = null;
export function getNakshatraPadaDataMap(): Record<string, PadaDataEntry> {
  if (_padaDataCache) return _padaDataCache;
  try {
    const filePath = path.join(process.cwd(), 'data', 'nakshatra-padas.json');
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      if (parsed && typeof parsed === 'object' && parsed.padas && typeof parsed.padas === 'object') {
        _padaDataCache = parsed.padas as Record<string, PadaDataEntry>;
        return _padaDataCache;
      }
    }
  } catch {
    // Missing or unreadable /data/nakshatra-padas.json keeps pages noindex cleanly
  }
  _padaDataCache = {};
  return _padaDataCache;
}

export function getPadaEntryKey(slug: string, pada: string | number): string {
  return `${slug}/${pada}`;
}

/**
 * Long-tail Nakshatra Pada page (`/en/nakshatra/[slug]/[pada]`) is indexable ONLY when:
 *  - lang === 'en'
 *  - Matching entry exists in `/data/nakshatra-padas.json` with `reviewed: true` and `commentary`
 *    (keeping pages without human commentary `noindex,follow` with TODO placeholders).
 */
export function isLongtailPadaIndexable(slug: string, pada: string | number, lang: string): boolean {
  if (lang !== 'en') return false;
  const map = getNakshatraPadaDataMap();
  const entry = map[getPadaEntryKey(slug, pada)];
  return Boolean(entry && entry.reviewed === true && (entry.commentary || '').trim().length >= 80);
}

/**
 * Long-tail Rashi-Gender page (`/en/rashi/[slug]/[gender]`) is indexable ONLY when:
 *  - lang === 'en'
 *  - At least 1 indexable name matches and `isRashiGenderReviewed` is enabled
 *    (currently false until human editorial intro is supplied -> stays `noindex,follow`).
 */
export const RASHI_GENDER_EDITORIAL_REVIEWED = false;

export function isLongtailRashiGenderIndexable(rashiSlug: string, genderSlug: string, lang: string): boolean {
  if (lang !== 'en' || !RASHI_GENDER_EDITORIAL_REVIEWED) return false;
  if (!(rashiSlug in RASHI_DATA)) return false;
  if (genderSlug !== 'baby-boy' && genderSlug !== 'baby-girl') return false;
  return true;
}

export function getAllNakshatraPadaKeys(): { slug: string; pada: string }[] {
  const out: { slug: string; pada: string }[] = [];
  for (const nak of NAKSHATRA_DATA) {
    const slug = nakshatraToSlug(nak.name);
    for (const p of ['1', '2', '3', '4']) {
      out.push({ slug, pada: p });
    }
  }
  return out;
}

// ─── Sitemap lastmod helpers ──────────────────────────────────────────────────
export const LASTMOD = {
  home: '2026-12-05',
  rashi: '2026-12-05',
  names: '2026-12-05',
  blog: '2026-12-05',
  tools: '2026-12-05',
  legal: '2026-12-05',
} as const;
