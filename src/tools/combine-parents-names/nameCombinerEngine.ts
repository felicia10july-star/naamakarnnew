/**
 * Combine Parents' Names for Your Kid - Algorithmic Name Engine
 * High-performance, zero-latency client-side portmanteau & phonetic blending engine
 * with multi-script Indian language transliteration and Chaldean numerology.
 */

import { CURATED_BLENDER_NAMES, BlenderNameRecord } from '@/lib/name-blender-data';

export type LetterSource = 'father' | 'mother' | 'both' | 'harmonic';

export interface LetterContribution {
  char: string;
  source: LetterSource;
  tooltip: string;
}

export interface CombinedNameResult {
  id: string;
  name: string;
  nativeScript: string;
  devanagari: string;
  gender: 'boy' | 'girl' | 'unisex';
  meaning: string;
  origin: string;
  pronunciation: string;
  isVerified: boolean;
  score: number;
  matchType: 'direct_blend' | 'syllable_harmony' | 'phonetic_match' | 'dictionary_portmanteau';
  fatherContributionPercent: number;
  motherContributionPercent: number;
  letters: LetterContribution[];
  numerology: {
    number: number;
    meaning: string;
  };
}

export type SupportedLocale = 'en' | 'hi' | 'bn' | 'ta' | 'te' | 'mr' | 'gu';

// Transliteration / native script map helper for Indian regional scripts
const SCRIPT_CONVERTERS: Record<string, (latin: string, devanagari?: string) => string> = {
  hi: (_latin, dev) => dev || _latin,
  mr: (_latin, dev) => dev || _latin,
  bn: (latin, dev) => latinToBengali(latin, dev),
  ta: (latin, dev) => latinToTamil(latin, dev),
  te: (latin, dev) => latinToTelugu(latin, dev),
  gu: (latin, dev) => latinToGujarati(latin, dev),
  en: (latin) => latin,
};

// Chaldean Numerology mapping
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

const CHALDEAN_MEANINGS: Record<number, string> = {
  1: 'Pioneering leader, strong will & radiant energy (Sun)',
  2: 'Gentle diplomat, sensitive harmony & intuition (Moon)',
  3: 'Creative expression, joyful wisdom & optimism (Jupiter)',
  4: 'Practical builder, stable discipline & honesty (Rahu/Uranus)',
  5: 'Dynamic explorer, quick wit & adaptability (Mercury)',
  6: 'Loving nurturer, artistic grace & magnetic charm (Venus)',
  7: 'Spiritual seeker, analytical wisdom & intuition (Ketu/Neptune)',
  8: 'Ambitious visionary, abundance & inner power (Saturn)',
  9: 'Compassionate humanitarian, courage & divine light (Mars)',
  11: 'Master intuitive, spiritual illumination & insight',
  22: 'Master builder, manifesting great visions into reality',
  33: 'Master teacher, universal love & selflessness',
};

export function calculateChaldeanNumber(name: string): { number: number; meaning: string } {
  const clean = name.toUpperCase().replace(/[^A-Z]/g, '');
  let sum = 0;
  for (const char of clean) {
    sum += CHALDEAN_MAP[char] || 0;
  }
  if (sum === 11 || sum === 22 || sum === 33) {
    return { number: sum, meaning: CHALDEAN_MEANINGS[sum] };
  }
  while (sum > 9) {
    sum = sum.toString().split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
    if (sum === 11 || sum === 22 || sum === 33) break;
  }
  return {
    number: sum || 1,
    meaning: CHALDEAN_MEANINGS[sum] || 'Harmonious destiny and creative life energy',
  };
}

export function cleanParentName(name: string): string {
  return name.trim().replace(/[^a-zA-Z\s]/g, '');
}

/**
 * Calculates letter-by-letter contribution breakdown.
 */
