/**
 * Tool: blend_parent_names
 * Pure TypeScript wrapper over Naamakaran's existing `combineParentsNames` visualizer engine,
 * cross-checking blended names against Nakshatra syllables, Rashi fallback letters, and
 * Chaldean Destiny Numbers (preserving Master Numbers 11, 22, 33).
 */

import {
  CombinedNameResult,
  SupportedLocale,
  combineParentsNames,
} from '@/tools/combine-parents-names/nameCombinerEngine';
import { NAMES_DB } from '@/lib/names-db';
import { isNameIndexable } from '@/lib/seo/indexing';
import { calculateFullNameDestiny } from './chaldean-destiny';
import { PhoneticAnalysis, analyzePhonetics } from './query-names';

export interface BlendParentNamesInput {
  fatherName: string;
  motherName: string;
  gender?: 'boy' | 'girl' | 'unisex' | 'any';
  locale?: string;
  nakshatraPadaSyllables?: string[];
  rashiFallbackLetters?: string[];
  preferredDestinyNumbers?: number[];
  maxSyllableCount?: number;
  limit?: number;
}

export interface RankedBlendedSuggestion {
  id: string;
  name: string;
  nativeScript: string;
  devanagari: string;
  gender: 'boy' | 'girl' | 'unisex';
  meaning: string;
  origin: string;
  pronunciation: string;
  blendScore: number;
  combinedRankScore: number;
  matchType: CombinedNameResult['matchType'];
  fatherContributionPercent: number;
  motherContributionPercent: number;
  letters: CombinedNameResult['letters'];
  chaldeanCompound: number;
  chaldeanDestinyNumber: number;
  isMasterDestiny: boolean;
  matchesNakshatraSyllable: boolean;
  matchedSyllable: string | null;
  matchesRashiFallback: boolean;
  matchesPreferredDestiny: boolean;
  phoneticFlags: PhoneticAnalysis;
  curatedDbId: string | null;
  url: string | null;
}

export interface BlendParentNamesOutput {
  fatherName: string;
  motherName: string;
  totalGenerated: number;
  returnedCount: number;
  nakshatraAlignedCount: number;
  results: RankedBlendedSuggestion[];
}

const SUPPORTED_BLENDER_LOCALES = new Set<SupportedLocale>(['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu']);

function resolveBlenderLocale(locale?: string): SupportedLocale {
  const low = (locale || 'en').toLowerCase();
  if (SUPPORTED_BLENDER_LOCALES.has(low as SupportedLocale)) return low as SupportedLocale;
  if (low === 'pa' || low === 'kn' || low === 'ml') return 'hi';
  return 'en';
}

const CURATED_DB_BY_LATIN = new Map<string, (typeof NAMES_DB)[number]>();
for (const n of NAMES_DB) {
  const key = n.name_latin.toLowerCase();
  const existing = CURATED_DB_BY_LATIN.get(key);
  if (!existing || (!isNameIndexable(existing.id) && isNameIndexable(n.id))) {
    CURATED_DB_BY_LATIN.set(key, n);
  }
}

