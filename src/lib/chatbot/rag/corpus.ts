import { NAKSHATRA_DATA, RASHI_LIST } from '@/lib/astro';
import { ALL_BLOG_POSTS } from '@/lib/blog-posts';
import { NAMES_DB } from '@/lib/names-db';
import { RASHI_ARTICLES } from '@/lib/rashi-content';
import { ALL_LOCALES, Locale } from '@/lib/seo/locales';
import { NAKSHATRAS_DETAIL } from '@/tools/birth-chart-name-letters/nakshatraCalculator';

import guideBn from '@/tools/birth-chart-name-letters/locales/bn.json';
import guideEn from '@/tools/birth-chart-name-letters/locales/en.json';
import guideGu from '@/tools/birth-chart-name-letters/locales/gu.json';
import guideHi from '@/tools/birth-chart-name-letters/locales/hi.json';
import guideKn from '@/tools/birth-chart-name-letters/locales/kn.json';
import guideMl from '@/tools/birth-chart-name-letters/locales/ml.json';
import guideMr from '@/tools/birth-chart-name-letters/locales/mr.json';
import guidePa from '@/tools/birth-chart-name-letters/locales/pa.json';
import guideTa from '@/tools/birth-chart-name-letters/locales/ta.json';
import guideTe from '@/tools/birth-chart-name-letters/locales/te.json';

export type CorpusLanguage = Locale;

export type CorpusTopic =
  | 'nakshatra'
  | 'rashi'
  | 'namkaran'
  | 'nri'
  | 'south_indian'
  | 'numerology'
  | 'panchang'
  | 'etymology_methodology'
  | 'cultural_guide'
  | 'birth_chart_guide';

export interface EditorialChunk {
  id: string;
  language: CorpusLanguage;
  topic: CorpusTopic;
  title: string;
  sourcePath: string;
  text: string;
  keywords: string[];
}

interface BirthChartLocaleJson {
  title?: string;
  subtitle?: string;
  guideHeading?: string;
  guideP1?: string;
  guideP2?: string;
  guideP3?: string;
  faq1Q?: string;
  faq1A?: string;
  faq2Q?: string;
  faq2A?: string;
  faq3Q?: string;
  faq3A?: string;
  faq4Q?: string;
  faq4A?: string;
  faq5Q?: string;
  faq5A?: string;
}

const GUIDE_LOCALES: Record<CorpusLanguage, BirthChartLocaleJson> = {
  en: guideEn,
  hi: guideHi,
  ta: guideTa,
  te: guideTe,
  kn: guideKn,
  ml: guideMl,
  bn: guideBn,
  gu: guideGu,
  pa: guidePa,
  mr: guideMr,
};

const BLOG_TOPIC_MAP: Record<string, CorpusTopic> = {
  'namkaran-sanskar-guide': 'namkaran',
  'baby-naming-ceremony-planning': 'namkaran',
  'north-indian-naming-guide': 'namkaran',
  'vedic-naming-mistakes': 'namkaran',
  'nakshatras-namkaran': 'namkaran',
  'nri-baby-names': 'nri',
  'short-sanskrit-names-trend': 'nri',
  'unisex-sanskrit-names': 'nri',
  'naming-trends-2026': 'nri',
  'south-indian-naming-traditions': 'south_indian',
  'gotra-naming-traditions': 'south_indian',
  'numerology-baby-naming': 'numerology',
  'panchang-muhurat-naming': 'panchang',
  'meaning-of-sanskrit-roots': 'etymology_methodology',
  'sound-vibrations-naming': 'etymology_methodology',
  'rashi-vs-nakshatra-naming': 'rashi',
  'rashi-by-name-and-rashifal-guide': 'rashi',
  'twin-baby-names-hindu': 'cultural_guide',
  'mythological-names-guide': 'cultural_guide',
  'nature-inspired-names': 'cultural_guide',
  'goddess-names-girls': 'cultural_guide',
};

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeNameKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z]/g, '');
}

/**
 * Builds the deterministic, repository-grounded editorial RAG corpus across
 * all 27 Nakshatra profiles, 12 Rashi guides, 21 vetted blog articles,
 * Amarakosha/Monier-Williams & methodology notes, and all 10 site languages.
 */