export function calculateLetterBreakdown(
  childName: string,
  fatherName: string,
  motherName: string
): { letters: LetterContribution[]; fatherPercent: number; motherPercent: number } {
  const fLower = fatherName.toLowerCase();
  const mLower = motherName.toLowerCase();
  const cLower = childName.toLowerCase();

  let fatherPoints = 0;
  let motherPoints = 0;
  const letters: LetterContribution[] = [];

  for (let i = 0; i < childName.length; i++) {
    const char = childName[i];
    const low = cLower[i];
    const inFather = fLower.includes(low);
    const inMother = mLower.includes(low);

    if (inFather && inMother) {
      letters.push({
        char,
        source: 'both',
        tooltip: `Letter '${char}' is shared by both parents!`,
      });
      fatherPoints += 0.5;
      motherPoints += 0.5;
    } else if (inFather) {
      letters.push({
        char,
        source: 'father',
        tooltip: `Letter '${char}' came from Father (${fatherName})`,
      });
      fatherPoints += 1;
    } else if (inMother) {
      letters.push({
        char,
        source: 'mother',
        tooltip: `Letter '${char}' came from Mother (${motherName})`,
      });
      motherPoints += 1;
    } else {
      letters.push({
        char,
        source: 'harmonic',
        tooltip: `Letter '${char}' (Harmonic Transition)`,
      });
    }
  }

  const totalPoints = fatherPoints + motherPoints;
  let fatherPercent = 50;
  let motherPercent = 50;

  if (totalPoints > 0) {
    fatherPercent = Math.round((fatherPoints / totalPoints) * 100);
    motherPercent = 100 - fatherPercent;
  }

  return { letters, fatherPercent, motherPercent };
}

/**
 * Helper to transliterate Latin name to approximate Bengali script
 */
function latinToBengali(latin: string, devanagari?: string): string {
  if (devanagari) {
    const devToBn: Record<string, string> = {
      'अ': 'অ', 'आ': 'আ', 'इ': 'ই', 'ई': 'ঈ', 'उ': 'উ', 'ऊ': 'ঊ', 'ऋ': 'ঋ',
      'ए': 'এ', 'ऐ': 'ঐ', 'ओ': 'ও', 'औ': 'ঔ',
      'क': 'ক', 'ख': 'খ', 'ग': 'গ', 'घ': 'ঘ', 'ङ': 'ঙ',
      'च': 'চ', 'छ': 'ছ', 'ज': 'জ', 'झ': 'ঝ', 'ञ': 'ঞ',
      'ट': 'ট', 'ठ': 'ঠ', 'ड': 'ড', 'ढ': 'ঢ', 'ण': 'ণ',
      'त': 'ত', 'थ': 'থ', 'द': 'দ', 'ध': 'ধ', 'न': 'ন',
      'प': 'প', 'फ': 'ফ', 'ब': 'ব', 'भ': 'ভ', 'म': 'ম',
      'य': 'য', 'र': 'র', 'ल': 'ল', 'व': 'ব', 'श': 'শ',
      'ष': 'ষ', 'स': 'স', 'ह': 'হ', 'ा': 'া', 'ि': 'ি',
      'ी': 'ী', 'ु': 'ু', 'ू': 'ূ', 'ृ': 'ৃ', 'े': 'ে',
      'ै': 'ৈ', 'ो': 'ো', 'ौ': 'ৌ', '्': '্', 'ं': 'ং',
      'ः': 'ঃ', 'ँ': 'ঁ'
    };
    return devanagari.split('').map(c => devToBn[c] || c).join('');
  }
  return latin;
}

/**
 * Helper to transliterate Latin name to approximate Gujarati script
 */
