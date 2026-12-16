/**
 * Pure TypeScript, browser-safe Vedic Relationship & Ank Shastra Compatibility Engine for Milan.
 *
 * PRIVACY INVARIANT:
 * - Raw birth dates (`dobA`, `dobB`), birth times, birth cities, and `*Reduction` math strings
 *   MUST stay strictly in-browser (`CoupleDisplayResult`).
 * - Only derived, non-identifying `CoupleContext` integers/labels may be transmitted to `/api/chat`.
 */

import { calculateBirthNumerologyFromDob } from './astrology-context';
import { calculateFullNameDestiny } from './chatbot/tools/chaldean-destiny';

export type CoupleDurationBucket = 'under_1_year' | '1_to_3_years' | 'over_3_years';

export type CoupleCompatibilityTier = 'very_high' | 'strong' | 'moderate';

export interface CouplePartnerSummary {
  /** First name label only (or "Partner A"/"Partner B"); never DOB. */
  label: string;
  moolank: number;
  bhagyank: number;
  namank: number;
  namankCompound: number;
  namankIsMaster: boolean;
  personalYear: number;
  rashi?: string | null;
  nakshatra?: string | null;
}

export interface CouplePartnerDisplay extends CouplePartnerSummary {
  fullName: string;
  moolankReduction: string;
  bhagyankReduction: string;
  namankTraits: string;
}

/**
 * Non-identifying derived context safe for optional stateless `/api/chat` requests.
 * NEVER include raw DOB strings, birth time/city, or `*Reduction` strings here.
 */
export interface CoupleContext {
  partnerA: CouplePartnerSummary;
  partnerB: CouplePartnerSummary;
  durationBucket: CoupleDurationBucket;
  durationLabel: string;
  compatibilityScorePercent: number; // 45..92 traditional compatibility index
  compatibilityTier: CoupleCompatibilityTier;
  compatibilityTierLabel: string;
  moolankRelation: 'same' | 'friendly' | 'neutral' | 'growth';
  bhagyankRelation: 'same' | 'friendly' | 'neutral' | 'growth';
  namankRelation: 'same' | 'friendly' | 'neutral' | 'growth';
  currentYear: number;
}

export interface CoupleDisplayResult {
  context: CoupleContext;
  partnerADisplay: CouplePartnerDisplay;
  partnerBDisplay: CouplePartnerDisplay;
  strengths: string[];
  growthAreas: string[];
  timingNote: string;
}

const NUMBER_ARCHETYPE: Record<number, { planet: string; quality: string }> = {
  1: { planet: 'Sun', quality: 'leadership, clarity, and protective warmth' },
  2: { planet: 'Moon', quality: 'empathy, emotional sensitivity, and harmony' },
  3: { planet: 'Jupiter', quality: 'wisdom, optimism, and shared growth' },
  4: { planet: 'Rahu', quality: 'stability, practical planning, and loyalty' },
  5: { planet: 'Mercury', quality: 'adaptability, lively dialogue, and curiosity' },
  6: { planet: 'Venus', quality: 'affection, devotion, and home-building' },
  7: { planet: 'Ketu', quality: 'introspection, spiritual depth, and sincerity' },
  8: { planet: 'Saturn', quality: 'patience, commitment, and steady endurance' },
  9: { planet: 'Mars', quality: 'passion, courage, and generous protection' },
};

// Traditional Ank Shastra planetary friend/challenging groupings (Sun..Mars).
const FRIENDLY_PAIRS: Record<number, number[]> = {
  1: [2, 3, 5, 9],
  2: [1, 3, 5],
  3: [1, 2, 6, 9],
  4: [5, 6, 7, 8],
  5: [1, 4, 6],
  6: [3, 4, 5, 8],
  7: [2, 4, 6],
  8: [4, 5, 6],
  9: [1, 2, 3, 6],
};

const GROWTH_PAIRS: Record<number, number[]> = {
  1: [8],
  2: [4, 8, 9],
  3: [4, 8],
  4: [2, 9],
  5: [2],
  6: [1],
  7: [1, 9],
  8: [1, 2, 9],
  9: [4, 8],
};

const DURATION_META: Record<
  CoupleDurationBucket,
  { label: string; score: number; maturityNote: string }
