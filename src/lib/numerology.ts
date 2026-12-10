/**
 * Chaldean Numerology Engine
 * Calculates Destiny Number, Soul Urge Number, and Personality Number
 * using authentic Chaldean vibrational values (1–8, never 9 for base assignments).
 */

// ==========================================
// CHALDEAN LETTER → NUMBER MAP
// ==========================================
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

const GOVERNING_PLANETS: Record<number, { planet: string; trait: string }> = {
  1: { planet: 'Sun',     trait: 'Leadership, Independence, Drive' },
  2: { planet: 'Moon',    trait: 'Diplomacy, Intuition, Harmony' },
  3: { planet: 'Jupiter', trait: 'Creativity, Expression, Expansion' },
  4: { planet: 'Rahu',    trait: 'Stability, Methodical Discipline' },
  5: { planet: 'Mercury', trait: 'Versatility, Communication, Freedom' },
  6: { planet: 'Venus',   trait: 'Nurturing, Aesthetics, Responsibility' },
  7: { planet: 'Ketu',    trait: 'Analysis, Spirituality, Introspection' },
  8: { planet: 'Saturn',  trait: 'Material Success, Authority, Balance' },
  9: { planet: 'Mars',    trait: 'Courage, Completion, Universal Energy' },
};

// ==========================================
// UTILITY: Sum a number until single digit (or master 11/22/33)
// ==========================================
function reduceToSingleDigit(n: number): number {
  // 9 CAN appear as a compound result — it is sacred but valid as a sum
  while (n > 9) {
    n = String(n)
      .split('')
      .reduce((acc, d) => acc + parseInt(d), 0);
  }
  return n;
}

// ==========================================
// UTILITY: Get Chaldean value of a letter
// ==========================================
function charValue(ch: string): number {
  const upper = ch.toUpperCase();
  return CHALDEAN_MAP[upper] ?? 0;
}

// ==========================================
// VOWELS (Chaldean definition)
// ==========================================
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

function isVowel(ch: string): boolean {
  return VOWELS.has(ch.toUpperCase());
}

// ==========================================
// COMPOUND NUMBER MEANINGS (Chaldean Mystery Numbers)
// ==========================================
const COMPOUND_MEANINGS: Record<number, string> = {
  10: 'The Wheel of Fortune — Honor, faith, self-confidence and radiant creative power.',
  11: 'Master Number 11 — Spiritual illumination, heightened intuition, and quiet mastery.',
  12: 'The Sacrificial Knowledge — Deep wisdom gained through quiet patience and insight.',
  13: 'Transformation — Power of regeneration, overcoming old forms to create new vitality.',
  14: 'Movement & Balance — Harmonious flow of communication and adaptability in all realms.',
  15: 'The Magician of Harmony — Charm, eloquence, artistic brilliance, and personal magnetism.',
  16: 'The Shattered Citadel — Breaking illusions to reveal genuine indestructible truth.',
  17: 'The Star of the Magi — Immense hope, spiritual light, peace, and auspicious renown.',
  18: 'Spiritual Conflict to Victory — Deep inner intuition triumphing over external turbulence.',
  19: 'The Prince of Heaven — Solar victory, supreme vitality, success, and divine happiness.',
  20: 'The Awakening — Higher calling, spiritual renewal, and awakening of noble purpose.',
  21: 'The Crown of the Magi — Universal advancement, total success, and fulfillment of aims.',
  22: 'Master Builder 22 — Manifesting grand visions into concrete reality for human welfare.',
  23: 'The Royal Star of the Lion — Divine protection, royal favor, and guaranteed prosperity.',
  24: 'Love & Support — Generous protection from higher forces, affection, and graceful fortune.',
  25: 'Wisdom Through Experience — Spiritual discernment gained through observation and study.',
  26: 'Partnership & Strength — Balancing material enterprise with ethical righteousness.',
  27: 'The Sceptre of Command — High intelligence, leadership of noble causes, and mental power.',
  28: 'The Trusted Counselor — Great latent potential achieved through steady perseverance.',
  29: 'The Mystic Seeker — Intense spiritual depth and emotional sensitivity.',
  30: 'Thoughtful Contemplation — Artistic brilliance, philosophical depth, and mental supremacy.',
  31: 'Self-Contained Mind — Focused intellect, independent originality, and inner strength.',
  32: 'The Golden Messenger — Magical ability to connect diverse groups and communicate truth.',
  33: 'Master Teacher 33 — Supreme compassion, selfless universal service, and divine love.',
};

