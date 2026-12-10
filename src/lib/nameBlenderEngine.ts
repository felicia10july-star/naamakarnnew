/**
 * Name Blender & Parent Combiner Algorithmic Engine
 * Performs portmanteau blending, phonetic harmonization, contribution tracking,
 * dictionary validation, and Chaldean numerology scoring.
 */

import { CURATED_BLENDER_NAMES, BLENDER_NAMES_LOOKUP, BlenderNameRecord } from './name-blender-data';
import { NAMES_DB, NameRecord } from './names-db';

export type LetterOrigin = 'father' | 'mother' | 'both' | 'harmonic';

export interface LetterBreakdown {
  letter: string;
  origin: LetterOrigin;
}

export interface BlendedNameResult {
  id: string;
  name: string;
  name_native: string;
  gender: 'Boy' | 'Girl' | 'Unisex';
  meaning: string;
  origin: string;
  pronunciation: string;
  fatherPercent: number;
  motherPercent: number;
  blendScore: number;
  letterBreakdown: LetterBreakdown[];
  isVerified: boolean; // Verified meaningful name in curated dictionary
  blendType: 'Portmanteau (Dad+Mom)' | 'Portmanteau (Mom+Dad)' | 'Phonetic Blend' | 'Harmonic Combination' | 'Dictionary Match';
  chaldeanDestiny: number;
  chaldeanMeaning: string;
  syllableRoot?: string;
  rashi?: string;
}

export interface BlenderFilterOptions {
  gender?: 'all' | 'boy' | 'girl' | 'unisex';
  religion?: 'all' | 'Hindu' | 'Sanskrit' | 'Muslim' | 'Sikh' | 'Christian' | 'Modern' | 'Global';
  startingLetter?: string;
  onlyVerified?: boolean;
  searchQuery?: string;
  sortBy?: 'score' | 'balance' | 'alpha' | 'length';
}

// Chaldean Numerology Mapping
const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

const DESTINY_DESCRIPTIONS: Record<number, string> = {
  1: 'Pioneering leader, strong will & radiant energy',
  2: 'Diplomatic, harmonious, gentle & empathetic',
  3: 'Creative expression, joy, charm & optimism',
  4: 'Disciplined, stable, dedicated & reliable foundation',
  5: 'Versatile, adventurous, quick-witted & adaptable',
  6: 'Loving, nurturing, responsible & protective',
  7: 'Spiritual seeker, analytical wisdom & intuition',
  8: 'Ambitious, visionary, abundance & inner power',
  9: 'Compassionate, universal love, humanitarian spirit',
  11: 'Master intuitive, spiritual illumination & insight',
  22: 'Master builder, transforms dreams into reality',
  33: 'Master teacher, selfless love & compassionate guide',
};

/**
 * Calculates the Chaldean destiny number and meaning
 */
export function calculateChaldean(name: string): { destiny: number; meaning: string } {
  const letters = name.toUpperCase().replace(/[^A-Z]/g, '').split('');
  const sum = letters.reduce((acc, l) => acc + (CHALDEAN_MAP[l] ?? 0), 0);
  let n = sum;
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) {
    n = String(n).split('').reduce((a, d) => a + parseInt(d, 10), 0);
  }
  const destiny = n || 1;
  const meaning = DESTINY_DESCRIPTIONS[destiny] ?? 'Harmonious destiny vibration';
  return { destiny, meaning };
}

/**
 * Normalizes input name string: trims, removes symbols, title cases
 */
