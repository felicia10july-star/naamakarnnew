import type { AstrologyContext } from '@/lib/astrology-context';
import type { CorpusTopic } from '../rag/corpus';

export const TIER1_DEFAULT_MODEL =
  process.env.OPENAI_CHAT_MODEL_DEFAULT || 'gpt-6-luna';
export const TIER2_ESCALATION_MODEL =
  process.env.OPENAI_CHAT_MODEL_ESCALATION || 'gpt-6.1-terra';

export const TIER_MAX_TOKENS = {
  tier1_default: 700,
  tier2_escalated: 1100,
} as const;

export interface RouteDecision {
  model: string;
  tier: 'tier1_default' | 'tier2_escalated';
  reason: string;
  maxTokens: number;
  temperature: number;
  ragTopicHint?: CorpusTopic;
}

const ESCALATION_TRIGGERS: Array<{
  pattern: RegExp;
  label: string;
  ragTopicHint?: CorpusTopic;
}> = [
  {
    pattern:
      /\b(vimshottari|mahadasha|antardasha|dasha\s+(lord|period|effect|planet|timing)|planetary\s+period)\b/i,
    label: 'vimshottari_dasha_synthesis',
    ragTopicHint: 'nakshatra',
  },
  {
    pattern:
      /\b(amarakosha|monier[-\s]?williams|panini|dhatu|grihya\s+sutra|brihat\s+parashara|vedic\s+corpus|comparative\s+(etymology|tradition))\b/i,
    label: 'deep_sanskrit_philology',
    ragTopicHint: 'etymology_methodology',
  },
  {
    pattern:
      /\b(south\s+indian\s+and\s+north\s+indian|north\s+vs\s+south|patronymic.*gotra|gotra.*patronymic|multi[-\s]?tradition|inter[-\s]?caste|interfaith\s+naming\s+synthesis)\b/i,
    label: 'multi_tradition_synthesis',
    ragTopicHint: 'south_indian',
  },
];

function inferTopicHint(query: string): CorpusTopic | undefined {
  const q = query.toLowerCase();
  if (/(south\s+indian|tamil|telugu|kannada|malayalam|gotra|patronymic)/.test(q)) {
    return 'south_indian';
  }
  if (/(namkaran|sanskar|ceremony|11th|12th|north\s+indian)/.test(q)) {
    return 'namkaran';
  }
  if (/(nri|diaspora|pronounce|pronunciation|syllable\s+count|retroflex)/.test(q)) {
    return 'nri';
  }
  if (/(chaldean|destiny|numerology|master\s+number|11|22|33)/.test(q)) {
    return 'numerology';
  }
  if (/(muhurta|panchang|tithi|paksha)/.test(q)) {
    return 'panchang';
  }
  if (/(amarakosha|monier|etymology|root|ayanamsha|cusp|lagna)/.test(q)) {
    return 'etymology_methodology';
  }
  if (/(nakshatra|pada|namaakshara)/.test(q)) {
    return 'nakshatra';
  }
  if (/(rashi|zodiac|moon\s+sign|mesha|vrishabha|rohini)/.test(q)) {
    return 'rashi';
  }
  return undefined;
}

/**
 * 2-tier neuro-symbolic LLM router:
 * - Default (~80%): `gpt-6-luna` for routine slot filling, DB name filtering,
 *   Chaldean Destiny evaluation, parent blending, and standard Nakshatra/Rashi Q&A.
 * - Escalation (~20%): `gpt-6.1-terra` for Vimshottari Dasha explanations,
 *   deep philological comparisons, or complex multi-constraint synthesis.
 */
export function classifyQueryTier({
  query,
  astrologyContext,
  conversationTurns = 1,
}: {
  query: string;
  astrologyContext?: AstrologyContext | null;
  conversationTurns?: number;
}): RouteDecision {
  const cleaned = query.trim();
  const ragTopicHint = inferTopicHint(cleaned);

  for (const rule of ESCALATION_TRIGGERS) {
    if (rule.pattern.test(cleaned)) {
      return {
        model: TIER2_ESCALATION_MODEL,
        tier: 'tier2_escalated',
        reason: rule.label,
        maxTokens: TIER_MAX_TOKENS.tier2_escalated,
        temperature: 0.4,
        ragTopicHint: rule.ragTopicHint || ragTopicHint,
      };
    }
  }

  // Count distinct simultaneous naming constraints
  const q = cleaned.toLowerCase();
  let constraintScore = 0;
  if (/(nakshatra|pada|rashi)/.test(q)) constraintScore += 1;
  if (/(chaldean|destiny|master\s+number|\b(11|22|33)\b)/.test(q)) constraintScore += 1;
  if (/(combine|blend|father|mother|parent)/.test(q)) constraintScore += 1;
  if (/(nri|diaspora|retroflex|vowel|easy\s+to\s+pronounce)/.test(q)) constraintScore += 1;
  if (/(south\s+indian|tamil|telugu|kannada|malayalam|gotra|patronymic)/.test(q)) {
    constraintScore += 1;
  }
  if (/(etymology|sanskrit\s+root|meaning|scripture|rigveda|amarakosha)/.test(q)) {
    constraintScore += 1;
  }
  if (astrologyContext?.isCuspBorderline && !astrologyContext.birthTimeKnown) {
    constraintScore += 1;
  }

  const isComplexSynthesis =
    constraintScore >= 3 ||
    (cleaned.length >= 260 && constraintScore >= 2 && conversationTurns >= 4);

  if (isComplexSynthesis) {
    return {
      model: TIER2_ESCALATION_MODEL,
      tier: 'tier2_escalated',
      reason: 'multi_constraint_synthesis',
      maxTokens: TIER_MAX_TOKENS.tier2_escalated,
      temperature: 0.4,
      ragTopicHint,
    };
  }

  return {
    model: TIER1_DEFAULT_MODEL,
    tier: 'tier1_default',
    reason: 'routine_name_filter_or_qa',
    maxTokens: TIER_MAX_TOKENS.tier1_default,
    temperature: 0.35,
    ragTopicHint,
  };
}
