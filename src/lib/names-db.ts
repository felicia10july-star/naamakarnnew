/**
 * Names Database — 1,000+ authentic Vedic entries across all 12 Rashis and 27 Nakshatras.
 * Each entry is syllable-matched to authentic Namaaksharas with multi-script native representation,
 * Chaldean numerology, IAST transliteration, Sanskrit root etymology, and scriptural citations.
 */
import { RashiKey } from './astro';
import reviewedTranslationsJson from '../data/reviewed-translations.json';
import { MESHA_NAMES } from './names/mesha';
import { VRISHABHA_NAMES } from './names/vrishabha';
import { MITHUNA_NAMES } from './names/mithuna';
import { KARKA_NAMES } from './names/karka';
import { SIMHA_NAMES } from './names/simha';
import { KANYA_NAMES } from './names/kanya';
import { TULA_NAMES } from './names/tula';
import { VRISHCHIKA_NAMES } from './names/vrishchika';
import { DHANU_NAMES } from './names/dhanu';
import { MAKARA_NAMES } from './names/makara';
import { KUMBHA_NAMES } from './names/kumbha';
import { MEENA_NAMES } from './names/meena';

export interface NameRecord {
  id: string;
  name_latin: string;
  name_native: string;        // Devanagari (Hindi/Sanskrit/Marathi)
  name_bn?: string;           // Bengali script
  name_ta?: string;           // Tamil script
  name_te?: string;           // Telugu script
  name_kn?: string;           // Kannada script
  name_ml?: string;           // Malayalam script
  name_gu?: string;           // Gujarati script
  name_pa?: string;           // Punjabi/Gurmukhi script
  gender: 'Boy' | 'Girl' | 'Unisex';
  meaning: string;
  rashi: RashiKey;
  nakshatra?: string;
  pada?: number;
  syllable_root: string;
  chaldean_destiny: number;
  classification: 'Modern' | 'Traditional' | 'Mythological';
  pronunciation?: string;
  iast?: string;
  etymologyRoot?: string;
  scripturalCitation?: string;
  modernPopularityScore?: number;
  modern_appeal?: 'High' | 'Medium' | 'Classic';
  global_compatibility?: 'Excellent' | 'Good' | 'Fair';
  nri_friendliness?: 'Excellent' | 'Good' | 'Fair';
  nriFriendly?: boolean;
  cultural_context?: string;
  spiritual_significance?: string;
  /** Human-reviewed regional translations (default false; gates hi/mr indexing) */
  translations?: Partial<Record<'hi' | 'mr', ReviewedNameTranslation>>;
}

export interface ReviewedNameTranslation {
  translationReviewed: boolean; // Must be explicitly true to pass index gate
  meaning: string;
  shortIntro?: string;
  spellingNative: string;
  transliteration: string;
}

export type ReviewedNameLocale = 'hi' | 'mr';

const REVIEWED_TRANSLATIONS_MAP = reviewedTranslationsJson as Record<
  string,
  Partial<Record<ReviewedNameLocale, ReviewedNameTranslation>>
>;

/**
 * Returns a human-reviewed Hindi/Marathi translation if present AND approved (`translationReviewed === true`).
 * Defaults to null (unreviewed) across all 1,028 names unless explicitly supplied.
 */
export function getReviewedNameTranslation(
  name: NameRecord,
  lang: string,
): ReviewedNameTranslation | null {
  if (lang !== 'hi' && lang !== 'mr') return null;
  const fromRecord = name.translations?.[lang];
  const fromImport = REVIEWED_TRANSLATIONS_MAP[name.id]?.[lang];
  const candidate = fromImport ?? fromRecord;
  if (!candidate || candidate.translationReviewed !== true) {
    return null;
  }
  if (!candidate.meaning?.trim() || !candidate.spellingNative?.trim()) {
    return null;
  }
  return candidate;
}

export function isNameTranslationReviewed(nameId: string, lang: string): boolean {
  if (lang !== 'hi' && lang !== 'mr') return false;
  const name = NAMES_DB.find((n) => n.id === nameId);
  if (!name) return false;
  return getReviewedNameTranslation(name, lang) !== null;
}

export const NAMES_DB: NameRecord[] = [
  ...MESHA_NAMES,
  ...VRISHABHA_NAMES,
  ...MITHUNA_NAMES,
  ...KARKA_NAMES,
  ...SIMHA_NAMES,
  ...KANYA_NAMES,
  ...TULA_NAMES,
  ...VRISHCHIKA_NAMES,
  ...DHANU_NAMES,
  ...MAKARA_NAMES,
  ...KUMBHA_NAMES,
  ...MEENA_NAMES,
];

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

export function getNamesByRashi(rashi: RashiKey, gender?: 'Boy' | 'Girl' | 'Unisex'): NameRecord[] {
  let filtered = NAMES_DB.filter((n) => n.rashi === rashi);
  if (gender && gender !== 'Unisex') {
    filtered = filtered.filter((n) => n.gender === gender || n.gender === 'Unisex');
  }
  return shuffleArray(filtered);
}

export function getNamesByNakshatra(nakshatraName: string, pada?: number, gender?: 'Boy' | 'Girl' | 'Unisex'): NameRecord[] {
  let filtered = NAMES_DB.filter((n) => n.nakshatra?.toLowerCase() === nakshatraName.toLowerCase());
  if (pada) {
    filtered = filtered.filter((n) => n.pada === pada);
  }
  if (gender && gender !== 'Unisex') {
    filtered = filtered.filter((n) => n.gender === gender || n.gender === 'Unisex');
  }
  return shuffleArray(filtered);
}

export function searchNames(query: string): NameRecord[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return NAMES_DB.filter(
    (n) =>
      n.name_latin.toLowerCase().includes(q) ||
      n.name_native.includes(q) ||
      (n.iast && n.iast.toLowerCase().includes(q)) ||
      n.meaning.toLowerCase().includes(q) ||
      (n.cultural_context || '').toLowerCase().includes(q)
  );
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function getNativeScript(name: NameRecord, lang: string): string {
  switch (lang) {
    case 'hi': return name.name_native;
    case 'mr': return name.name_native; // Marathi uses Devanagari script
    case 'bn': return name.name_bn || name.name_native;
    case 'ta': return name.name_ta || name.name_native;
    case 'te': return name.name_te || name.name_native;
    case 'kn': return name.name_kn || name.name_native;
    case 'ml': return name.name_ml || name.name_native;
    case 'gu': return name.name_gu || name.name_native;
    case 'pa': return name.name_pa || name.name_native;
    default: return name.name_native;
  }
}
