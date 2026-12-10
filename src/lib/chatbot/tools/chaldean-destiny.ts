/**
 * Tool: calculate_full_name_destiny
 * Pure TypeScript Chaldean Destiny Number calculator for full names (`First + Surname`).
 * Preserves Master Numbers 11, 22, and 33 per standard Chaldean numerology rules.
 */

import { CHALDEAN_TABLE } from '@/lib/astro';
import { COMPOUND_MEANINGS, GOVERNING_PLANETS } from '@/lib/numerology';

export interface CalculateFullNameDestinyInput {
  fullName?: string;
  firstName?: string;
  surname?: string;
}

export interface WordDestinyBreakdown {
  word: string;
  compoundNumber: number;
  letterBreakdown: Array<{ letter: string; value: number; isVowel: boolean }>;
}

export interface CalculateFullNameDestinyOutput {
  fullName: string;
  normalizedLetters: string;
  compoundNumber: number;
  destinyNumber: number;
  reducedSingleDigit: number;
  isMasterNumber: boolean;
  masterNumberLabel: string | null;
  governingPlanet: string;
  traits: string;
  compoundMeaning: string;
  letterBreakdown: Array<{ letter: string; value: number; isVowel: boolean }>;
  wordBreakdown: WordDestinyBreakdown[];
}

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

const MASTER_NUMBER_INFO: Record<number, { label: string; planet: string; traits: string }> = {
  11: {
    label: 'Master Number 11',
    planet: 'Moon / Sun harmonic (higher octave of 2)',
    traits: 'Heightened intuition, spiritual insight, diplomacy, inspirational leadership',
  },
  22: {
    label: 'Master Number 22',
    planet: 'Rahu / Moon harmonic (higher octave of 4)',
    traits: 'Master builder energy, practical vision, disciplined execution at scale',
  },
  33: {
    label: 'Master Number 33',
    planet: 'Venus / Jupiter harmonic (higher octave of 6)',
    traits: 'Master teacher energy, compassion, service, nurturing creative responsibility',
  },
};

export function reduceChaldeanWithMaster(sum: number): {
  destinyNumber: number;
  reducedSingleDigit: number;
  isMasterNumber: boolean;
} {
  if (sum <= 0) {
    return { destinyNumber: 0, reducedSingleDigit: 0, isMasterNumber: false };
  }

  let current = sum;
  while (current > 9 && current !== 11 && current !== 22 && current !== 33) {
    current = String(current)
      .split('')
      .reduce((acc, d) => acc + Number(d), 0);
  }

  const isMasterNumber = current === 11 || current === 22 || current === 33;
  let reducedSingleDigit = current;
  while (reducedSingleDigit > 9) {
    reducedSingleDigit = String(reducedSingleDigit)
      .split('')
      .reduce((acc, d) => acc + Number(d), 0);
  }

  return { destinyNumber: current, reducedSingleDigit, isMasterNumber };
}

export function calculateFullNameDestiny(
  input: CalculateFullNameDestinyInput
): CalculateFullNameDestinyOutput {
  const combined = input.fullName?.trim()
    ? input.fullName.trim()
    : [input.firstName?.trim(), input.surname?.trim()].filter(Boolean).join(' ');

  if (!combined) {
    throw new Error('calculateFullNameDestiny requires `fullName` or `firstName`/`surname`.');
  }

  const wordsRaw = combined
    .replace(/[^a-zA-Z\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (wordsRaw.length === 0) {
    throw new Error('Name must contain at least one ASCII A–Z letter for Chaldean mapping.');
  }

  const wordBreakdown: WordDestinyBreakdown[] = wordsRaw.map((word) => {
    const letters = word
      .toUpperCase()
      .split('')
      .map((letter) => ({
        letter,
        value: CHALDEAN_TABLE[letter] ?? 0,
        isVowel: VOWELS.has(letter),
      }))
      .filter((x) => x.value > 0);

    const compoundNumber = letters.reduce((acc, item) => acc + item.value, 0);
    return { word, compoundNumber, letterBreakdown: letters };
  });

  const letterBreakdown = wordBreakdown.flatMap((w) => w.letterBreakdown);
  const compoundNumber = letterBreakdown.reduce((acc, item) => acc + item.value, 0);
  const normalizedLetters = letterBreakdown.map((l) => l.letter).join('');
  const { destinyNumber, reducedSingleDigit, isMasterNumber } = reduceChaldeanWithMaster(compoundNumber);

  const masterMeta = MASTER_NUMBER_INFO[destinyNumber];
  const basePlanetMeta = GOVERNING_PLANETS[reducedSingleDigit] ?? {
    planet: 'Cosmos',
    trait: 'Balanced vibrational harmony',
  };

  const compoundMeaning =
    COMPOUND_MEANINGS[compoundNumber] ||
    (isMasterNumber
      ? `${masterMeta.label} — ${masterMeta.traits}.`
      : `Compound Chaldean number ${compoundNumber} reducing to ${reducedSingleDigit} (${basePlanetMeta.planet}).`);

  return {
    fullName: wordsRaw.join(' '),
    normalizedLetters,
    compoundNumber,
    destinyNumber,
    reducedSingleDigit,
    isMasterNumber,
    masterNumberLabel: masterMeta ? masterMeta.label : null,
    governingPlanet: masterMeta ? masterMeta.planet : basePlanetMeta.planet,
    traits: masterMeta ? masterMeta.traits : basePlanetMeta.trait,
    compoundMeaning,
    letterBreakdown,
    wordBreakdown,
  };
}

export const CALCULATE_FULL_NAME_DESTINY_SCHEMA = {
  type: 'function',
  function: {
    name: 'calculate_full_name_destiny',
    description:
      'Compute exact Chaldean Destiny Number (preserving Master Numbers 11, 22, 33), compound number, and letter-by-letter breakdown for a first name or full name (First + Surname).',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        fullName: {
          type: 'string',
          description: 'Full name string to evaluate, e.g. "Aarav Sharma" or "Riya".',
        },
        firstName: {
          type: 'string',
          description: 'Optional child first name if passing surname separately.',
        },
        surname: {
          type: 'string',
          description: 'Optional family surname to combine with firstName.',
        },
      },
    },
  },
} as const;
