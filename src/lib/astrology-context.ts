/**
 * Unified AstrologyContext Data Contract & ±1° Nakshatra Pada Cusp Detector.
 *
 * Shared across the Rashi (`src/lib/astro.ts`), Kundli (`src/lib/kundli.ts` /
 * `KundliPageClient.tsx`), and 108-Syllable (`nakshatraCalculator.ts`) engines.
 *
 * PRIVACY INVARIANT: Raw birth PII (DOB, birth time, birth city) MUST NEVER
 * appear on `AstrologyContext`. Only derived non-identifying astrological metadata
 * is represented here for optional stateless chat context.
 */

export interface BirthNumerologySummary {
  /** Psychic / Birth Number (1–9), derived in-browser from the day of birth (DD). */
  moolank: number;
  /** Destiny / Life Path Number (1–9), derived in-browser from the full DOB (DD + MM + YYYY). */
  bhagyank: number;
}

export interface BirthNumerologyDisplay extends BirthNumerologySummary {
  /** Step-by-step reduction strings strictly for local in-browser display — NEVER transmit to /api/chat. */
  moolankReduction: string;
  bhagyankReduction: string;
}

export interface AstrologyContext {
  moonLongitude: number;
  rashi: string;
  nakshatra: string;
  pada: 1 | 2 | 3 | 4;
  namaakshara: string[];
  rashiFallbackLetters: string[];
  /** Strictly `null` when `birthTimeKnown` is `false`. */
  lagna: string | null;
  activeDasha: string | null;
  manglikStatus: string | null;
  birthTimeKnown: boolean;
  isCuspBorderline: boolean;
  adjacentPadaSyllables: string[] | null;
  /** Optional non-identifying derived Ank Shastra summary (integers 1–9 only; never raw DOB). */
  numerology?: BirthNumerologySummary | null;
}

function reduceToSingleDigitWithSteps(initial: number, seedExpr?: string): {
  value: number;
  reduction: string;
} {
  let current = Math.abs(Math.trunc(initial));
  if (current === 0) return { value: 9, reduction: '0' };
  const steps: string[] = [];
  if (seedExpr) steps.push(seedExpr);
  else steps.push(String(current));

  while (current > 9) {
    const digits = String(current).split('').map(Number);
    const sum = digits.reduce((acc, n) => acc + n, 0);
    steps.push(`${digits.join(' + ')} = ${sum}`);
    current = sum;
  }

  return {
    value: current,
    reduction: steps.join(' -> '),
  };
}

/**
 * Pure deterministic Ank Shastra calculator run strictly client-side from `YYYY-MM-DD`.
 * Never pass the returned `*Reduction` strings over the network; send only `{ moolank, bhagyank }`.
 */
export function calculateBirthNumerologyFromDob(dob: string): BirthNumerologyDisplay | null {
  const match = (dob || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const [, yearStr, monthStr, dayStr] = match;
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1) return null;

  const moolankRes = reduceToSingleDigitWithSteps(day);
  const fullDigits = `${dayStr}${monthStr}${yearStr}`.split('').map(Number);
  const initialFullSum = fullDigits.reduce((acc, n) => acc + n, 0);
  const bhagyankRes = reduceToSingleDigitWithSteps(
    initialFullSum,
    `${fullDigits.join(' + ')} = ${initialFullSum}`
  );

  return {
    moolank: moolankRes.value,
    moolankReduction: moolankRes.reduction,
    bhagyank: bhagyankRes.value,
    bhagyankReduction: bhagyankRes.reduction,
  };
}

export const TOTAL_PADAS = 108;
export const PADA_SPAN_DEG = 360 / TOTAL_PADAS; // 3°20' = 3.333333...°
export const CUSP_PROXIMITY_DEG = 1.0;

