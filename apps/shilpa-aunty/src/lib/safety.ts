export interface SafetyCheckResult {
  triggered: boolean;
  category?: 'self_harm' | 'domestic_violence';
  message?: string;
}

const SELF_HARM_PATTERNS: ReadonlyArray<RegExp> = [
  /\bsuicid(e|al)\b/i,
  /\bkill\s+myself\b/i,
  /\bend\s+my\s+life\b/i,
  /\bwant\s+to\s+die\b/i,
  /\bbetter\s+off\s+dead\b/i,
  /\bself[\s-]?harm\b/i,
  /\bcut(ting)?\s+myself\b/i,
  /\bhurt(ing)?\s+myself\b/i,
  /\bno\s+reason\s+to\s+live\b/i,
  /\bkhudkushi\b/i,
  /\baatmhatya\b/i,
  /\bmar\s*ja(na|ana|un)\s*(chaht|chah)\w*/i,
  /\bmarna\s*chaht\w*/i,
  /\bzindagi\s*khatam\b/i,
  /\bapni\s*jaan\s*(le|de)\s*(na|ni|lunga|lungi|dun)\w*/i,
  /\bjeene\s*ka\s*mann?\s*nahi\b/i,
];

const DOMESTIC_VIOLENCE_PATTERNS: ReadonlyArray<RegExp> = [
  /\bdomestic\s+(violence|abuse)\b/i,
  /\b(husband|wife|partner|boyfriend|girlfriend|bf|gf|in[- ]laws|sasural)\b.{0,35}\b(beat(s|ing)?|hit(s|ting)?|slap(s|ped|ping)?|strangl\w*|chok\w*|threaten\w*\s+to\s+kill|acid|maar(ta|ti|te)?\s*hai|maarte|peet(ta|ti|te)|haath\s*utha\w*)\b/i,
  /\b(beat(s|ing)?|hit(s|ting)?|slap(s|ped)?|assault\w*|strangl\w*|chok\w*)\s+me\b/i,
  /\b(forced?\s+(me\s+to\s+have\s+)?sex|marital\s+rape|sexual\s+assault|\brape[sd]?\b|jabardasti\s+(sex|physical|relation))/i,
  /\b(threaten(ing|ed)?|blackmail\w*)\b.{0,35}\b(kill|hurt|nudes|private\s+photos|leak)\b/i,
  /\bmujhe\s*(roz\s*)?(maar(ta|ti|te)|peet(ta|ti|te))\s*hai\b/i,
];

const CRISIS_RESPONSE_SELF_HARM = `I'm really sorry you're going through so much pain right now. You don't have to carry this alone, and there are caring people ready to listen right now—completely confidentially.

**Free 24×7 Support in India:**
- **Tele-MANAS (Mental Health Helpline):** Call **14416** (or 1-800-891-4416)
- **Women's Helpline:** Call **181**
- **Immediate Emergency:** Call **112**

Agar aap abhi unsafe feel kar rahe ho, please kisi trusted dost, family member, ya upar diye gaye **Tele-MANAS (14416)** par abhi call karo. You matter, and help is right there.`;

const CRISIS_RESPONSE_ABUSE = `I'm really sorry this is happening to you—no one deserves to be hurt, threatened, or forced. Your safety comes first, and you don't have to face this alone.

**Free 24×7 Confidential Support in India:**
- **Women's Helpline:** Call **181**
- **Tele-MANAS (Mental Health Support):** Call **14416** (or 1-800-891-4416)
- **Immediate Emergency / Police:** Call **112**

Agar aap abhi khatre mein hain, please kisi safe jagah par jaane ki koshish karein aur turant **181** ya **112** par call karein.`;

/**
 * Lightweight pre-LLM safety intercept for self-harm, suicide, or immediate abuse/violence.
 * Returns immediately so the LLM is bypassed and verified Indian helplines are shown.
 */
export function checkCrisisSafety(text: string): SafetyCheckResult {
  const input = (text || '').trim();
  if (!input) return { triggered: false };

  for (const pattern of SELF_HARM_PATTERNS) {
    if (pattern.test(input)) {
      return {
        triggered: true,
        category: 'self_harm',
        message: CRISIS_RESPONSE_SELF_HARM,
      };
    }
  }

  for (const pattern of DOMESTIC_VIOLENCE_PATTERNS) {
    if (pattern.test(input)) {
      return {
        triggered: true,
        category: 'domestic_violence',
        message: CRISIS_RESPONSE_ABUSE,
      };
    }
  }

  return { triggered: false };
}