export function blendParentNames(input: BlendParentNamesInput): BlendParentNamesOutput {
  const father = (input.fatherName || '').trim();
  const mother = (input.motherName || '').trim();
  if (!father && !mother) {
    throw new Error('blendParentNames requires at least one parent name.');
  }

  const limit = Math.min(Math.max(1, input.limit ?? 10), 25);
  const safeLocale = resolveBlenderLocale(input.locale);
  const rawBlends = combineParentsNames(father, mother, safeLocale);

  const targetPadaSyls = (input.nakshatraPadaSyllables || [])
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const rashiFallbacks = (input.rashiFallbackLetters || [])
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const preferredDestinies = new Set(input.preferredDestinyNumbers || []);

  const targetGender = (input.gender || 'any').toLowerCase();

  const evaluated: RankedBlendedSuggestion[] = [];
  for (const item of rawBlends) {
    if (
      targetGender !== 'any' &&
      !(targetGender === 'unisex'
        ? item.gender === 'unisex'
        : item.gender === targetGender || item.gender === 'unisex')
    ) {
      continue;
    }

    const phonetics = analyzePhonetics(item.name, item.pronunciation);
    if (
      typeof input.maxSyllableCount === 'number' &&
      phonetics.syllableCount > input.maxSyllableCount
    ) {
      continue;
    }

    const nameLow = item.name.toLowerCase();
    const matchedSyl = targetPadaSyls.find(
      (syl) => nameLow.startsWith(syl) || (syl.length >= 2 && nameLow.startsWith(syl.slice(0, 2)))
    ) ?? null;
    const matchesNakshatraSyllable = matchedSyl !== null;
    const matchesRashiFallback = rashiFallbacks.some((r) => nameLow.startsWith(r));

    const destiny = calculateFullNameDestiny({ fullName: item.name });
    const matchesPreferredDestiny = preferredDestinies.has(destiny.destinyNumber);

    const astrologyBoost =
      (matchesNakshatraSyllable ? 30 : matchesRashiFallback ? 15 : 0) +
      (matchesPreferredDestiny ? 15 : 0);

    const dbRecord = CURATED_DB_BY_LATIN.get(nameLow);

    evaluated.push({
      id: item.id,
      name: item.name,
      nativeScript: item.nativeScript,
      devanagari: item.devanagari,
      gender: item.gender,
      meaning: item.meaning,
      origin: item.origin,
      pronunciation: item.pronunciation,
      blendScore: item.score,
      combinedRankScore: item.score + astrologyBoost,
      matchType: item.matchType,
      fatherContributionPercent: item.fatherContributionPercent,
      motherContributionPercent: item.motherContributionPercent,
      letters: item.letters,
      chaldeanCompound: destiny.compoundNumber,
      chaldeanDestinyNumber: destiny.destinyNumber,
      isMasterDestiny: destiny.isMasterNumber,
      matchesNakshatraSyllable,
      matchedSyllable: matchedSyl,
      matchesRashiFallback,
      matchesPreferredDestiny,
      phoneticFlags: phonetics,
      curatedDbId: dbRecord ? dbRecord.id : null,
      url: dbRecord && isNameIndexable(dbRecord.id) ? `/en/name/${dbRecord.id}` : null,
    });
  }

  evaluated.sort((a, b) => {
    if (b.combinedRankScore !== a.combinedRankScore) {
      return b.combinedRankScore - a.combinedRankScore;
    }
    return b.blendScore - a.blendScore;
  });

  const sliced = evaluated.slice(0, limit);
  const nakshatraAlignedCount = evaluated.filter((e) => e.matchesNakshatraSyllable).length;

  return {
    fatherName: father,
    motherName: mother,
    totalGenerated: evaluated.length,
    returnedCount: sliced.length,
    nakshatraAlignedCount,
    results: sliced,
  };
}

export const BLEND_PARENT_NAMES_SCHEMA = {
  type: 'function',
  function: {
    name: 'blend_parent_names',
    description:
      'Generate ranked baby names blending Mother + Father names using Naamakaran’s phonetic combiner, cross-checked against Nakshatra Pada syllables, Rashi fallback letters, and Chaldean Destiny scores.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['fatherName', 'motherName'],
      properties: {
        fatherName: {
          type: 'string',
          description: 'Father’s given name in Latin characters.',
        },
        motherName: {
          type: 'string',
          description: 'Mother’s given name in Latin characters.',
        },
        gender: {
          type: 'string',
          enum: ['boy', 'girl', 'unisex', 'any'],
          description: 'Optional gender filter.',
        },
        locale: {
          type: 'string',
          description: 'Optional UI language code for script display (en, hi, bn, ta, te, mr, gu).',
        },
        nakshatraPadaSyllables: {
          type: 'array',
          items: { type: 'string' },
          description: 'Nakshatra Pada syllable(s) to prioritize in ranking.',
        },
        rashiFallbackLetters: {
          type: 'array',
          items: { type: 'string' },
          description: 'Rashi fallback starting letters to prioritize after exact Pada syllables.',
        },
        preferredDestinyNumbers: {
          type: 'array',
          items: { type: 'integer' },
          description: 'Optional preferred Chaldean Destiny Numbers (1–9, 11, 22, 33).',
        },
        maxSyllableCount: {
          type: 'integer',
          minimum: 1,
          maximum: 6,
          description: 'Optional max syllable count filter.',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 25,
          description: 'Max ranked suggestions to return (default 10).',
        },
      },
    },
  },
} as const;
