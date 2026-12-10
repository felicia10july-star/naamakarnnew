import { RASHI_DATA, RashiKey } from './astro';

export interface RashiArticle {
  longFormHtml: string;
  faqs: { question: string; answer: string }[];
}

const SIGN_NARRATIVE_FOCUS: Record<
  RashiKey,
  {
    natureNote: string;
    soundTradition: string;
    familyConsideration: string;
  }
> = {
  mesha: {
    natureNote:
      'Classical Jyotish primers classify Mesha as a Chara (movable) Agni (Fire) sign ruled by Mangala (Mars). Naming manuals often associate Mesha with initiative, clarity of purpose, and straightforward pronunciation.',
    soundTradition:
      'Because Mesha encompasses Ashwini, Bharani, and the first quarter of Krittika, vowel-initial syllables (A, E, I) and crisp liquids like La appear prominently in traditional family charts.',
    familyConsideration:
      'Parents blending traditional syllables with international legibility often choose concise names starting with A or E that stay effortless across Devanagari and Roman spelling.',
  },
  vrishabha: {
    natureNote:
      'Traditional horary and naming texts categorize Vrishabha as a Sthira (fixed) Prithvi (Earth) sign governed by Shukra (Venus), linking it symbolically with steadiness, artistic appreciation, and domestic warmth.',
    soundTradition:
      'Spanning three quarters of Krittika, all of Rohini, and the opening half of Mrigashira, Vrishabha predominantly assigns labial consonants (B, V, U, W) alongside the round vowel O.',
    familyConsideration:
      'Names beginning with V and B offer a wide spectrum of classical Sanskrit vocabulary as well as short, lyrical modern choices recognized easily worldwide.',
  },
  mithuna: {
    natureNote:
      'In Jyotish classifications, Mithuna is a Dwiswabhava (dual) Vayu (Air) sign ruled by Budha (Mercury). Texts classically associate this sign with curiosity, language, learning, and adaptability.',
    soundTradition:
      'Covering parts of Mrigashira, Ardra, and Punarvasu, Mithuna Padas group velar stops (K, Kh, Gh) alongside expressive palatal sounds like Chh and vocalic starts such as Ke or Ko.',
    familyConsideration:
      'Because English orthography handles K, Ch, and Gh slightly differently from Sanskrit phonology, checking the underlying Devanagari root avoids accidental syllable shifts.',
  },
  karka: {
    natureNote:
      'Vedic tradition designates Karka as a Chara (movable) Jala (Water) Moon sign whose ruler is Chandra (the Moon). Classical commentary emphasizes sensitivity, memory, and close familial bonds.',
    soundTradition:
      'With Punarvasu Pada 4, Pushya, and Ashlesha falling in this 30-degree arc, traditional charts highlight aspirates like Ha/Hi/Hu/He/Ho alongside dental consonants Da/Di/Du/De/Do.',
    familyConsideration:
      'Families frequently compare Pushya (Da, H) and Ashlesha (Di, De) syllables carefully with an elder or Panchang table when the Moon sits near 106.67° sidereal.',
  },
  simha: {
    natureNote:
      'Ruled by Surya (the Sun), Simha stands as a Sthira (fixed) Agni (Fire) sign in Sidereal astrology. Naming traditions symbolically pair Simha with dignity, generosity, and creative expression.',
    soundTradition:
      'Encompassing Magha, Poorva Phalguni, and the first quarter of Uttara Phalguni, Simha primarily assigns nasal M sounds (Ma, Mi, Mu, Me, Mo) and crisp T-series consonants (Ta, Ti, Tu, Te).',
    familyConsideration:
      'Both Ma-initial and Ta-initial Sanskrit names span ancient scriptural titles and concise two-syllable names popular among contemporary families.',
  },
  kanya: {
    natureNote:
      'Classical texts describe Kanya as a Dwiswabhava (dual) Prithvi (Earth) sign guided by Budha (Mercury), traditionally symbolising careful study, craft, discernment, and practical service.',
    soundTradition:
      'Because Uttara Phalguni Padas 2–4, Hasta, and the first half of Chitra fall inside Kanya, charts feature labial stops (Pa, Pe, Po, Pu) along with Sha and Tha.',
    familyConsideration:
      'Notice the orthographic distinction between hard Tha/Pha transliterations and soft Ta sounds; comparing Roman spellings against native-script Nagari guarantees accurate Pada matching.',
  },
  tula: {
    natureNote:
      'Ruled by Shukra (Venus), Tula is a Chara (movable) Vayu (Air) sign traditionally linked in classical iconography with the balance scale, diplomacy, proportion, and music.',
    soundTradition:
      'Covering Chitra Padas 3–4, Swati, and Vishakha Padas 1–3, Tula assigns fluid retroflex R sounds (Ra, Re, Ri, Ro, Ru) and soft T syllables (Ta, Ti, Tu, Te).',
    familyConsideration:
      'Names beginning with R and T remain among the most versatile across North and South Indian languages as well as NRI communities abroad.',
  },
  vrishchika: {
    natureNote:
      'Traditional texts identify Vrishchika as a Sthira (fixed) Jala (Water) Moon sign governed by Mangala (Mars), associating it culturally with determination, depth of inquiry, and resilience.',
    soundTradition:
      'Containing Vishakha Pada 4, Anuradha, and Jyeshtha, Vrishchika primarily assigns nasal N sounds (Na, Ni, Nu, Ne, No) and semivowel Y sounds (Ya, Yi, Yu).',
    familyConsideration:
      'Parents drawn to short Sanskrit names often gravitate toward N-series choices, while devotees of classical Pushkara and Puranic literature also find distinctive Y-series options.',
  },
  dhanu: {
    natureNote:
      'Dhanu is classified as a Dwiswabhava (dual) Agni (Fire) sign ruled by Brihaspati (Jupiter). Vedic commentary links Dhanu symbolically with philosophy, teaching, archery, and broad vision.',
    soundTradition:
      'Spanning Moola, Purvashada, and Uttarashada Pada 1, Dhanu features aspirated consonants Bh, Dh, and Ph alongside palatal Y sounds (Ye, Yo).',
    familyConsideration:
      'Since Dh and Bh carry distinct Sanskrit aspiration compared to plain D and B, confirming the first consonant in Hindi or Sanskrit script helps preserve traditional Namkaran custom.',
  },
  makara: {
    natureNote:
      'Ruled by Shani (Saturn), Makara is a Chara (movable) Prithvi (Earth) sign traditionally associated with patience, structured craftsmanship, endurance, and steady progress.',
    soundTradition:
      'Covering Uttarashada Padas 2–4, Shravana, and Dhanishtha Padas 1–2, Makara maps to Kh syllables (Khi, Khu, Khe, Kho), palatal J (Ja, Ji), B (Be, Bo), and soft G sounds.',
    familyConsideration:
      'Names beginning with J and G frequently appear across family traditions, while Kh-initial names retain rich classical associations.',
  },
  kumbha: {
    natureNote:
      'Classic Jyotish treatises classify Kumbha as a Sthira (fixed) Vayu (Air) sign overseen by Shani (Saturn), connecting it symbolically with reflection, civic contribution, and original thought.',
    soundTradition:
      'Spanning Dhanishtha Padas 3–4, Shatabhisha, and Purva Bhadrapada Padas 1–3, Kumbha features S/Sh sibilants (Sa, Si, Su, Se, So), G syllables (Gu, Ge, Go), and Da.',
    familyConsideration:
      'Families should note the classical contrast between dental Sa and palatal Sha when selecting names from regional lists.',
  },
  meena: {
    natureNote:
      'Governed by Brihaspati (Jupiter), Meena represents the twelfth sign — a Dwiswabhava (dual) Jala (Water) Rashi traditionally paired with empathy, contemplation, art, and compassion.',
    soundTradition:
      'Comprising Purva Bhadrapada Pada 4, Uttara Bhadrapada, and Revati, Meena unites dental D consonants (Da, Di, Du, De, Do), Ch sounds (Cha, Chi), Tha, Jha, and adapted Z spellings.',
    familyConsideration:
      'With Ch, D, and J options side by side, Meena offers flexible pathways for honoring lineage traditions alongside contemporary pronunciation.',
  },
};

