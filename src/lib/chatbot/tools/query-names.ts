/**
 * Tool: query_names_db
 * Deterministic multi-attribute filter over the curated `NAMES_DB` catalog.
 */

import { NAMES_DB, NameRecord } from '@/lib/names-db';
import { isNameIndexable } from '@/lib/seo/indexing';
import { reduceChaldeanWithMaster } from './chaldean-destiny';
import { CHALDEAN_TABLE } from '@/lib/astro';

export interface PhoneticFilterFlags {
  /** When true, exclude names containing retroflex/aspirated Th, Dh, Bh, or Sh clusters. */
  excludeRetroflexClusters?: boolean;
  /** When true, require at least one Th/Dh/Bh/Sh cluster. */
  requireRetroflexClusters?: boolean;
  /** When true, keep only names ending in a vowel (a, e, i, o, u). */
  requireVowelEnding?: boolean;
  /** When true, filter to names marked `nriFriendly` / `nri_friendliness === 'Excellent'`. */
  nriFriendlyOnly?: boolean;
}

export interface QueryNamesDbInput {
  nakshatraPadaSyllable?: string | string[];
  rashiFallbackLetters?: string[];
  gender?: 'Boy' | 'Girl' | 'Unisex' | 'Any';
  chaldeanDestinyNumber?: number;
  maxSyllableCount?: number;
  phoneticFlags?: PhoneticFilterFlags;
  regionalTradition?: string;
  limit?: number;
}

export interface PhoneticAnalysis {
  syllableCount: number;
  hasRetroflexCluster: boolean;
  retroflexClustersFound: string[];
  endsWithVowel: boolean;
  finalCharacter: string;
}

export interface CuratedNameMatch {
  id: string;
  name: string;
  nativeDevanagari: string;
  gender: 'Boy' | 'Girl' | 'Unisex';
  meaning: string;
  rashi: string;
  nakshatra: string | null;
  pada: number | null;
  syllableRoot: string;
  etymologyRoot: string | null;
  scripturalCitation: string | null;
  pronunciation: string | null;
  nriFriendliness: 'Excellent' | 'Good' | 'Fair' | null;
  chaldeanCompound: number;
  chaldeanDestinyNumber: number;
  isMasterDestiny: boolean;
  phoneticFlags: PhoneticAnalysis;
  matchScope: 'exact_pada_syllable' | 'coarse_syllable_root' | 'rashi_fallback_letter' | 'catalog_filter';
  traditionNote: string | null;
  url: string | null;
}

export interface QueryNamesDbOutput {
  totalMatched: number;
  returnedCount: number;
  traditionMatchMode: 'exact_metadata' | 'sanskrit_pan_indian_fallback' | 'none';
  syllableMatchNote: string | null;
  results: CuratedNameMatch[];
}

const SYLLABLE_PREFIX_ALIASES: Record<string, string[]> = {
  aa: ['aa', 'a'],
  ea: ['ea', 'e', 'ae'],
  ee: ['ee', 'e', 'i'],
  oo: ['oo', 'u'],
  taa: ['taa', 'ta'],
  lee: ['lee', 'li'],
  noo: ['noo', 'nu'],
  soo: ['soo', 'su'],
  khoo: ['khoo', 'khu'],
  bhoo: ['bhoo', 'bhu'],
  dhaa: ['dhaa', 'dha'],
  dee: ['dee', 'di'],
  ree: ['ree', 'ri'],
  mee: ['mee', 'mi'],
  moo: ['moo', 'mu'],
  pee: ['pee', 'pi'],
  nee: ['nee', 'ni'],
  yee: ['yee', 'yi'],
  yoo: ['yoo', 'yu'],
  chha: ['chha', 'chh'],
};

const RETROFLEX_REGEX = /(th|dh|bh|sh)/gi;