/** Canonical 108 Pada syllables ordered Ashwini (0..3) through Revati (104..107). */
export const DEFAULT_108_PADA_SYLLABLES: readonly string[] = [
  'Chu', 'Che', 'Cho', 'La',      // 1. Ashwini
  'Lee', 'Lu', 'Le', 'Lo',        // 2. Bharani
  'Aa', 'Ee', 'U', 'E',           // 3. Krittika
  'O', 'Va', 'Vi', 'Vu',          // 4. Rohini
  'Ve', 'Vo', 'Ka', 'Ki',         // 5. Mrigashira
  'Ku', 'Gha', 'Na', 'Chha',      // 6. Ardra
  'Ke', 'Ko', 'Ha', 'Hi',         // 7. Punarvasu
  'Hu', 'He', 'Ho', 'Da',         // 8. Pushya
  'Di', 'Du', 'De', 'Do',         // 9. Ashlesha
  'Ma', 'Mi', 'Mu', 'Me',         // 10. Magha
  'Mo', 'Ta', 'Ti', 'Tu',         // 11. Poorva Phalguni
  'Te', 'To', 'Pa', 'Pe',         // 12. Uttara Phalguni
  'Pu', 'Sha', 'Na', 'Tha',       // 13. Hasta
  'Pe', 'Po', 'Ra', 'Re',         // 14. Chitra
  'Ru', 'Re', 'Ro', 'Taa',        // 15. Swati
  'Ti', 'Tu', 'Te', 'To',         // 16. Vishakha
  'Na', 'Ni', 'Nu', 'Ne',         // 17. Anuradha
  'No', 'Ya', 'Yi', 'Yu',         // 18. Jyeshtha
  'Ye', 'Yo', 'Ba', 'Bi',         // 19. Moola
  'Bhu', 'Dha', 'Pha', 'Dha',     // 20. Purvashada
  'Be', 'Bo', 'Ja', 'Ji',         // 21. Uttarashada
  'Khi', 'Khu', 'Khe', 'Kho',     // 22. Shravana
  'Ga', 'Gi', 'Gu', 'Ge',         // 23. Dhanishtha
  'Go', 'Sa', 'Si', 'Su',         // 24. Shatabhisha
  'Se', 'So', 'Da', 'Di',         // 25. Purva Bhadrapada
  'Du', 'Tha', 'Jha', 'Tr',       // 26. Uttara Bhadrapada
  'De', 'Do', 'Cha', 'Chi',       // 27. Revati
];

export function normalizeLongitude(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  return ((deg % 360) + 360) % 360;
}

export interface CuspDetectionResult {
  globalPadaIndex: number; // 0..107
  pada: 1 | 2 | 3 | 4;
  isCuspBorderline: boolean;
  adjacentPadaSyllables: string[] | null;
  distanceToLowerDeg: number;
  distanceToUpperDeg: number;
}

/**
 * Detects whether sidereal `moonLongitude` lies within ±`thresholdDeg` (default ±1°)
 * of a 3°20' (`360° / 108`) Nakshatra Pada boundary, including 0° / 360° wraparound.
 */
export function detectPadaCusp(
  moonLongitude: number,
  padas108: readonly string[] = DEFAULT_108_PADA_SYLLABLES,
  thresholdDeg: number = CUSP_PROXIMITY_DEG
): CuspDetectionResult {
  const norm = normalizeLongitude(moonLongitude);
  const rawIdx = Math.floor(norm / PADA_SPAN_DEG);
  const globalPadaIndex = Math.min(TOTAL_PADAS - 1, Math.max(0, rawIdx));
  const pada = ((globalPadaIndex % 4) + 1) as 1 | 2 | 3 | 4;

  const padaStart = globalPadaIndex * PADA_SPAN_DEG;
  const padaEnd = (globalPadaIndex + 1) * PADA_SPAN_DEG;
  const distanceToLowerDeg = Math.max(0, norm - padaStart);
  const distanceToUpperDeg = Math.max(0, padaEnd - norm);

  const epsilon = 1e-9;
  const adjacentSet = new Set<string>();
  const lookup = padas108.length === TOTAL_PADAS ? padas108 : DEFAULT_108_PADA_SYLLABLES;

  if (distanceToLowerDeg <= thresholdDeg + epsilon) {
    const prevIdx = (globalPadaIndex - 1 + TOTAL_PADAS) % TOTAL_PADAS;
    const syl = (lookup[prevIdx] || '').trim();
    if (syl) adjacentSet.add(syl);
  }

  if (distanceToUpperDeg <= thresholdDeg + epsilon) {
    const nextIdx = (globalPadaIndex + 1) % TOTAL_PADAS;
    const syl = (lookup[nextIdx] || '').trim();
    if (syl) adjacentSet.add(syl);
  }

  const adjacent = Array.from(adjacentSet);
  const isCuspBorderline = adjacent.length > 0;

  return {
    globalPadaIndex,
    pada,
    isCuspBorderline,
    adjacentPadaSyllables: isCuspBorderline ? adjacent : null,
    distanceToLowerDeg,
    distanceToUpperDeg,
  };
}

export function normalizeUniqueStrings(values: readonly (string | undefined | null)[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of values) {
    const clean = (v || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}