function latinToGujarati(latin: string, devanagari?: string): string {
  if (devanagari) {
    const devToGu: Record<string, string> = {
      'अ': 'અ', 'आ': 'આ', 'इ': 'ઇ', 'ई': 'ઈ', 'उ': 'ઉ', 'ऊ': 'ઊ', 'ऋ': 'ઋ',
      'ए': 'એ', 'ऐ': 'ઐ', 'ओ': 'ઓ', 'औ': 'ઔ',
      'क': 'ક', 'ख': 'ખ', 'ग': 'ગ', 'घ': 'ઘ', 'ङ': 'ઙ',
      'च': 'ચ', 'छ': 'છ', 'ज': 'જ', 'झ': 'ઝ', 'ञ': 'ઞ',
      'ट': 'ટ', 'ठ': 'ઠ', 'ड': 'ડ', 'ढ': 'ઢ', 'ण': 'ણ',
      'त': 'ત', 'थ': 'થ', 'द': 'દ', 'ध': 'ધ', 'न': 'ન',
      'प': 'પ', 'फ': 'ફ', 'ब': 'બ', 'भ': 'ભ', 'म': 'મ',
      'य': 'ય', 'र': 'ર', 'ल': 'લ', 'व': 'વ', 'श': 'શ',
      'ष': 'ષ', 'स': 'સ', 'ह': 'હ', 'ा': 'ા', 'િ': 'િ',
      'ी': 'ી', 'ु': 'ુ', 'ू': 'ૂ', 'ृ': 'ૃ', 'े': 'ે',
      'ै': 'ૈ', 'ो': 'ો', 'ૌ': 'ૌ', '્': '્', 'ं': 'ં',
      'ः': 'ઃ'
    };
    return devanagari.split('').map(c => devToGu[c] || c).join('');
  }
  return latin;
}

/**
 * Helper to transliterate Latin name to approximate Telugu script
 */
function latinToTelugu(latin: string, devanagari?: string): string {
  if (devanagari) {
    const devToTe: Record<string, string> = {
      'अ': 'అ', 'आ': 'ఆ', 'इ': 'ఇ', 'ई': 'ఈ', 'उ': 'ఉ', 'ऊ': 'ఊ', 'ऋ': 'ఋ',
      'ए': 'ఎ', 'ऐ': 'ఐ', 'ओ': 'ఒ', 'औ': 'ఔ',
      'क': 'క', 'ख': 'ఖ', 'ग': 'గ', 'घ': 'ఘ',
      'च': 'చ', 'छ': 'ఛ', 'ज': 'జ', 'झ': 'ఝ',
      'ट': 'ట', 'ठ': 'ఠ', 'ड': 'డ', 'ढ': 'ఢ', 'ण': 'ణ',
      'त': 'త', 'थ': 'థ', 'द': 'ద', 'ध': 'ధ', 'न': 'న',
      'प': 'ప', 'फ': 'ఫ', 'ब': 'బ', 'भ': 'భ', 'म': 'మ',
      'य': 'య', 'र': 'ర', 'ल': 'ల', 'व': 'వ', 'श': 'శ',
      'ष': 'ష', 'स': 'స', 'ह': 'హ', 'ा': 'ా', 'ि': 'ి',
      'ी': 'ీ', 'ु': 'ు', 'ू': 'ూ', 'ृ': 'ృ', 'े': 'ే',
      'ै': 'ై', 'ो': 'ో', 'ौ': 'ౌ', '्': '్', 'ं': 'ం'
    };
    return devanagari.split('').map(c => devToTe[c] || c).join('');
  }
  return latin;
}

/**
 * Helper to transliterate Latin name to approximate Tamil script
 */
function latinToTamil(latin: string, devanagari?: string): string {
  if (devanagari) {
    const devToTa: Record<string, string> = {
      'अ': 'அ', 'आ': 'ஆ', 'इ': 'இ', 'ई': 'ஈ', 'उ': 'உ', 'ऊ': 'ஊ',
      'ए': 'எ', 'ऐ': 'ஐ', 'ओ': 'ஒ', 'औ': 'ஔ',
      'क': 'க', 'ख': 'க', 'ग': 'க', 'घ': 'க',
      'च': 'ச', 'छ': 'ச', 'ज': 'ஜ', 'झ': 'ஜ',
      'ट': 'ட', 'ठ': 'ட', 'ड': 'ட', 'ढ': 'ட', 'ण': 'ண',
      'त': 'த', 'थ': 'த', 'द': 'த', 'ध': 'த', 'न': 'ந',
      'प': 'ப', 'फ': 'ப', 'ब': 'ப', 'भ': 'ப', 'म': 'ம',
      'य': 'ய', 'र': 'ர', 'ल': 'ல', 'व': 'வ', 'श': 'ஶ',
      'ष': 'ஷ', 'स': 'ஸ', 'ह': 'ஹ', 'ा': 'ா', 'ि': 'ி',
      'ी': 'ீ', 'ु': 'ு', 'ू': 'ூ', 'े': 'ே', 'ै': 'ை',
      'ो': 'ோ', 'ौ': 'ௌ', '्': '்', 'ं': 'ம்'
    };
    return devanagari.split('').map(c => devToTa[c] || c).join('');
  }
  return latin;
}