export function estimateSyllableCount(nameLatin: string, pronunciation?: string): number {
  if (pronunciation && pronunciation.includes('-')) {
    const parts = pronunciation
      .split(/[-\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length > 0) return parts.length;
  }
  const clean = nameLatin.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 1;
  const vowelGroups = clean.match(/[aeiouy]+/g);
  return Math.max(1, vowelGroups ? vowelGroups.length : 1);
}

export function analyzePhonetics(nameLatin: string, pronunciation?: string): PhoneticAnalysis {
  const trimmed = nameLatin.trim();
  const matches = trimmed.match(RETROFLEX_REGEX) || [];
  const retroflexClustersFound = Array.from(new Set(matches.map((m) => m.toLowerCase())));
  const finalCharacter = trimmed.slice(-1).toLowerCase();
  const endsWithVowel = /[aeiou]$/i.test(trimmed);

  return {
    syllableCount: estimateSyllableCount(trimmed, pronunciation),
    hasRetroflexCluster: retroflexClustersFound.length > 0,
    retroflexClustersFound,
    endsWithVowel,
    finalCharacter,
  };
}

function expandSyllablePrefixes(syl: string): string[] {
  const low = syl.trim().toLowerCase();
  if (!low) return [];
  const aliases = SYLLABLE_PREFIX_ALIASES[low];
  return aliases ? Array.from(new Set([low, ...aliases])) : [low];
}

function getLiveChaldeanForName(nameLatin: string): { compound: number; destiny: number; isMaster: boolean } {
  const letters = nameLatin.toUpperCase().replace(/[^A-Z]/g, '').split('');
  const compound = letters.reduce((acc, ch) => acc + (CHALDEAN_TABLE[ch] ?? 0), 0);
  const { destinyNumber, isMasterNumber } = reduceChaldeanWithMaster(compound);
  return { compound, destiny: destinyNumber, isMaster: isMasterNumber };
}

function matchesTraditionExplicit(name: NameRecord, tradition: string): boolean {
  const q = tradition.trim().toLowerCase();
  const hay = `${name.etymologyRoot || ''} ${name.scripturalCitation || ''} ${name.cultural_context || ''} ${name.meaning || ''}`.toLowerCase();
  if (q === 'tamil') return /(tamil|sangam|dravidian)/i.test(hay);
  if (q === 'south' || q === 'south indian') return /(tamil|sangam|dravidian|south|telugu|kannada|malayalam|kaveri)/i.test(hay);
  if (q === 'marathi') return /(maharashtra|marathi)/i.test(hay);
  if (q === 'gujarati') return /gujarat/i.test(hay);
  if (q === 'sanskrit' || q === 'vedic') return name.classification !== 'Modern' || Boolean(name.etymologyRoot);
  return hay.includes(q);
}

export function queryNamesDb(input: QueryNamesDbInput): QueryNamesDbOutput {
  const limit = Math.min(Math.max(1, input.limit ?? 12), 30);

  const rawPadaList = Array.isArray(input.nakshatraPadaSyllable)
    ? input.nakshatraPadaSyllable
    : input.nakshatraPadaSyllable
    ? [input.nakshatraPadaSyllable]
    : [];
  const padaPrefixes = rawPadaList.flatMap(expandSyllablePrefixes);
  const rashiPrefixes = (input.rashiFallbackLetters || []).flatMap(expandSyllablePrefixes);

  // Stage 1: Apply non-syllable core filters (gender, destiny, maxSyllables, phonetics)
  const coreFiltered = NAMES_DB.filter((n) => {
    if (input.gender && input.gender !== 'Any') {
      if (input.gender === 'Unisex') {
        if (n.gender !== 'Unisex') return false;
      } else if (n.gender !== input.gender && n.gender !== 'Unisex') {
        return false;
      }
    }

    if (typeof input.chaldeanDestinyNumber === 'number') {
      const { destiny } = getLiveChaldeanForName(n.name_latin);
      if (destiny !== input.chaldeanDestinyNumber) return false;
    }

    const phonetics = analyzePhonetics(n.name_latin, n.pronunciation);
    if (typeof input.maxSyllableCount === 'number' && phonetics.syllableCount > input.maxSyllableCount) {
      return false;
    }

    const flags = input.phoneticFlags;
    if (flags) {
      if (flags.excludeRetroflexClusters && phonetics.hasRetroflexCluster) return false;
      if (flags.requireRetroflexClusters && !phonetics.hasRetroflexCluster) return false;
      if (flags.requireVowelEnding && !phonetics.endsWithVowel) return false;
      if (flags.nriFriendlyOnly && !(n.nriFriendly === true || n.nri_friendliness === 'Excellent')) {
        return false;
      }
    }

    return true;
  });

  // Stage 2: Regional tradition filter (explicit metadata first, honest Sanskrit pan-Indian fallback)
  let traditionMatchMode: QueryNamesDbOutput['traditionMatchMode'] = 'exact_metadata';
  let traditionPool = coreFiltered;
  let traditionNote: string | null = null;

  if (input.regionalTradition && input.regionalTradition.trim()) {
    const reqTrad = input.regionalTradition.trim();
    const explicitMatches = coreFiltered.filter((n) => matchesTraditionExplicit(n, reqTrad));
    if (explicitMatches.length > 0) {
      traditionPool = explicitMatches;
    } else {
      traditionMatchMode = 'sanskrit_pan_indian_fallback';
      traditionPool = coreFiltered;
      traditionNote = `Catalog entries shown are curated Sanskrit/Vedic names compatible with ${reqTrad} naming preferences (explicit ${reqTrad}-only regional corpus tags returned 0 matches for these constraints).`;
    }
  } else if (coreFiltered.length === 0) {
    traditionMatchMode = 'none';
  }

  // Stage 3: Syllable priority ranking (exact Pada syllable > coarse root > Rashi fallback letters)
  const seen = new Set<string>();
  const scored: Array<{ record: NameRecord; scope: CuratedNameMatch['matchScope']; tier: number }> = [];

  const pushMatches = (
    items: NameRecord[],
    scope: CuratedNameMatch['matchScope'],
    tier: number
  ) => {
    for (const r of items) {
      const key = r.name_latin.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      scored.push({ record: r, scope, tier });
    }
  };

  if (padaPrefixes.length > 0) {
    const exactPada = traditionPool.filter((n) =>
      padaPrefixes.some((p) => n.name_latin.toLowerCase().startsWith(p))
    );
    pushMatches(exactPada, 'exact_pada_syllable', 1);
  }

  if (rashiPrefixes.length > 0 && (padaPrefixes.length === 0 || scored.length < limit)) {
    const rashiMatches = traditionPool.filter((n) => {
      const nLow = n.name_latin.toLowerCase();
      const sRoot = (n.syllable_root || '').toLowerCase();
      return rashiPrefixes.some((p) => nLow.startsWith(p) || sRoot === p);
    });
    pushMatches(rashiMatches, 'rashi_fallback_letter', 2);
  }

  if (padaPrefixes.length > 0 && scored.length === 0) {
    const coarseRoots = Array.from(
      new Set(
        rawPadaList
          .map((s) => {
            const low = s.trim().toLowerCase();
            if (/^(chh|ch|gh|bh|dh|ph|kh|sh|th)/.test(low)) return low.slice(0, 2);
            return low.slice(0, 1);
          })
          .filter(Boolean)
      )
    );
    if (coarseRoots.length > 0) {
      const rootMatches = traditionPool.filter(
        (n) => coarseRoots.includes((n.syllable_root || '').toLowerCase())
      );
      pushMatches(rootMatches, 'coarse_syllable_root', 3);
    }
  }

  if (padaPrefixes.length === 0 && rashiPrefixes.length === 0) {
    pushMatches(traditionPool, 'catalog_filter', 1);
  }

  // Sort within tier: indexable verified records first, then higher popularity
  scored.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    const idxDiff = Number(isNameIndexable(b.record.id)) - Number(isNameIndexable(a.record.id));
    if (idxDiff !== 0) return idxDiff;
    return (b.record.modernPopularityScore ?? 0) - (a.record.modernPopularityScore ?? 0);
  });

  let syllableMatchNote: string | null = null;
  if (padaPrefixes.length > 0 && !scored.some((s) => s.scope === 'exact_pada_syllable')) {
    syllableMatchNote = scored.length > 0
      ? `No exact '${rawPadaList.join('/')}' prefix found in curated catalog; showing ${scored[0].scope === 'coarse_syllable_root' ? 'matching consonant root' : 'Rashi fallback'} alternatives.`
      : `No names found matching '${rawPadaList.join('/')}' with the selected filters.`;
  }

  const results: CuratedNameMatch[] = scored.slice(0, limit).map(({ record, scope }) => {
    const chaldean = getLiveChaldeanForName(record.name_latin);
    return {
      id: record.id,
      name: record.name_latin,
      nativeDevanagari: record.name_native,
      gender: record.gender,
      meaning: record.meaning,
      rashi: record.rashi,
      nakshatra: record.nakshatra ?? null,
      pada: record.pada ?? null,
      syllableRoot: record.syllable_root,
      etymologyRoot: record.etymologyRoot ?? null,
      scripturalCitation: record.scripturalCitation ?? null,
      pronunciation: record.pronunciation ?? null,
      nriFriendliness: record.nri_friendliness ?? null,
      chaldeanCompound: chaldean.compound,
      chaldeanDestinyNumber: chaldean.destiny,
      isMasterDestiny: chaldean.isMaster,
      phoneticFlags: analyzePhonetics(record.name_latin, record.pronunciation),
      matchScope: scope,
      traditionNote,
      url: isNameIndexable(record.id) ? `/en/name/${record.id}` : null,
    };
  });

  if (scored.length === 0) {
    traditionMatchMode = 'none';
  }

  return {
    totalMatched: scored.length,
    returnedCount: results.length,
    traditionMatchMode,
    syllableMatchNote,
    results,
  };
}