> = {
  under_1_year: {
    label: 'Under 1 year',
    score: 0.56,
    maturityNote:
      'As a newer connection (under 1 year), chemistry shines brightly; giving yourselves steady seasons to observe daily habits and family values strengthens long-term readiness.',
  },
  '1_to_3_years': {
    label: '1–3 years',
    score: 0.78,
    maturityNote:
      'At 1–3 years together, your bond has moved beyond first impressions into real trust—ideal timing to discuss life timelines and family expectations openly.',
  },
  over_3_years: {
    label: '3+ years',
    score: 0.95,
    maturityNote:
      'With 3+ years of shared memories, you already carry proven emotional endurance—aligning practical marriage timing and family blessings is the natural next step.',
  },
};

const PERSONAL_YEAR_THEMES: Record<number, string> = {
  1: 'fresh chapters and decisive beginnings',
  2: 'partnership, mutual patience, and heartfelt union',
  3: 'joyful celebration, family warmth, and social blessings',
  4: 'building lasting foundations and practical commitment',
  5: 'flexibility, travel, and navigating change together',
  6: 'home, marriage readiness, harmony, and domestic devotion',
  7: 'quiet reflection and deeper emotional trust',
  8: 'responsibility, stability, and formal long-term agreements',
  9: 'forgiveness, emotional maturity, and completing old cycles',
};

function reduceTo1to9(value: number): number {
  let n = Math.abs(Math.trunc(value));
  if (n === 0) return 9;
  while (n > 9) {
    n = String(n)
      .split('')
      .reduce((acc, d) => acc + Number(d), 0);
  }
  return n;
}

function pairRelation(a: number, b: number): 'same' | 'friendly' | 'neutral' | 'growth' {
  const x = reduceTo1to9(a);
  const y = reduceTo1to9(b);
  if (x === y) return 'same';
  if (FRIENDLY_PAIRS[x]?.includes(y) || FRIENDLY_PAIRS[y]?.includes(x)) return 'friendly';
  if (GROWTH_PAIRS[x]?.includes(y) || GROWTH_PAIRS[y]?.includes(x)) return 'growth';
  return 'neutral';
}

function relationWeight(rel: 'same' | 'friendly' | 'neutral' | 'growth'): number {
  switch (rel) {
    case 'friendly':
      return 1.0;
    case 'same':
      return 0.85;
    case 'neutral':
      return 0.68;
    case 'growth':
      return 0.44;
  }
}

function computePersonalYear(dob: string, year: number): number {
  const m = dob.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return 1;
  const [, , monthStr, dayStr] = m;
  const sum = `${dayStr}${monthStr}${year}`
    .split('')
    .reduce((acc, ch) => acc + Number(ch), 0);
  return reduceTo1to9(sum);
}

function firstNameOnly(fullName: string, fallback: string): string {
  const first = fullName.trim().split(/\s+/)[0] || '';
  const cleaned = first.replace(/[^A-Za-z]/g, '').slice(0, 24);
  return cleaned || fallback;
}