export function buildEditorialCorpus(): EditorialChunk[] {
  const chunks: EditorialChunk[] = [];

  // 1. 27 Nakshatra Profiles
  const astroByKey = new Map(
    NAKSHATRA_DATA.map((n) => [normalizeNameKey(n.name), n])
  );
  for (const nak of NAKSHATRAS_DETAIL) {
    const astroMeta =
      astroByKey.get(normalizeNameKey(nak.name)) ||
      NAKSHATRA_DATA[nak.number - 1];
    const dashaYears = astroMeta?.dashaYears;
    const padaLines = nak.padas
      .map(
        (p) =>
          `Pada ${p.padaNumber} (${p.startDeg.toFixed(2)}°–${p.endDeg.toFixed(2)}°): Namaakshara "${p.syllableLatin}" (Devanagari: ${p.syllableDevanagari}, Bengali: ${p.syllableBengali}, Tamil: ${p.syllableTamil}, Telugu: ${p.syllableTelugu}, Gujarati: ${p.syllableGujarati}; sound: ${p.phoneticVibration})`
      )
      .join(' | ');

    const syllables = nak.padas.map((p) => p.syllableLatin);
    const text = [
      `Nakshatra Profile #${nak.number}: ${nak.name} (${nak.sanskrit}).`,
      `Sidereal Zodiac Span: ${nak.startDeg.toFixed(2)}°–${nak.endDeg.toFixed(2)}°.`,
      `Ruling Graha (Planet): ${nak.lord}${dashaYears ? ` (${dashaYears}-year Vimshottari Mahadasha)` : ''}.`,
      `Presiding Deity: ${nak.deity}. Traditional Symbol: ${nak.symbol}.`,
      `Element: ${nak.element}; Gana (Temperament): ${nak.gana}; Yoni: ${nak.yoni}; Nadi: ${nak.nadi}; Traditional Ratna: ${nak.luckyGemstone}.`,
      `Four Nakshatra Padas & Namaaksharas: ${padaLines}.`,
    ].join(' ');

    chunks.push({
      id: `nakshatra-${nak.id}`,
      language: 'en',
      topic: 'nakshatra',
      title: `${nak.name} (${nak.sanskrit}) Nakshatra Profile & 4 Padas`,
      sourcePath: `/en/nakshatra/${nak.id}`,
      text,
      keywords: [
        nak.name,
        nak.sanskrit,
        nak.lord,
        nak.deity,
        nak.gana,
        nak.nadi,
        ...syllables,
      ],
    });
  }

  // 2. 12 Rashi Guides (Prose + FAQs)
  for (const rashi of RASHI_LIST) {
    const article = RASHI_ARTICLES[rashi.key];
    const headerSummary = [
      `Rashi Guide: ${rashi.western} — Sanskrit ${rashi.sanskrit}.`,
      `Ruling Planet: ${rashi.lord}. Element: ${rashi.element}. Modality/Quality: ${rashi.quality}.`,
      `Fallback Rashi Starting Letters: ${rashi.syllables.join(', ')}.`,
      `Traditional Correspondences: Color ${rashi.luckyColor}, Day ${rashi.luckyDay}, Number ${rashi.luckyNumber}.`,
    ].join(' ');

    const bodyText = article ? stripHtml(article.longFormHtml) : '';
    chunks.push({
      id: `rashi-${rashi.key}-guide`,
      language: 'en',
      topic: 'rashi',
      title: `${rashi.western} Rashi Naming Guide`,
      sourcePath: `/en/rashi/${rashi.key}`,
      text: `${headerSummary} ${bodyText}`.trim(),
      keywords: [
        rashi.key,
        rashi.western,
        rashi.sanskrit,
        rashi.lord,
        rashi.element,
        ...rashi.syllables,
      ],
    });

    if (article?.faqs?.length) {
      const faqText = article.faqs
        .map((f) => `Q: ${f.question} A: ${f.answer}`)
        .join(' ');
      chunks.push({
        id: `rashi-${rashi.key}-faqs`,
        language: 'en',
        topic: 'rashi',
        title: `${rashi.western} Rashi Frequently Asked Questions`,
        sourcePath: `/en/rashi/${rashi.key}`,
        text: `${rashi.western} FAQs: ${faqText}`,
        keywords: [rashi.key, rashi.western, rashi.sanskrit, 'faq', ...rashi.syllables],
      });
    }
  }

  // 3. Vetted Blog & Cultural Guides (ALL_BLOG_POSTS split into intro + section chunks)
  for (const [slug, post] of Object.entries(ALL_BLOG_POSTS)) {
    const topic: CorpusTopic = BLOG_TOPIC_MAP[slug] || 'cultural_guide';
    const baseKeywords = [slug.replace(/-/g, ' '), post.category, post.title];

    chunks.push({
      id: `blog-${slug}-intro`,
      language: 'en',
      topic,
      title: post.title,
      sourcePath: `/en/blog/${slug}`,
      text: `${post.title} (${post.category}): ${post.intro}`,
      keywords: baseKeywords,
    });

    post.sections.forEach((section, index) => {
      chunks.push({
        id: `blog-${slug}-sec-${index + 1}`,
        language: 'en',
        topic,
        title: `${post.title} — ${section.heading}`,
        sourcePath: `/en/blog/${slug}`,
        text: `${post.title} — ${section.heading}: ${section.body}`,
        keywords: [...baseKeywords, section.heading],
      });
    });
  }

  // 4. Amarakosha, Monier-Williams, Editorial Policy & Astrological Methodology Notes
  const amarakoshaCount = NAMES_DB.filter((n) =>
    (n.scripturalCitation || '').toLowerCase().includes('amarakosha')
  ).length;
  const rigvedaCount = NAMES_DB.filter((n) =>
    (n.scripturalCitation || '').toLowerCase().includes('rigveda')
  ).length;
  const sangamCount = NAMES_DB.filter((n) => {
    const cit = (n.scripturalCitation || '').toLowerCase();
    return cit.includes('sangam') || cit.includes('tamil');
  }).length;

  chunks.push({
    id: 'etymology-amarakosha-monier-williams',
    language: 'en',
    topic: 'etymology_methodology',
    title: 'Amarakosha, Monier-Williams & Sanskrit Lexicon Sourcing Policy',
    sourcePath: '/en/about',
    text: [
      `Naamakaran maintains ${NAMES_DB.length} curated baby-name entries.`,
      `Lexical citations explicitly distinguish primary textual sources: Amarakosha by Amarasimha (${amarakoshaCount} entries), Rigveda (${rigvedaCount} entries), Sangam and Tamil devotional corpus (${sangamCount} entries), plus Monier Monier-Williams's A Sanskrit-English Dictionary for Sanskrit root etymology (etymologyRoot) and IAST transliteration.`,
      `Primary naming ritual conventions follow Classical Jyotish (Brihat Parashara Hora Shastra, Surya Siddhanta) and the Ashvalayana and Paraskara Grihya Sutras for Namkaran Sanskar.`,
      `Strict anti-hallucination rule: only meanings, etymology roots, and scriptural citations stored in the curated dataset may be presented as verified; any user-supplied name absent from the catalog must be labeled unverified without inventing Sanskrit roots.`,
    ].join(' '),
    keywords: [
      'Amarakosha',
      'Amarasimha',
      'Monier-Williams',
      'Monier Monier-Williams',
      'Rigveda',
      'Sangam',
      'Grihya Sutras',
      'Brihat Parashara Hora Shastra',
      'Surya Siddhanta',
      'etymology',
      'IAST',
      'unverified',
    ],
  });

  chunks.push({
    id: 'methodology-astronomical-boundaries',
    language: 'en',
    topic: 'etymology_methodology',
    title: 'Client-Side Sidereal Calculation, Unknown Birth Time & Cusp Boundaries',
    sourcePath: '/en/methodology',
    text: [
      `Naamakaran computes Moon sidereal longitude strictly in-browser from J2000 epochs using Jean Meeus astronomical equations with a linear Chitrapaksha/Lahiri ayanamsha model (ayanamsaDeg = 23.85 + (T * 50.3) / 3600) and a 13-term Moon perturbation series, dividing the 360° zodiac into 27 Nakshatras of 13°20' and 108 Padas of 3°20'.`,
      `When birth time is unknown (birthTimeKnown === false), Lagna (Ascendant) and exact 3°20' Nakshatra Pada cannot be asserted responsibly; guidance must suppress Lagna and evaluate Moon Rashi and Namaakshara fallbacks around midday instead.`,
      `Because planetary positions near a 3°20' Pada boundary are sensitive to minute-level birth timing and linear ayanamsha approximations, any Moon longitude within ±1° of a Pada boundary (isCuspBorderline === true) should disclose both the primary Pada syllable and adjacentPadaSyllables plus Rashi fallback letters.`,
      `Traditional Manglik indicators in astro.ts use a simplified Mars solar-offset estimate ((sunLong + 45) mod 360); users needing high-precision ephemeris for ritual timing should consult a traditional Panchang or Jyotishi.`,
    ].join(' '),
    keywords: [
      'Meeus',
      'Lahiri',
      'Chitrapaksha',
      'ayanamsha',
      'cusp',
      'borderline',
      'unknown birth time',
      'Lagna',
      'Pada',
      'Manglik',
    ],
  });

  chunks.push({
    id: 'methodology-chaldean-destiny-rules',
    language: 'en',
    topic: 'numerology',
    title: 'Chaldean Letter-Value Table (1–8) & Master Numbers (11, 22, 33)',
    sourcePath: '/en/blog/numerology-baby-naming',
    text: [
      `Canonical Chaldean numerology assigns compound letter values 1 to 8 (9 is traditionally omitted from letter assignments): 1 = A, I, J, Q, Y; 2 = B, K, R; 3 = C, G, L, S; 4 = D, M, T; 5 = E, H, N, X; 6 = U, V, W; 7 = O, Z; 8 = F, P.`,
      `When evaluating a full name (First Name + Surname), sum all letter values to obtain the Compound Number and reduce digits while preserving Master Numbers 11, 22, and 33 whenever the intermediate or final sum reaches 11, 22, or 33 before single-digit 1–9 reduction.`,
    ].join(' '),
    keywords: [
      'Chaldean',
      'Destiny Number',
      'Master Number',
      '11',
      '22',
      '33',
      'numerology',
      'compound number',
    ],
  });

  // 5. All 10 Site Languages — Vetted Native-Script Birth Chart Guides & FAQs
  for (const lang of ALL_LOCALES) {
    const doc = GUIDE_LOCALES[lang];
    if (!doc) continue;

    const guideText = [doc.title, doc.subtitle, doc.guideHeading, doc.guideP1, doc.guideP2, doc.guideP3]
      .filter(Boolean)
      .join(' ');
    if (guideText.trim()) {
      chunks.push({
        id: `birth-chart-guide-${lang}`,
        language: lang,
        topic: 'birth_chart_guide',
        title: doc.guideHeading || doc.title || `Birth Chart Guide (${lang})`,
        sourcePath: `/${lang}/birth-chart-name-letters`,
        text: guideText.trim(),
        keywords: [lang, 'nakshatra', 'rashi', 'pada', doc.title || ''],
      });
    }

    const faqParts = [
      doc.faq1Q && doc.faq1A ? `${doc.faq1Q} ${doc.faq1A}` : '',
      doc.faq2Q && doc.faq2A ? `${doc.faq2Q} ${doc.faq2A}` : '',
      doc.faq3Q && doc.faq3A ? `${doc.faq3Q} ${doc.faq3A}` : '',
      doc.faq4Q && doc.faq4A ? `${doc.faq4Q} ${doc.faq4A}` : '',
      doc.faq5Q && doc.faq5A ? `${doc.faq5Q} ${doc.faq5A}` : '',
    ].filter(Boolean);

    if (faqParts.length > 0) {
      chunks.push({
        id: `birth-chart-faqs-${lang}`,
        language: lang,
        topic: 'birth_chart_guide',
        title: `${doc.title || 'Birth Chart'} FAQs (${lang})`,
        sourcePath: `/${lang}/birth-chart-name-letters`,
        text: faqParts.join(' '),
        keywords: [lang, 'faq', 'nakshatra', 'rashi', 'pada'],
      });
    }
  }

  // 6. Native-Script Pada Syllable Maps from NAKSHATRAS_DETAIL (grounded script equivalents)
  const scriptTargets: Array<{
    lang: CorpusLanguage;
    field: 'syllableDevanagari' | 'syllableBengali' | 'syllableTamil' | 'syllableTelugu' | 'syllableGujarati';
    label: string;
  }> = [
    { lang: 'hi', field: 'syllableDevanagari', label: 'Devanagari (Hindi)' },
    { lang: 'mr', field: 'syllableDevanagari', label: 'Devanagari (Marathi)' },
    { lang: 'bn', field: 'syllableBengali', label: 'Bengali' },
    { lang: 'ta', field: 'syllableTamil', label: 'Tamil' },
    { lang: 'te', field: 'syllableTelugu', label: 'Telugu' },
    { lang: 'gu', field: 'syllableGujarati', label: 'Gujarati' },
  ];

  for (const target of scriptTargets) {
    const lines = NAKSHATRAS_DETAIL.map(
      (n) =>
        `${n.name} (${n.sanskrit}): ${n.padas
          .map((p) => `${p.padaNumber}:${p.syllableLatin}/${p[target.field]}`)
          .join(', ')}`
    ).join(' | ');

    chunks.push({
      id: `nakshatra-script-map-${target.lang}`,
      language: target.lang,
      topic: 'nakshatra',
      title: `27 Nakshatra Pada Syllables — ${target.label}`,
      sourcePath: `/${target.lang}/birth-chart-name-letters`,
      text: `27 Nakshatra Namaakshara Pada syllables in ${target.label}: ${lines}`,
      keywords: [target.lang, target.label, 'nakshatra', 'namaakshara', 'pada'],
    });
  }

  return chunks;
}