// ==========================================
// MAIN EXPORT: calcNumerology
// ==========================================
export interface NumerologyResult {
  destinyNumber: number;
  compoundNumber: number;
  compoundMeaning: string;
  soulUrgeNumber: number;
  personalityNumber: number;
  destinyInfo: { planet: string; trait: string };
  soulUrgeInfo: { planet: string; trait: string };
  personalityInfo: { planet: string; trait: string };
  letterBreakdown: Array<{ letter: string; value: number; isVowel: boolean }>;
  rawSum: number;
  birthDateDestinyNumber?: number;
  harmonicScore?: number;
}

export function calcNumerology(fullName: string, birthdate?: string): NumerologyResult {
  // Strip non-alpha characters, keep spaces (to allow multi-word names)
  const cleaned = fullName.replace(/[^a-zA-Z\s]/g, '');

  const letters = cleaned
    .split('')
    .filter((ch) => ch !== ' ')
    .map((ch) => ({
      letter: ch,
      value: charValue(ch),
      isVowel: isVowel(ch),
    }));

  const rawSum = letters.reduce((acc, l) => acc + l.value, 0);
  const vowelSum = letters.filter((l) => l.isVowel).reduce((acc, l) => acc + l.value, 0);
  const consonantSum = letters.filter((l) => !l.isVowel).reduce((acc, l) => acc + l.value, 0);

  const destinyNumber = reduceToSingleDigit(rawSum);
  const soulUrgeNumber = reduceToSingleDigit(vowelSum);
  const personalityNumber = reduceToSingleDigit(consonantSum);

  const compoundMeaning = COMPOUND_MEANINGS[rawSum] || `Vibrational compound frequency of ${rawSum}, bringing steady growth and virtue.`;

  let birthDateDestinyNumber: number | undefined;
  let harmonicScore: number | undefined;

  if (birthdate) {
    const digits = birthdate.replace(/\D/g, '').split('').map(Number);
    if (digits.length > 0) {
      const birthSum = digits.reduce((a, b) => a + b, 0);
      birthDateDestinyNumber = reduceToSingleDigit(birthSum);

      // Harmonic resonance calculation between Name Destiny and Birthdate Destiny
      if (birthDateDestinyNumber === destinyNumber) {
        harmonicScore = 98; // Perfect vibrational alignment
      } else if (
        (birthDateDestinyNumber % 2 === destinyNumber % 2) ||
        Math.abs(birthDateDestinyNumber - destinyNumber) === 3
      ) {
        harmonicScore = 88; // Highly harmonious
      } else {
        harmonicScore = 78; // Complementary resonance
      }
    }
  }

  return {
    destinyNumber,
    compoundNumber: rawSum,
    compoundMeaning,
    soulUrgeNumber,
    personalityNumber,
    destinyInfo: GOVERNING_PLANETS[destinyNumber] ?? { planet: 'Cosmos', trait: 'Universal Energy' },
    soulUrgeInfo: GOVERNING_PLANETS[soulUrgeNumber] ?? { planet: 'Cosmos', trait: 'Universal Energy' },
    personalityInfo: GOVERNING_PLANETS[personalityNumber] ?? { planet: 'Cosmos', trait: 'Universal Energy' },
    letterBreakdown: letters,
    rawSum,
    birthDateDestinyNumber,
    harmonicScore,
  };
}

/**
 * Quick-calculate just the Chaldean destiny number for a name (for DB pre-calc / display).
 */
export function getChaldeanDestiny(name: string): number {
  return calcNumerology(name).destinyNumber;
}

export { GOVERNING_PLANETS, CHALDEAN_MAP, COMPOUND_MEANINGS };
