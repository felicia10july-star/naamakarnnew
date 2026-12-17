/**
 * Deterministic Vedic Phonetic Onset -> 108-Pada Nakshatra / Rashi / Pada Mapper.
 *
 * Resolves the true spoken opening syllable (Akshara) from Devanagari (preferred),
 * IAST transliteration, or Roman spelling — preventing naive ASCII prefix bugs
 * such as matching "Veer" (वीर / Vīra -> Vi) to "Ve" (Mrigashira) instead of
 * Rohini Pada 3 (Vi), or matching "Dev" (देव -> De) to Punarvasu instead of
 * Ashlesha Pada 3 (De).
 */

import type { RashiKey } from './astro';

export interface PadaAksharaEntry {
  globalPada: number; // 1..108
  nakshatra: string;
  pada: 1 | 2 | 3 | 4;
  syllable: string; // canonical key e.g. 'chu', 'vi', 'de', 'ga', 'go'
  rashi: RashiKey;
}

/**
 * Standard North Indian Avakahada Chakra 108-Pada table.
 * Each Nakshatra spans 4 Padas (13°20' total = 4 × 3°20').
 */
const NAKSHATRA_108_ROWS: Array<{
  nakshatra: string;
  padas: Array<{ syllable: string; rashi: RashiKey }>;
}> = [
  { nakshatra: 'Ashwini', padas: [{ syllable: 'chu', rashi: 'mesha' }, { syllable: 'che', rashi: 'mesha' }, { syllable: 'cho', rashi: 'mesha' }, { syllable: 'la', rashi: 'mesha' }] },
  { nakshatra: 'Bharani', padas: [{ syllable: 'li', rashi: 'mesha' }, { syllable: 'lu', rashi: 'mesha' }, { syllable: 'le', rashi: 'mesha' }, { syllable: 'lo', rashi: 'mesha' }] },
  { nakshatra: 'Krittika', padas: [{ syllable: 'a', rashi: 'mesha' }, { syllable: 'i', rashi: 'vrishabha' }, { syllable: 'u', rashi: 'vrishabha' }, { syllable: 'e', rashi: 'vrishabha' }] },
  { nakshatra: 'Rohini', padas: [{ syllable: 'o', rashi: 'vrishabha' }, { syllable: 'va', rashi: 'vrishabha' }, { syllable: 'vi', rashi: 'vrishabha' }, { syllable: 'vu', rashi: 'vrishabha' }] },
  { nakshatra: 'Mrigashira', padas: [{ syllable: 've', rashi: 'vrishabha' }, { syllable: 'vo', rashi: 'vrishabha' }, { syllable: 'ka', rashi: 'mithuna' }, { syllable: 'ki', rashi: 'mithuna' }] },
  { nakshatra: 'Ardra', padas: [{ syllable: 'ku', rashi: 'mithuna' }, { syllable: 'gha', rashi: 'mithuna' }, { syllable: 'na', rashi: 'mithuna' }, { syllable: 'chha', rashi: 'mithuna' }] },
  { nakshatra: 'Punarvasu', padas: [{ syllable: 'ke', rashi: 'mithuna' }, { syllable: 'ko', rashi: 'mithuna' }, { syllable: 'ha', rashi: 'mithuna' }, { syllable: 'hi', rashi: 'karka' }] },
  { nakshatra: 'Pushya', padas: [{ syllable: 'hu', rashi: 'karka' }, { syllable: 'he', rashi: 'karka' }, { syllable: 'ho', rashi: 'karka' }, { syllable: 'da', rashi: 'karka' }] },
  { nakshatra: 'Ashlesha', padas: [{ syllable: 'di', rashi: 'karka' }, { syllable: 'du', rashi: 'karka' }, { syllable: 'de', rashi: 'karka' }, { syllable: 'do', rashi: 'karka' }] },
  { nakshatra: 'Magha', padas: [{ syllable: 'ma', rashi: 'simha' }, { syllable: 'mi', rashi: 'simha' }, { syllable: 'mu', rashi: 'simha' }, { syllable: 'me', rashi: 'simha' }] },
  { nakshatra: 'Poorva Phalguni', padas: [{ syllable: 'mo', rashi: 'simha' }, { syllable: 'ta', rashi: 'simha' }, { syllable: 'ti', rashi: 'simha' }, { syllable: 'tu', rashi: 'simha' }] },
  { nakshatra: 'Uttara Phalguni', padas: [{ syllable: 'te', rashi: 'simha' }, { syllable: 'to', rashi: 'kanya' }, { syllable: 'pa', rashi: 'kanya' }, { syllable: 'pi', rashi: 'kanya' }] },
  { nakshatra: 'Hasta', padas: [{ syllable: 'pu', rashi: 'kanya' }, { syllable: 'sha', rashi: 'kanya' }, { syllable: 'na', rashi: 'kanya' }, { syllable: 'tha', rashi: 'kanya' }] },
  { nakshatra: 'Chitra', padas: [{ syllable: 'pe', rashi: 'kanya' }, { syllable: 'po', rashi: 'kanya' }, { syllable: 'ra', rashi: 'tula' }, { syllable: 'ri', rashi: 'tula' }] },
  { nakshatra: 'Swati', padas: [{ syllable: 'ru', rashi: 'tula' }, { syllable: 're', rashi: 'tula' }, { syllable: 'ro', rashi: 'tula' }, { syllable: 'ta', rashi: 'tula' }] },
  { nakshatra: 'Vishakha', padas: [{ syllable: 'ti', rashi: 'tula' }, { syllable: 'tu', rashi: 'tula' }, { syllable: 'te', rashi: 'tula' }, { syllable: 'to', rashi: 'vrishchika' }] },
  { nakshatra: 'Anuradha', padas: [{ syllable: 'na', rashi: 'vrishchika' }, { syllable: 'ni', rashi: 'vrishchika' }, { syllable: 'nu', rashi: 'vrishchika' }, { syllable: 'ne', rashi: 'vrishchika' }] },
  { nakshatra: 'Jyeshtha', padas: [{ syllable: 'no', rashi: 'vrishchika' }, { syllable: 'ya', rashi: 'vrishchika' }, { syllable: 'yi', rashi: 'vrishchika' }, { syllable: 'yu', rashi: 'vrishchika' }] },
  { nakshatra: 'Moola', padas: [{ syllable: 'ye', rashi: 'dhanu' }, { syllable: 'yo', rashi: 'dhanu' }, { syllable: 'bha', rashi: 'dhanu' }, { syllable: 'bhi', rashi: 'dhanu' }] },
  { nakshatra: 'Purvashada', padas: [{ syllable: 'bhu', rashi: 'dhanu' }, { syllable: 'dha', rashi: 'dhanu' }, { syllable: 'pha', rashi: 'dhanu' }, { syllable: 'dha', rashi: 'dhanu' }] },
  { nakshatra: 'Uttarashada', padas: [{ syllable: 'bhe', rashi: 'dhanu' }, { syllable: 'bho', rashi: 'makara' }, { syllable: 'ja', rashi: 'makara' }, { syllable: 'ji', rashi: 'makara' }] },
  { nakshatra: 'Shravana', padas: [{ syllable: 'khi', rashi: 'makara' }, { syllable: 'khu', rashi: 'makara' }, { syllable: 'khe', rashi: 'makara' }, { syllable: 'kho', rashi: 'makara' }] },
  { nakshatra: 'Dhanishtha', padas: [{ syllable: 'ga', rashi: 'makara' }, { syllable: 'gi', rashi: 'makara' }, { syllable: 'gu', rashi: 'kumbha' }, { syllable: 'ge', rashi: 'kumbha' }] },
  { nakshatra: 'Shatabhisha', padas: [{ syllable: 'go', rashi: 'kumbha' }, { syllable: 'sa', rashi: 'kumbha' }, { syllable: 'si', rashi: 'kumbha' }, { syllable: 'su', rashi: 'kumbha' }] },
  { nakshatra: 'Purva Bhadrapada', padas: [{ syllable: 'se', rashi: 'kumbha' }, { syllable: 'so', rashi: 'kumbha' }, { syllable: 'da', rashi: 'kumbha' }, { syllable: 'di', rashi: 'meena' }] },
  { nakshatra: 'Uttara Bhadrapada', padas: [{ syllable: 'du', rashi: 'meena' }, { syllable: 'tha', rashi: 'meena' }, { syllable: 'jha', rashi: 'meena' }, { syllable: 'na', rashi: 'meena' }] },
  { nakshatra: 'Revati', padas: [{ syllable: 'de', rashi: 'meena' }, { syllable: 'do', rashi: 'meena' }, { syllable: 'cha', rashi: 'meena' }, { syllable: 'chi', rashi: 'meena' }] },
];