export function computeCoupleCompatibility(params: {
  partnerAName: string;
  partnerADob: string; // YYYY-MM-DD (browser-only)
  partnerBName: string;
  partnerBDob: string; // YYYY-MM-DD (browser-only)
  durationBucket: CoupleDurationBucket;
  partnerARashi?: string | null;
  partnerANakshatra?: string | null;
  partnerBRashi?: string | null;
  partnerBNakshatra?: string | null;
  currentYear?: number;
}): CoupleDisplayResult | null {
  const nameA = params.partnerAName.trim();
  const nameB = params.partnerBName.trim();
  if (!nameA || !nameB) return null;

  const numA = calculateBirthNumerologyFromDob(params.partnerADob);
  const numB = calculateBirthNumerologyFromDob(params.partnerBDob);
  if (!numA || !numB) return null;

  const destA = calculateFullNameDestiny({ fullName: nameA });
  const destB = calculateFullNameDestiny({ fullName: nameB });
  const year = params.currentYear || new Date().getFullYear();

  const pyA = computePersonalYear(params.partnerADob, year);
  const pyB = computePersonalYear(params.partnerBDob, year);

  const moolankRelation = pairRelation(numA.moolank, numB.moolank);
  const bhagyankRelation = pairRelation(numA.bhagyank, numB.bhagyank);
  const namankRelation = pairRelation(destA.reducedSingleDigit, destB.reducedSingleDigit);
  const durationMeta = DURATION_META[params.durationBucket];

  const composite =
    relationWeight(moolankRelation) * 0.4 +
    relationWeight(bhagyankRelation) * 0.35 +
    relationWeight(namankRelation) * 0.15 +
    durationMeta.score * 0.1;

  // Bounded 45..92% traditional index — never extreme doom or 100% guarantee.
  const scorePercent = Math.min(92, Math.max(45, Math.round(45 + composite * 47)));

  const compatibilityTier: CoupleCompatibilityTier =
    scorePercent >= 80 ? 'very_high' : scorePercent >= 65 ? 'strong' : 'moderate';
  const compatibilityTierLabel =
    compatibilityTier === 'very_high'
      ? `Very High Harmony (${scorePercent}% traditional index)`
      : compatibilityTier === 'strong'
      ? `Strong & Promising (${scorePercent}% traditional index)`
      : `Moderate / Needs Conscious Effort (${scorePercent}% traditional index)`;

  const partnerADisplay: CouplePartnerDisplay = {
    label: firstNameOnly(nameA, 'Partner A'),
    fullName: nameA,
    moolank: numA.moolank,
    bhagyank: numA.bhagyank,
    namank: destA.destinyNumber,
    namankCompound: destA.compoundNumber,
    namankIsMaster: destA.isMasterNumber,
    personalYear: pyA,
    rashi: params.partnerARashi || null,
    nakshatra: params.partnerANakshatra || null,
    moolankReduction: numA.moolankReduction,
    bhagyankReduction: numA.bhagyankReduction,
    namankTraits: destA.traits,
  };

  const partnerBDisplay: CouplePartnerDisplay = {
    label: firstNameOnly(nameB, 'Partner B'),
    fullName: nameB,
    moolank: numB.moolank,
    bhagyank: numB.bhagyank,
    namank: destB.destinyNumber,
    namankCompound: destB.compoundNumber,
    namankIsMaster: destB.isMasterNumber,
    personalYear: pyB,
    rashi: params.partnerBRashi || null,
    nakshatra: params.partnerBNakshatra || null,
    moolankReduction: numB.moolankReduction,
    bhagyankReduction: numB.bhagyankReduction,
    namankTraits: destB.traits,
  };

  const strengths: string[] = [
    `${partnerADisplay.label}'s Moolank ${numA.moolank} (${NUMBER_ARCHETYPE[numA.moolank].planet}) brings ${NUMBER_ARCHETYPE[numA.moolank].quality}, complementing ${partnerBDisplay.label}'s Moolank ${numB.moolank} (${NUMBER_ARCHETYPE[numB.moolank].planet}: ${NUMBER_ARCHETYPE[numB.moolank].quality}).`,
    durationMeta.maturityNote,
  ];
  if (moolankRelation === 'friendly' || bhagyankRelation === 'friendly') {
    strengths.push(
      'Core birth numbers share supportive planetary resonance, making mutual warmth and shared goals easier to cultivate.'
    );
  } else if (moolankRelation === 'same' || bhagyankRelation === 'same') {
    strengths.push(
      'Matching core numbers create strong intuitive understanding of each other’s priorities and temperament.'
    );
  }

  const growthAreas: string[] = [];
  if (moolankRelation === 'growth' || bhagyankRelation === 'growth') {
    growthAreas.push(
      'Where birth numbers differ in tempo (e.g. decisiveness vs. sensitivity), deliberate patience and calm turn-taking prevent small ego clashes from lingering.'
    );
  } else {
    growthAreas.push(
      'Even harmonious pairs benefit from aligning openly on finances, family expectations, and household routines before formal commitments.'
    );
  }
  if (namankRelation === 'growth') {
    growthAreas.push(
      'Your full-name Chaldean vibrations differ slightly—listening to understand rather than to win keeps daily communication gentle.'
    );
  }

  const marriageSupportiveYears = [2, 3, 6, 8];
  const nextSupportive =
    marriageSupportiveYears.includes(pyA) || marriageSupportiveYears.includes(pyB);
  const timingNote = nextSupportive
    ? `${year} brings supportive Personal Year energy (${partnerADisplay.label}: Year ${pyA} — ${PERSONAL_YEAR_THEMES[pyA]}; ${partnerBDisplay.label}: Year ${pyB} — ${PERSONAL_YEAR_THEMES[pyB]}), traditionally favorable for family conversations and commitment planning.`
    : `For ${year}, ${partnerADisplay.label} is in Personal Year ${pyA} (${PERSONAL_YEAR_THEMES[pyA]}) and ${partnerBDisplay.label} is in Personal Year ${pyB} (${PERSONAL_YEAR_THEMES[pyB]})—a thoughtful preparation window before your upcoming commitment-focused cycle.`;

  const context: CoupleContext = {
    partnerA: {
      label: partnerADisplay.label,
      moolank: partnerADisplay.moolank,
      bhagyank: partnerADisplay.bhagyank,
      namank: partnerADisplay.namank,
      namankCompound: partnerADisplay.namankCompound,
      namankIsMaster: partnerADisplay.namankIsMaster,
      personalYear: partnerADisplay.personalYear,
      rashi: partnerADisplay.rashi,
      nakshatra: partnerADisplay.nakshatra,
    },
    partnerB: {
      label: partnerBDisplay.label,
      moolank: partnerBDisplay.moolank,
      bhagyank: partnerBDisplay.bhagyank,
      namank: partnerBDisplay.namank,
      namankCompound: partnerBDisplay.namankCompound,
      namankIsMaster: partnerBDisplay.namankIsMaster,
      personalYear: partnerBDisplay.personalYear,
      rashi: partnerBDisplay.rashi,
      nakshatra: partnerBDisplay.nakshatra,
    },
    durationBucket: params.durationBucket,
    durationLabel: durationMeta.label,
    compatibilityScorePercent: scorePercent,
    compatibilityTier,
    compatibilityTierLabel,
    moolankRelation,
    bhagyankRelation,
    namankRelation,
    currentYear: year,
  };

  return {
    context,
    partnerADisplay,
    partnerBDisplay,
    strengths,
    growthAreas,
    timingNote,
  };
}

