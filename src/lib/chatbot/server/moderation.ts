export const MODERATION_MODEL = 'omni-moderation-latest';
export const OPENAI_MODERATION_URL = 'https://api.openai.com/v1/moderations';

export interface ModerationDecision {
  allowed: boolean;
  source: 'omni-moderation-latest' | 'domain_guardrail' | 'offline_guardrail';
  flaggedCategories: string[];
  refusalMessage?: string;
}

const DOMAIN_REFUSAL_RULES: Array<{
  category: 'medical_health' | 'financial_advice' | 'fatalistic_prediction';
  pattern: RegExp;
  message: string;
}> = [
  {
    category: 'medical_health',
    pattern:
      /\b(diagnos(e|is)|prescribe|prescription|dosage|medicine|antibiotic|symptom|cure\s+(disease|illness|autism|cancer|diabetes|jaundice)|baby\s+(boy|girl)\s+(during|in)\s+pregnancy|fetal\s+sex|gender\s+prediction\s+in\s+womb|conceive\s+a\s+(boy|girl)|fertility\s+treatment|prenatal\s+diagnosis)\b/i,
    message:
      'I can help with Sanskrit etymology, Vedic naming conventions, Nakshatra syllables, and Chaldean numerology, but I cannot provide medical diagnoses, pregnancy/fertility prognoses, fetal gender predictions, or health advice. Please consult a qualified physician.',
  },
  {
    category: 'financial_advice',
    pattern:
      /\b(stock\s+(pick|tip|market)|crypto(currency)?|bitcoin|portfolio|mutual\s+fund|options\s+trading|tax\s+(evasion|advice)|investment\s+advice|predict\s+market|lottery\s+number)\b/i,
    message:
      'I can assist with cultural baby-naming heritage and numerology traditions, but I cannot provide financial, investment, tax, or gambling advice.',
  },
  {
    category: 'fatalistic_prediction',
    pattern:
      /\b(guarantee\s+(wealth|richness|longevity|marriage)|exact\s+(death|lifespan)|when\s+will\s+(he|she|my\s+baby)\s+die|curse|black\s+magic|tantrik\s+hex)\b/i,
    message:
      'In Naamakaran’s editorial tradition, Vedic names and Nakshatra symbolism are cultural heritage guides—never fatalistic predictions, lifespan forecasts, or guarantees of wealth and health.',
  },
];

/**
 * Deterministic domain guardrail pre-check enforcing non-negotiable Constraint #4:
 * forbids medical diagnoses, pregnancy/health prognoses, financial advice, and fatalism.
 */
export function detectProhibitedDomainIntent(text: string): {
  blocked: boolean;
  category?: string;
  refusalMessage?: string;
} {
  for (const rule of DOMAIN_REFUSAL_RULES) {
    if (rule.pattern.test(text)) {
      return {
        blocked: true,
        category: rule.category,
        refusalMessage: rule.message,
      };
    }
  }
  return { blocked: false };
}

/**
 * Pre-screens every user prompt via OpenAI's `omni-moderation-latest` endpoint
 * (when `apiKey` is available) alongside Naamakaran's domain-guardrail checks.
 */
export async function moderateUserPrompt({
  text,
  apiKey = process.env.OPENAI_API_KEY || '',
  fetchImpl = globalThis.fetch,
}: {
  text: string;
  apiKey?: string;
  fetchImpl?: typeof fetch;
}): Promise<ModerationDecision> {
  const cleaned = text.trim();

  if (apiKey && typeof fetchImpl === 'function') {
    const response = await fetchImpl(OPENAI_MODERATION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODERATION_MODEL,
        input: cleaned,
      }),
    });

    if (!response.ok) {
      throw new Error(`Moderation endpoint HTTP ${response.status}`);
    }

    const payload = (await response.json()) as {
      results?: Array<{
        flagged?: boolean;
        categories?: Record<string, boolean>;
      }>;
    };

    const first = payload?.results?.[0];
    if (first?.flagged) {
      const categories = Object.entries(first.categories || {})
        .filter(([, flagged]) => Boolean(flagged))
        .map(([cat]) => cat);
      return {
        allowed: false,
        source: 'omni-moderation-latest',
        flaggedCategories: categories,
        refusalMessage:
          'This request could not be processed because it triggered safety moderation policies. Please ask a respectful baby-naming, etymology, or Vedic cultural question.',
      };
    }
  }

  const domainCheck = detectProhibitedDomainIntent(cleaned);
  if (domainCheck.blocked) {
    return {
      allowed: false,
      source: 'domain_guardrail',
      flaggedCategories: [domainCheck.category || 'domain_guardrail'],
      refusalMessage: domainCheck.refusalMessage,
    };
  }

  return {
    allowed: true,
    source: apiKey ? 'omni-moderation-latest' : 'offline_guardrail',
    flaggedCategories: [],
  };
}