function buildRashiArticle(key: RashiKey): RashiArticle {
  const rd = RASHI_DATA[key];
  const focus = SIGN_NARRATIVE_FOCUS[key];
  const syllablesStr = rd.syllables.join(', ');

  const longFormHtml = `
    <p class="mb-4">${focus.natureNote} Within Hindu naming custom (<em>Namkaran Sanskar</em>), families consult the child&apos;s Janma Rashi (${rd.sanskrit} / ${rd.western}) primarily to identify culturally resonant starting phonemes rather than to forecast personal destiny.</p>
    <p class="mb-4"><strong>Phonetic Syllables (Namaaksharas):</strong> ${focus.soundTradition} Across our curated catalog, traditional ${rd.sanskrit} Rashi names start with the key syllables <strong>${syllablesStr}</strong>, honoring centuries of oral and textual categorization tied to lunar longitude degrees.</p>
    <p class="mb-4"><strong>Comparative Tradition &amp; Numerology:</strong> Some families additionally compare traditional Moon-sign letters with Chaldean letter numbers as a supplementary cultural reference, remembering that ${rd.sanskrit} associates traditionally with ruler <strong>${rd.lord}</strong>, day <strong>${rd.luckyDay}</strong>, color <strong>${rd.luckyColor}</strong>, and symbol number <strong>${rd.luckyNumber}</strong>.</p>
    <p>${focus.familyConsideration} If birth date, exact clock time, and birthplace are known, calculating sidereal Moon degrees helps confirm which specific Nakshatra Pada applies rather than relying on solar dates alone.</p>
  `.trim();

  const faqs = [
    {
      question: `What are the traditional starting letters for ${rd.sanskrit} (${rd.western}) Rashi?`,
      answer: `Under traditional Vedic Nakshatra groupings, common Romanized starting letters for ${rd.sanskrit} Moon sign names include ${syllablesStr}, derived from the Nakshatra Padas spanning this 30-degree sidereal sign.`,
    },
    {
      question: `Who is the traditional planetary ruler of ${rd.sanskrit} Rashi?`,
      answer: `Jyotish treatises assign ${rd.lord} as the planetary lord (Adhipati) of ${rd.sanskrit}, a ${rd.quality} ${rd.element} sign traditionally linked with ${rd.luckyDay} and ${rd.luckyColor}.`,
    },
    {
      question: `Do we have to choose a traditional Sanskrit spelling for a ${rd.sanskrit} baby name?`,
      answer: `Many parents choose accessible contemporary or NRI-friendly transliterations that retain the initial phonetic sound (${syllablesStr}) alongside meaningful Sanskrit roots.`,
    },
    {
      question: `How does ${rd.sanskrit} differ from Western ${rd.western.split('(')[1]?.replace(')', '') || 'zodiac'} sun signs?`,
      answer: `Vedic Rashi naming uses the child's sidereal Moon sign (Janma Rashi) calculated with Lahiri ayanamsha at birth time, whereas Western astrology focuses primarily on the tropical Sun sign.`,
    },
  ];

  return { longFormHtml, faqs };
}

export const RASHI_ARTICLES: Record<RashiKey, RashiArticle> = {
  mesha: buildRashiArticle('mesha'),
  vrishabha: buildRashiArticle('vrishabha'),
  mithuna: buildRashiArticle('mithuna'),
  karka: buildRashiArticle('karka'),
  simha: buildRashiArticle('simha'),
  kanya: buildRashiArticle('kanya'),
  tula: buildRashiArticle('tula'),
  vrishchika: buildRashiArticle('vrishchika'),
  dhanu: buildRashiArticle('dhanu'),
  makara: buildRashiArticle('makara'),
  kumbha: buildRashiArticle('kumbha'),
  meena: buildRashiArticle('meena'),
};