export const PADA_AKSHARA_TABLE: readonly PadaAksharaEntry[] = NAKSHATRA_108_ROWS.flatMap(
  (row, nIdx) =>
    row.padas.map((p, pIdx) => ({
      globalPada: nIdx * 4 + pIdx + 1,
      nakshatra: row.nakshatra,
      pada: (pIdx + 1) as 1 | 2 | 3 | 4,
      syllable: p.syllable,
      rashi: p.rashi,
    }))
);

// Devanagari consonant & vowel onset maps -> canonical Roman phonetic syllable
const DEVA_VOWELS: Record<string, string> = {
  अ: 'a', आ: 'a',
  इ: 'i', ई: 'i',
  उ: 'u', ऊ: 'u',
  ऋ: 'ri',
  ए: 'e', ऐ: 'e',
  ओ: 'o', औ: 'o',
};

const DEVA_CONSONANTS: Record<string, string> = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'n',
  च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'n',
  ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n',
  त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm',
  य: 'y', र: 'r', ल: 'l', व: 'v',
  श: 'sh', ष: 'sh', स: 's', ह: 'h',
};

const DEVA_MATRAS: Record<string, string> = {
  'ा': 'a',
  'ि': 'i', 'ी': 'i',
  'ु': 'u', 'ू': 'u',
  'ृ': 'i', // vocalic ṛ (e.g. हृदय -> hi approximation; flagged in note)
  'े': 'e', 'ै': 'e',
  'ो': 'o', 'ौ': 'o',
  '्': '', // virama / conjunct onset
};