/** Formats Milan's grounded reading for deterministic local-tool fallback mode. */
export function formatMilanOfflineReading(result: CoupleDisplayResult): string {
  const { context, partnerADisplay: a, partnerBDisplay: b, strengths, growthAreas, timingNote } =
    result;
  return [
    `Namaste! Here is your Ank Shastra compatibility & marriage outlook based on your in-browser calculations.`,
    ``,
    `**1. Numerology & Name Harmony (Ank Shastra)**`,
    `• **${a.label}**: Moolank **${a.moolank}** · Bhagyank **${a.bhagyank}** · Chaldean Namank **${a.namank}**${a.namankIsMaster ? ' (Master Number)' : ''} (compound ${a.namankCompound})`,
    `• **${b.label}**: Moolank **${b.moolank}** · Bhagyank **${b.bhagyank}** · Chaldean Namank **${b.namank}**${b.namankIsMaster ? ' (Master Number)' : ''} (compound ${b.namankCompound})`,
    `• Core alignments — Moolank: *${context.moolankRelation}*, Bhagyank: *${context.bhagyankRelation}*, Namank: *${context.namankRelation}*`,
    ``,
    `**2. Relationship Dynamics & Bond Strength (${context.durationLabel})**`,
    ...strengths.map((s) => `• ${s}`),
    ...growthAreas.map((g) => `• *Growth area:* ${g}`),
    ``,
    `**3. Marriage Outlook (Traditional Compatibility Index)**`,
    `• **${context.compatibilityTierLabel}** *(cultural pattern guide, not a guaranteed outcome)*`,
    `• ${timingNote}`,
    ``,
    `**4. Milan's Blessing & Practical Guidance**`,
    `• Schedule a calm conversation covering family expectations, finances, and living timelines.`,
    `• Honor each other's different emotional tempo—steady respect builds lifelong trust far beyond any number.`,
    `• Feel free to ask about favorable timing themes, communication habits, or blending your names for a future baby!`,
  ].join('\n');
}