export function getLocalizedNativeScript(latin: string, devanagari: string | undefined, locale: SupportedLocale): string {
  const converter = SCRIPT_CONVERTERS[locale] || SCRIPT_CONVERTERS.en;
  return converter(latin, devanagari);
}

/**
 * Main Algorithmic Combiner
 */
export function combineParentsNames(
  fatherRaw: string,
  motherRaw: string,
  locale: SupportedLocale = 'en'
): CombinedNameResult[] {
  const dad = cleanParentName(fatherRaw);
  const mom = cleanParentName(motherRaw);

  if (!dad && !mom) return [];

  const dadLow = dad.toLowerCase();
  const momLow = mom.toLowerCase();

  const results: CombinedNameResult[] = [];
  const seenNames = new Set<string>();

  // 1. Evaluate Curated Name Database (1,200+ authentic baby names)
  for (const item of CURATED_BLENDER_NAMES) {
    const itemLow = item.name.toLowerCase();
    const { letters, fatherPercent, motherPercent } = calculateLetterBreakdown(item.name, dad, mom);

    let matchScore = 0;
    let matchType: CombinedNameResult['matchType'] = 'dictionary_portmanteau';

    // Slicing test
    const dadPrefixes = [dadLow.slice(0, 2), dadLow.slice(0, 3), dadLow.slice(0, 4)].filter(p => p.length >= 2);
    const momPrefixes = [momLow.slice(0, 2), momLow.slice(0, 3), momLow.slice(0, 4)].filter(p => p.length >= 2);
    const dadSuffixes = [dadLow.slice(-2), dadLow.slice(-3), dadLow.slice(-4)].filter(s => s.length >= 2);
    const momSuffixes = [momLow.slice(-2), momLow.slice(-3), momLow.slice(-4)].filter(s => s.length >= 2);

    const startsWithDad = dadPrefixes.some(p => itemLow.startsWith(p));
    const endsWithMom = momSuffixes.some(s => itemLow.endsWith(s));
    const startsWithMom = momPrefixes.some(p => itemLow.startsWith(p));
    const endsWithDad = dadSuffixes.some(s => itemLow.endsWith(s));

    if ((startsWithDad && endsWithMom) || (startsWithMom && endsWithDad)) {
      matchScore += 45;
      matchType = 'direct_blend';
    } else if (startsWithDad || startsWithMom) {
      matchScore += 25;
      matchType = 'syllable_harmony';
    } else if (endsWithMom || endsWithDad) {
      matchScore += 20;
      matchType = 'syllable_harmony';
    }

    // Letter overlap coverage
    const matchedCount = letters.filter(l => l.source !== 'harmonic').length;
    const coverageRatio = matchedCount / item.name.length;
    matchScore += coverageRatio * 35;

    // 50/50 balance bonus
    const balanceDiff = Math.abs(fatherPercent - motherPercent);
    const balanceScore = Math.max(0, 20 - balanceDiff * 0.4);
    matchScore += balanceScore;

    if (matchScore >= 30) {
      seenNames.add(item.name.toLowerCase());
      const dev = item.name_native || item.name;
      results.push({
        id: `curated-${item.name.toLowerCase()}`,
        name: item.name,
        nativeScript: getLocalizedNativeScript(item.name, dev, locale),
        devanagari: dev,
        gender: (item.gender.toLowerCase() as 'boy' | 'girl' | 'unisex') || 'unisex',
        meaning: item.meaning,
        origin: item.origin,
        pronunciation: item.pronunciation || '',
        isVerified: true,
        score: Math.min(99, Math.round(matchScore)),
        matchType,
        fatherContributionPercent: fatherPercent,
        motherContributionPercent: motherPercent,
        letters,
        numerology: calculateChaldeanNumber(item.name),
      });
    }
  }

  // Sort by score descending
  results.sort((a, b) => b.score - a.score);
  return results;
}