export interface PhoneticResolution {
  onset: string;
  source: 'devanagari' | 'iast' | 'roman';
  nakshatra: string;
  pada: 1 | 2 | 3 | 4;
  rashi: RashiKey;
  approximate: boolean;
  note?: string;
}

/** Extracts the canonical phonetic opening Akshara from Devanagari script. */
export function extractDevanagariOnset(native: string): { onset: string; note?: string; approximate?: boolean } | null {
  const s = (native || '').trim();
  if (!s || !/[\u0900-\u097F]/.test(s)) return null;

  // Conjunct Ksh- (क्ष, e.g. क्षितिज -> kshi -> approximated to chi/khi -> Revati/Shravana)
  if (s.startsWith('क्ष')) {
    const matra = s[3] ? DEVA_MATRAS[s[3]] : undefined;
    const v = matra !== undefined && matra !== '' ? matra : 'a';
    return {
      onset: `ksh${v}`,
      approximate: true,
      note: 'Conjunct क्ष (kṣ) is not a primary 108-Pada syllable; conventionally mapped to Shravana (kh) / Chitra-Revati (ch) sound group.',
    };
  }
  // Conjunct Shr- (श्र, e.g. श्रुति -> shru -> su/sha)
  if (s.startsWith('श्र')) {
    const matra = s[3] ? DEVA_MATRAS[s[3]] : undefined;
    const v = matra !== undefined && matra !== '' ? matra : 'a';
    return {
      onset: `shr${v}`,
      approximate: true,
      note: 'Conjunct श्र (śr) approximates the s/sh consonant group based on following vowel.',
    };
  }

  // Standalone vowel opening
  const first = s[0];
  if (DEVA_VOWELS[first]) {
    return { onset: DEVA_VOWELS[first] };
  }

  // Special conjunct ह + ृ (हृदय -> Hriday)
  if (s.startsWith('हृ')) {
    return {
      onset: 'hi',
      approximate: true,
      note: 'हृ (hṛ) is not listed directly among the 108 primary syllables; mapped consistently to Punarvasu Pada 4 (Hi, Karka) via vocalic ṛ -> i phonetic approximation.',
    };
  }

  const cons = DEVA_CONSONANTS[first];
  if (!cons) return null;

  const second = s[1];
  if (second && DEVA_MATRAS[second] !== undefined) {
    // Handle औ/ौ -> 'o' (Gautam -> गो/गौ -> Go)
    if (second === 'ौ' || second === 'ो') {
      return { onset: `${cons}o` };
    }
    if (second === 'ै' || second === 'े') {
      return { onset: `${cons}e` };
    }
    if (second === '्') {
      // Initial conjunct cluster (e.g. प्रिया, कृष्ण, स्मृति): take base consonant + vowel of next char
      const third = s[2];
      const fourth = s[3];
      const nextVowel = fourth && DEVA_MATRAS[fourth] !== undefined && DEVA_MATRAS[fourth] !== ''
        ? DEVA_MATRAS[fourth]
        : 'a';
      if (third === 'र' || third === 'य' || third === 'व') {
        return { onset: `${cons}${nextVowel}`, approximate: true };
      }
      return { onset: `${cons}a`, approximate: true };
    }
    return { onset: `${cons}${DEVA_MATRAS[second]}` };
  }

  // Inherent schwa vowel 'a' (e.g. गार्गी has matra ा -> 'ga', कमल -> 'ka')
  return { onset: `${cons}a` };
}