export function formatParentName(raw: string): string {
  if (!raw) return '';
  const cleaned = raw.trim().replace(/[^a-zA-Z\s]/g, '');
  if (!cleaned) return '';
  return cleaned
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Checks if a character is a vowel
 */
function isVowel(c: string): boolean {
  return /^[aeiouy]$/i.test(c);
}

/**
 * Smooths awkward consonant or vowel clusters in generated words
 */
function smoothPhonetics(name: string): string {
  let s = name.toLowerCase();

  // Remove identical triple letters (e.g. "aaah" -> "aah", "jjj" -> "j")
  s = s.replace(/(.)\1{2,}/g, '$1$1');

  // Avoid awkward duplicate consonants that don't occur in Indian names
  s = s.replace(/([bcdfghjklmnpqrstvwxyz])\1+/g, (match, p1) => {
    // allow 'll', 'nn', 'mm', 'tt', 'ss', 'ee', 'oo'
    if (['l', 'n', 'm', 't', 's', 'r'].includes(p1)) {
      return p1 + p1;
    }
    return p1;
  });

  // Smooth awkward combos like "iyh", "uyh", "q", "x"
  s = s.replace(/iyh/g, 'ih').replace(/uyh/g, 'uh');

  // Capitalize first letter
  if (s.length === 0) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Detailed letter-by-letter analysis of name contribution from parents
 */
export function analyzeLetterBreakdown(
  blendedName: string,
  fatherName: string,
  motherName: string
): {
  breakdown: LetterBreakdown[];
  fatherPercent: number;
  motherPercent: number;
  blendScore: number;
} {
  const bLower = blendedName.toLowerCase();
  const fLower = fatherName.toLowerCase();
  const mLower = motherName.toLowerCase();

  const fLetterSet = new Set(fLower.replace(/[^a-z]/g, '').split(''));
  const mLetterSet = new Set(mLower.replace(/[^a-z]/g, '').split(''));

  let fatherWeight = 0;
  let motherWeight = 0;
  const breakdown: LetterBreakdown[] = [];

  for (let i = 0; i < blendedName.length; i++) {
    const char = blendedName[i];
    const cLower = char.toLowerCase();
    if (!/[a-z]/i.test(cLower)) {
      breakdown.push({ letter: char, origin: 'harmonic' });
      continue;
    }

    const inFather = fLetterSet.has(cLower);
    const inMother = mLetterSet.has(cLower);

    if (inFather && inMother) {
      breakdown.push({ letter: char, origin: 'both' });
      fatherWeight += 0.5;
      motherWeight += 0.5;
    } else if (inFather) {
      breakdown.push({ letter: char, origin: 'father' });
      fatherWeight += 1;
    } else if (inMother) {
      breakdown.push({ letter: char, origin: 'mother' });
      motherWeight += 1;
    } else {
      breakdown.push({ letter: char, origin: 'harmonic' });
      // Harmonic transition letter
      fatherWeight += 0.2;
      motherWeight += 0.2;
    }
  }

  const total = Math.max(fatherWeight + motherWeight, 1);
  let fatherPercent = Math.round((fatherWeight / total) * 100);
  let motherPercent = 100 - fatherPercent;

  // Calculate balance penalty / score
  const balance = 100 - Math.abs(fatherPercent - motherPercent); // 100 is 50/50, 0 is 100/0

  // Calculate overall composite blend score (0 to 100)
  // Considers balance (40%), letter coverage from both parents (40%), and length bonus (20%)
  const lettersCovered = breakdown.filter((b) => b.origin !== 'harmonic').length;
  const coveragePercent = Math.round((lettersCovered / Math.max(blendedName.length, 1)) * 100);
  const blendScore = Math.min(
    100,
    Math.round(balance * 0.45 + coveragePercent * 0.45 + (blendedName.length >= 3 && blendedName.length <= 7 ? 10 : 5))
  );

  return {
    breakdown,
    fatherPercent,
    motherPercent,
    blendScore,
  };
}

/**
 * Fast lookup from NAMES_DB to enrich results
 */
const NAMES_DB_MAP: Map<string, NameRecord> = new Map(
  NAMES_DB.map((entry) => [entry.name_latin.toLowerCase(), entry])
);

/**
 * Finds a verified dictionary match for a name (either exact or close case-insensitive)
 */
function findDictionaryEntry(name: string): {
  meaning?: string;
  name_native?: string;
  origin?: string;
  gender?: 'Boy' | 'Girl' | 'Unisex';
  pronunciation?: string;
  syllableRoot?: string;
  rashi?: string;
} | null {
  const key = name.toLowerCase();

  // 1. Check curated blender database
  if (BLENDER_NAMES_LOOKUP.has(key)) {
    const rec = BLENDER_NAMES_LOOKUP.get(key)!;
    return {
      meaning: rec.meaning,
      name_native: rec.name_native || name,
      origin: rec.origin,
      gender: rec.gender,
      pronunciation: rec.pronunciation || name,
      syllableRoot: rec.syllable_root,
      rashi: rec.rashi,
    };
  }

  // 2. Check main NAMES_DB
  if (NAMES_DB_MAP.has(key)) {
    const rec = NAMES_DB_MAP.get(key)!;
    return {
      meaning: rec.meaning,
      name_native: rec.name_native,
      origin: rec.classification === 'Mythological' ? 'Hindu' : 'Sanskrit',
      gender: rec.gender,
      pronunciation: rec.pronunciation || name,
      syllableRoot: rec.syllable_root,
      rashi: rec.rashi,
    };
  }

  return null;
}

/**
 * Generates algorithmic name candidates from Father and Mother names
 */
export function blendParentNames(
  rawFather: string,
  rawMother: string,
  options: BlenderFilterOptions = {}
): BlendedNameResult[] {
  const father = formatParentName(rawFather);
  const mother = formatParentName(rawMother);

  if (!father || !mother) {
    return [];
  }

  const f = father.toLowerCase().replace(/[^a-z]/g, '');
  const m = mother.toLowerCase().replace(/[^a-z]/g, '');

  if (f.length === 0 || m.length === 0) {
    return [];
  }

  const candidateMap: Map<string, {
    name: string;
    blendType: BlendedNameResult['blendType'];
    preferenceWeight: number;
  }> = new Map();

  function addCandidate(rawName: string, blendType: BlendedNameResult['blendType'], weight = 1) {
    const smoothed = smoothPhonetics(rawName);
    if (!smoothed || smoothed.length < 3 || smoothed.length > 10) return;
    const key = smoothed.toLowerCase();

    if (!candidateMap.has(key)) {
      candidateMap.set(key, { name: smoothed, blendType, preferenceWeight: weight });
    } else {
      const existing = candidateMap.get(key)!;
      existing.preferenceWeight = Math.max(existing.preferenceWeight, weight);
    }
  }

  // -------------------------------------------------------------
  // 1. Portmanteau: Father Prefix + Mother Suffix
  // -------------------------------------------------------------
  for (let i = 1; i <= Math.min(f.length, 5); i++) {
    const fPrefix = f.substring(0, i);
    for (let j = Math.max(0, m.length - 5); j < m.length; j++) {
      const mSuffix = m.substring(j);
      if (fPrefix.length + mSuffix.length >= 3 && fPrefix.length + mSuffix.length <= 9) {
        addCandidate(fPrefix + mSuffix, 'Portmanteau (Dad+Mom)', 1.2);
      }
    }
  }

  // -------------------------------------------------------------
  // 2. Portmanteau: Mother Prefix + Father Suffix
  // -------------------------------------------------------------
  for (let i = 1; i <= Math.min(m.length, 5); i++) {
    const mPrefix = m.substring(0, i);
    for (let j = Math.max(0, f.length - 5); j < f.length; j++) {
      const fSuffix = f.substring(j);
      if (mPrefix.length + fSuffix.length >= 3 && mPrefix.length + fSuffix.length <= 9) {
        addCandidate(mPrefix + fSuffix, 'Portmanteau (Mom+Dad)', 1.2);
      }
    }
  }

  // -------------------------------------------------------------
  // 3. Syllable Harmonization with Popular Indian/Modern Suffixes & Prefixes
  // (e.g. -aan, -sh, -ika, -ansh, -vi, -it, -ya, -av, -in, -ar)
  // -------------------------------------------------------------
  const fSub2 = f.substring(0, Math.min(f.length, 3));
  const mSub2 = m.substring(0, Math.min(m.length, 3));

  const popularHarmonizers = [
    { s: 'aan', g: 'Boy' },
    { s: 'ansh', g: 'Boy' },
    { s: 'ar', g: 'Boy' },
    { s: 'av', g: 'Boy' },
    { s: 'it', g: 'Boy' },
    { s: 'ik', g: 'Boy' },
    { s: 'veer', g: 'Boy' },
    { s: 'esh', g: 'Boy' },
    { s: 'ya', g: 'Girl' },
    { s: 'ika', g: 'Girl' },
    { s: 'vi', g: 'Girl' },
    { s: 'ani', g: 'Girl' },
    { s: 'ita', g: 'Girl' },
    { s: 'ina', g: 'Girl' },
    { s: 'isha', g: 'Girl' },
    { s: 'shi', g: 'Girl' },
    { s: 'an', g: 'Unisex' },
    { s: 'el', g: 'Unisex' },
  ];

  // Interleave dad + mom core stems + harmonizers
  const stem1 = fSub2 + mSub2.charAt(0);
  const stem2 = mSub2 + fSub2.charAt(0);

  popularHarmonizers.forEach(({ s }) => {
    addCandidate(stem1 + s, 'Harmonic Combination', 1.0);
    addCandidate(stem2 + s, 'Harmonic Combination', 1.0);
  });

  // -------------------------------------------------------------
  // 4. Substring Interleaving & Phonetic Blends
  // -------------------------------------------------------------
  const minLen = Math.min(f.length, m.length);
  let interleaved = '';
  for (let k = 0; k < minLen; k++) {
    interleaved += f[k] + m[k];
  }
  if (interleaved.length >= 3) {
    addCandidate(interleaved.substring(0, 5), 'Phonetic Blend', 0.9);
    addCandidate(interleaved.substring(0, 6), 'Phonetic Blend', 0.9);
  }

  // -------------------------------------------------------------
  // 5. Scan Curated Dictionaries for Names Containing Substrings or Phonetics
  // of Both Parents (Dictionary Validated Blends)
  // -------------------------------------------------------------
  const allCuratedList = [...CURATED_BLENDER_NAMES];
  const fLetters = new Set(f.split(''));
  const mLetters = new Set(m.split(''));

  for (const item of allCuratedList) {
    const cName = item.name.toLowerCase();
    // Check if name has letters from both father and mother
    let fMatchCount = 0;
    let mMatchCount = 0;

    for (let c of cName) {
      if (fLetters.has(c)) fMatchCount++;
      if (mLetters.has(c)) mMatchCount++;
    }

    const hasSignificantPresence =
      (fMatchCount >= 2 && mMatchCount >= 2) ||
      (cName.startsWith(f.substring(0, 2)) && cName.includes(m.substring(0, 2))) ||
      (cName.startsWith(m.substring(0, 2)) && cName.includes(f.substring(0, 2))) ||
      (cName.includes(f.substring(0, 2)) && cName.includes(m.slice(-2))) ||
      (cName.includes(m.substring(0, 2)) && cName.includes(f.slice(-2)));

    if (hasSignificantPresence) {
      addCandidate(item.name, 'Dictionary Match', 2.0);
    }
  }

  // -------------------------------------------------------------
  // 6. Build Final Enriched Results
  // -------------------------------------------------------------
  const results: BlendedNameResult[] = [];
  let idCounter = 1;

  for (const [key, candidate] of candidateMap.entries()) {
    const name = candidate.name;
    const { breakdown, fatherPercent, motherPercent, blendScore } = analyzeLetterBreakdown(
      name,
      father,
      mother
    );

    // Skip if completely one-sided (less than 15% from either parent, unless it's a famous dictionary blend)
    const dictInfo = findDictionaryEntry(name);
    const isVerified = dictInfo !== null;

    if (!isVerified && (fatherPercent < 18 || motherPercent < 18)) {
      continue;
    }

    const chaldean = calculateChaldean(name);

    // Determine Gender
    let gender: 'Boy' | 'Girl' | 'Unisex' = 'Unisex';
    if (dictInfo?.gender) {
      gender = dictInfo.gender;
    } else {
      // Heuristic for Indian/Global names:
      // Ends in 'a', 'i', 'ee', 'ya', 'ka', 'ti' -> Girl
      // Ends in 'v', 'sh', 'k', 'n', 'r', 't', 'm', 'j', 'd' -> Boy
      const last2 = name.slice(-2).toLowerCase();
      const last1 = name.slice(-1).toLowerCase();
      if (['a', 'i', 'ee', 'ya', 'ka', 'ti', 'ni', 'ha', 'na', 'vi'].some((s) => name.toLowerCase().endsWith(s))) {
        gender = 'Girl';
      } else if (['v', 'sh', 'k', 'n', 'r', 't', 'm', 'j', 'd', 'p', 'b', 'l'].some((s) => name.toLowerCase().endsWith(s))) {
        gender = 'Boy';
      }
    }

    // Determine Origin
    let origin = dictInfo?.origin || 'Modern Blend';

    // Meaning
    let meaning =
      dictInfo?.meaning ||
      `A harmonious modern blend of parental names ${father} and ${mother}, embodying unity, love, and balanced family heritage.`;

    let pronunciation = dictInfo?.pronunciation || generatePhoneticSpelling(name);
    let name_native = dictInfo?.name_native || convertToDevanagariEstimate(name);

    // Boost verified names score slightly
    const adjustedScore = Math.min(
      100,
      Math.round(blendScore * candidate.preferenceWeight * (isVerified ? 1.15 : 1.0))
    );

    results.push({
      id: `blend-${idCounter++}-${key}`,
      name,
      name_native,
      gender,
      meaning,
      origin,
      pronunciation,
      fatherPercent,
      motherPercent,
      blendScore: adjustedScore,
      letterBreakdown: breakdown,
      isVerified,
      blendType: isVerified ? 'Dictionary Match' : candidate.blendType,
      chaldeanDestiny: chaldean.destiny,
      chaldeanMeaning: chaldean.meaning,
      syllableRoot: dictInfo?.syllableRoot,
      rashi: dictInfo?.rashi,
    });
  }

  // -------------------------------------------------------------
  // 7. Apply Filters & Sorting
  // -------------------------------------------------------------
  let filtered = results;

  // Gender filter
  if (options.gender && options.gender !== 'all') {
    const target = options.gender.toLowerCase();
    filtered = filtered.filter((r) => r.gender.toLowerCase() === target || r.gender === 'Unisex');
  }

  // Religion / Cultural origin filter
  if (options.religion && options.religion !== 'all') {
    const target = options.religion.toLowerCase();
    filtered = filtered.filter((r) => r.origin.toLowerCase().includes(target));
  }

  // Starting letter filter
  if (options.startingLetter && options.startingLetter !== 'all') {
    const target = options.startingLetter.toUpperCase();
    filtered = filtered.filter((r) => r.name.toUpperCase().startsWith(target));
  }

  // Only verified filter
  if (options.onlyVerified) {
    filtered = filtered.filter((r) => r.isVerified);
  }

  // Search query
  if (options.searchQuery && options.searchQuery.trim()) {
    const q = options.searchQuery.toLowerCase().trim();
    filtered = filtered.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.meaning.toLowerCase().includes(q) ||
        r.origin.toLowerCase().includes(q)
    );
  }

  // Sort
  const sortBy = options.sortBy || 'score';
  filtered.sort((a, b) => {
    if (sortBy === 'score') {
      if (b.blendScore !== a.blendScore) {
        return b.blendScore - a.blendScore;
      }
      const balA = 100 - Math.abs(a.fatherPercent - a.motherPercent);
      const balB = 100 - Math.abs(b.fatherPercent - b.motherPercent);
      if (balB !== balA) {
        return balB - balA;
      }
      if (a.isVerified !== b.isVerified) {
        return a.isVerified ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'balance') {
      const balA = 100 - Math.abs(a.fatherPercent - a.motherPercent);
      const balB = 100 - Math.abs(b.fatherPercent - b.motherPercent);
      if (balB !== balA) {
        return balB - balA;
      }
      return b.blendScore - a.blendScore;
    }
    if (sortBy === 'alpha') {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'length') {
      return a.name.length - b.name.length;
    }
    return 0;
  });

  return filtered;
}

/**
 * Phonetic helper to create friendly pronunciation strings
 */
function generatePhoneticSpelling(name: string): string {
  if (!name) return '';
  const s = name.toUpperCase();
  if (s.length <= 4) return s;
  return s.substring(0, 3) + '-' + s.substring(3);
}

/**
 * Heuristic Devanagari transliteration approximation for purely generated blends
 */
function convertToDevanagariEstimate(name: string): string {
  const map: Record<string, string> = {
    a: 'अ', aa: 'आ', i: 'इ', ee: 'ई', u: 'उ', oo: 'ऊ', e: 'ए', ai: 'ऐ', o: 'ओ', au: 'औ',
    k: 'क', kh: 'ख', g: 'ग', gh: 'घ', ch: 'च', chh: 'छ', j: 'ज', jh: 'झ',
    t: 'त', th: 'थ', d: 'द', dh: 'ध', n: 'न', p: 'प', ph: 'फ', f: 'फ़',
    b: 'ब', bh: 'भ', m: 'म', y: 'य', r: 'र', l: 'ल', v: 'व', w: 'व',
    s: 'स', sh: 'श', h: 'ह', z: 'ज़',
  };

  let latin = name.toLowerCase();
  let result = '';
  let i = 0;

  while (i < latin.length) {
    if (i + 2 <= latin.length && map[latin.substring(i, i + 3)]) {
      result += map[latin.substring(i, i + 3)];
      i += 3;
    } else if (i + 1 <= latin.length && map[latin.substring(i, i + 2)]) {
      result += map[latin.substring(i, i + 2)];
      i += 2;
    } else if (map[latin[i]]) {
      result += map[latin[i]];
      i++;
    } else {
      result += latin[i];
      i++;
    }
  }

  return result || name;
}