export const QUERY_NAMES_DB_SCHEMA = {
  type: 'function',
  function: {
    name: 'query_names_db',
    description:
      'Search and filter Naamakaran’s curated Sanskrit & Vedic baby name catalog by Nakshatra Pada syllables, Rashi fallback letters, gender, Chaldean Destiny Number (including Master Numbers 11, 22, 33), syllable count, phonetic cluster/vowel flags, and regional tradition.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        nakshatraPadaSyllable: {
          type: 'array',
          items: { type: 'string' },
          description: 'Primary Nakshatra Pada starting syllable(s), e.g. ["Chu"] or ["Chu", "Che"] when on a ±1° cusp.',
        },
        rashiFallbackLetters: {
          type: 'array',
          items: { type: 'string' },
          description: 'Broader Moon Rashi starting letters/syllables used as astrological fallback.',
        },
        gender: {
          type: 'string',
          enum: ['Boy', 'Girl', 'Unisex', 'Any'],
          description: 'Target baby gender filter.',
        },
        chaldeanDestinyNumber: {
          type: 'integer',
          enum: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33],
          description: 'Filter names matching a specific Chaldean Destiny Number (1–9, 11, 22, 33).',
        },
        maxSyllableCount: {
          type: 'integer',
          minimum: 1,
          maximum: 6,
          description: 'Maximum number of spoken syllables (e.g. 2 or 3 for NRI ease).',
        },
        phoneticFlags: {
          type: 'object',
          additionalProperties: false,
          properties: {
            excludeRetroflexClusters: {
              type: 'boolean',
              description: 'Exclude aspirated/retroflex clusters (Th, Dh, Bh, Sh) for easier international pronunciation.',
            },
            requireRetroflexClusters: {
              type: 'boolean',
              description: 'Include only names with Th, Dh, Bh, or Sh consonant clusters.',
            },
            requireVowelEnding: {
              type: 'boolean',
              description: 'Require names ending in a vowel (a, e, i, o, u).',
            },
            nriFriendlyOnly: {
              type: 'boolean',
              description: 'Require names rated NRI-friendly / global-compatible in the curated database.',
            },
          },
        },
        regionalTradition: {
          type: 'string',
          description: 'Regional or scriptural tradition hint (Sanskrit, Tamil, Telugu, Kannada, Malayalam, Marathi, Gujarati, etc.).',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 30,
          description: 'Maximum results to return (default 12, max 30).',
        },
      },
    },
  },
} as const;