/** Extracts canonical phonetic opening Akshara from IAST (e.g. Vīra -> vi, Deva -> de, Gārgī -> ga). */
export function extractIastOnset(iast: string): { onset: string; approximate?: boolean; note?: string } | null {
  const s = (iast || '').trim().toLowerCase().normalize('NFC');
  if (!s) return null;

  // Map IAST diacritics cleanly BEFORE vowel stripping
  const norm = s
    .replace(/kṣ/g, 'ksh')
    .replace(/śr/g, 'shr')
    .replace(/cch|chh/g, 'chh')
    .replace(/ch/g, 'ch')
    .replace(/c(?=[aāiīuūeo])/g, 'ch')
    .replace(/ś|ṣ/g, 'sh')
    .replace(/ṅ|ñ|ṇ/g, 'n')
    .replace(/ṭ/g, 't')
    .replace(/ḍ/g, 'd')
    .replace(/ā/g, 'a')
    .replace(/ī/g, 'i')
    .replace(/ū/g, 'u')
    .replace(/ṛ|ṝ/g, 'i')
    .replace(/^au|^ai/, (m) => (m === 'au' ? 'o' : 'e'));

  if (norm.startsWith('hi') && s.startsWith('hṛ')) {
    return {
      onset: 'hi',
      approximate: true,
      note: 'IAST hṛ (हृ) mapped consistently to Punarvasu Pada 4 (Hi, Karka).',
    };
  }
  if (norm.startsWith('ksh')) {
    const v = (norm[3] || 'a').replace(/[^aeiou]/, 'a');
    return { onset: `ksh${v}`, approximate: true };
  }
  if (norm.startsWith('shr')) {
    const v = (norm[3] || 'a').replace(/[^aeiou]/, 'a');
    return { onset: `shr${v}`, approximate: true };
  }
  return extractRomanOnset(norm, true);
}

/** Extracts canonical phonetic opening Akshara from plain English/Roman spelling. */
export function extractRomanOnset(
  roman: string,
  fromIast = false
): { onset: string; approximate?: boolean; note?: string } | null {
  const s = (roman || '').trim().toLowerCase().replace(/[^a-z]/g, '');
  if (!s) return null;

  // Common English digraphs representing Indian long vowels & consonants
  if (/^(ksh)/.test(s)) {
    const v = s[3] && /[aeiou]/.test(s[3]) ? s[3] : 'a';
    return { onset: `ksh${v}`, approximate: true };
  }
  if (/^(shr)/.test(s)) {
    const v = s[3] && /[aeiou]/.test(s[3]) ? s[3] : 'a';
    return { onset: `shr${v}`, approximate: true };
  }
  if (/^hrid|^hri/.test(s)) {
    return {
      onset: 'hi',
      approximate: true,
      note: 'Hri/Hṛ onset mapped consistently to Punarvasu Pada 4 (Hi, Karka).',
    };
  }
  if (/^(aa|a(?![iu]))/.test(s)) return { onset: 'a' };
  if (/^(au|o)/.test(s)) return { onset: 'o' };
  if (/^(ee|ii|i)/.test(s)) return { onset: 'i' };
  if (/^(oo|uu|u)/.test(s)) return { onset: 'u' };
  if (/^(ai|e)/.test(s)) return { onset: 'e' };

  const consMatch = s.match(/^(chh|ch|kh|gh|jh|th|dh|ph|bh|sh|[kgcjtdnpbmyrlvsh])/);
  if (!consMatch) return null;
  const cons = consMatch[1];
  const rest = s.slice(cons.length);

  // Key Indic-English long-vowel disambiguations (e.g. Veer -> Vī -> Vi, NOT Ve!)
  let vowel = 'a';
  if (!fromIast && /^(ee|ea|ie)/.test(rest)) {
    vowel = 'i';
  } else if (/^(oo|ou)/.test(rest)) {
    vowel = 'u';
  } else if (/^(au|ow|oa)/.test(rest)) {
    vowel = 'o';
  } else if (/^(ai|ey|ei)/.test(rest)) {
    vowel = 'e';
  } else if (/^(aa)/.test(rest)) {
    vowel = 'a';
  } else if (rest[0] && 'aeiou'.includes(rest[0])) {
    vowel = rest[0];
  } else {
    vowel = 'a';
  }

  return { onset: `${cons}${vowel}` };
}

// Normalization fallback for rare conjunct/sibilant/aspirated onsets
const ONSET_FALLBACKS: Record<string, string> = {
  ksha: 'kha',
  kshi: 'khi',
  kshu: 'khu',
  kshe: 'khe',
  ksho: 'kho',
  shra: 'sa',
  shri: 'si',
  shru: 'su',
  shre: 'se',
  shro: 'so',
  shi: 'si',
  shu: 'su',
  she: 'se',
  sho: 'so',
  cha: 'cha',
  chi: 'chi',
  chu: 'chu',
  che: 'che',
  cho: 'cho',
  ja: 'ja',
  ji: 'ji',
  ju: 'ja',
  je: 'ja',
  jo: 'ja',
  ba: 'bha',
  bi: 'bhi',
  bu: 'bhu',
  be: 'bhe',
  bo: 'bho',
  da: 'da',
  di: 'di',
  du: 'du',
  de: 'de',
  do: 'do',
  ga: 'ga',
  gi: 'gi',
  gu: 'gu',
  ge: 'ge',
  go: 'go',
  ka: 'ka',
  ki: 'ki',
  ku: 'ku',
  ke: 'ke',
  ko: 'ko',
  wa: 'va',
  wi: 'vi',
  wu: 'vu',
  we: 've',
  wo: 'vo',
  fa: 'pha',
  za: 'ja',
};

/**
 * Resolves a baby name's canonical Nakshatra, Pada, and Rashi using the deterministic
 * hierarchy: Devanagari -> IAST -> Roman spelling.
 *
 * When a syllable occurs in two Nakshatras (e.g. `De` -> Ashlesha P3 [Karka] or
 * Revati P1 [Meena]), passing `preferredRashi` selects the matching Rashi entry cleanly.
 */
export function resolvePhoneticNakshatra(params: {
  nameLatin: string;
  nameNative?: string;
  iast?: string;
  preferredRashi?: RashiKey;
}): PhoneticResolution | null {
  let extracted: { onset: string; approximate?: boolean; note?: string } | null = null;
  let source: PhoneticResolution['source'] = 'roman';

  if (params.nameNative) {
    extracted = extractDevanagariOnset(params.nameNative);
    if (extracted) source = 'devanagari';
  }
  if (!extracted && params.iast) {
    extracted = extractIastOnset(params.iast);
    if (extracted) source = 'iast';
  }
  if (!extracted) {
    extracted = extractRomanOnset(params.nameLatin);
    source = 'roman';
  }
  if (!extracted) return null;

  const canonicalOnset = extracted.onset.toLowerCase();
  const lookupKey = PADA_AKSHARA_TABLE.some((p) => p.syllable === canonicalOnset)
    ? canonicalOnset
    : ONSET_FALLBACKS[canonicalOnset] || canonicalOnset;

  const matches = PADA_AKSHARA_TABLE.filter((p) => p.syllable === lookupKey);
  if (matches.length === 0) return null;

  const chosen =
    (params.preferredRashi
      ? matches.find((m) => m.rashi === params.preferredRashi)
      : undefined) || matches[0];

  return {
    onset: canonicalOnset,
    source,
    nakshatra: chosen.nakshatra,
    pada: chosen.pada,
    rashi: chosen.rashi,
    approximate: Boolean(extracted.approximate || lookupKey !== canonicalOnset),
    note: extracted.note,
  };
}
