import { notFound } from 'next/navigation';
import { NAMES_DB, getNativeScript, getReviewedNameTranslation } from '@/lib/names-db';
import { RASHI_DATA, NAKSHATRA_DATA, RashiKey, nakshatraToSlug, computeChaldeanBreakdown } from '@/lib/astro';
import Navbar from '@/components/Navbar';
import ShareButton from '@/components/ShareButton';
import Link from 'next/link';
import { resolvePhoneticNakshatra } from '@/lib/vedic-phonetics';
import type { Metadata } from 'next';
import {
  ALL_LOCALES,
  isNameIndexable,
  isNameLocaleIndexable,
  isLetterIndexable,
  getIndexableNameLocales,
  hasRealCitationAndEtymology,
  CANONICAL_HOST,
} from '@/lib/seo/indexing';
import { REAL_CONTENT_DATES, formatReadableDate, AUTHORS, DEFAULT_AUTHOR_SLUG, getAuthorHref } from '@/lib/authors';

type Props = {
  params: Promise<{ lang: string; id: string }>;
};

// ============================================================
// PRE-RENDER ONLY INDEXABLE NAME PAGES AT BUILD TIME
// Non-indexed (~10,130 noindex) variants render cleanly on demand via
// dynamicParams = true so Vercel deployment output stays compact.
// ============================================================
export const dynamicParams = true;

export async function generateStaticParams() {
  const params: { lang: string; id: string }[] = [];
  for (const name of NAMES_DB) {
    for (const lang of getIndexableNameLocales(name.id)) {
      params.push({ lang, id: name.id });
    }
  }
  return params;
}

// ============================================================
// LOCALIZED RASHI NAMES
// Used in titles/descriptions to match regional search intent
// ============================================================
const RASHI_LOCALE_NAMES: Record<string, Record<RashiKey, string>> = {
  en: { mesha: 'Mesha (Aries)', vrishabha: 'Vrishabha (Taurus)', mithuna: 'Mithuna (Gemini)', karka: 'Karka (Cancer)', simha: 'Simha (Leo)', kanya: 'Kanya (Virgo)', tula: 'Tula (Libra)', vrishchika: 'Vrishchika (Scorpio)', dhanu: 'Dhanu (Sagittarius)', makara: 'Makara (Capricorn)', kumbha: 'Kumbha (Aquarius)', meena: 'Meena (Pisces)' },
  hi: { mesha: 'मेष', vrishabha: 'वृषभ', mithuna: 'मिथुन', karka: 'कर्क', simha: 'सिंह', kanya: 'कन्या', tula: 'तुला', vrishchika: 'वृश्चिक', dhanu: 'धनु', makara: 'मकर', kumbha: 'कुंभ', meena: 'मीन' },
  mr: { mesha: 'मेष', vrishabha: 'वृषभ', mithuna: 'मिथुन', karka: 'कर्क', simha: 'सिंह', kanya: 'कन्या', tula: 'तुला', vrishchika: 'वृश्चिक', dhanu: 'धनु', makara: 'मकर', kumbha: 'कुंभ', meena: 'मीन' },
  gu: { mesha: 'મેષ', vrishabha: 'વૃષભ', mithuna: 'મિથુન', karka: 'કર્ક', simha: 'સિંહ', kanya: 'કન્યા', tula: 'તુલા', vrishchika: 'વૃશ્ચિક', dhanu: 'ધનુ', makara: 'મકર', kumbha: 'કુંભ', meena: 'મીન' },
  bn: { mesha: 'মেষ', vrishabha: 'বৃষভ', mithuna: 'মিথুন', karka: 'কর্কট', simha: 'সিংহ', kanya: 'কন্যা', tula: 'তুলা', vrishchika: 'বৃশ্চিক', dhanu: 'ধনু', makara: 'মকর', kumbha: 'কুম্ভ', meena: 'মীন' },
  ta: { mesha: 'மேஷம்', vrishabha: 'ரிஷபம்', mithuna: 'மிதுனம்', karka: 'கடகம்', simha: 'சிம்மம்', kanya: 'கன்னி', tula: 'துலாம்', vrishchika: 'விருச்சிகம்', dhanu: 'தனுசு', makara: 'மகரம்', kumbha: 'கும்பம்', meena: 'மீனம்' },
  te: { mesha: 'మేష', vrishabha: 'వృషభ', mithuna: 'మిథున', karka: 'కర్కాటక', simha: 'సింహ', kanya: 'కన్య', tula: 'తుల', vrishchika: 'వృశ్చిక', dhanu: 'ధను', makara: 'మకర', kumbha: 'కుంభ', meena: 'మీన' },
  kn: { mesha: 'ಮೇಷ', vrishabha: 'ವೃಷಭ', mithuna: 'ಮಿಥುನ', karka: 'ಕರ್ಕ', simha: 'ಸಿಂಹ', kanya: 'ಕನ್ಯಾ', tula: 'ತುಲಾ', vrishchika: 'ವೃಶ್ಚಿಕ', dhanu: 'ಧನು', makara: 'ಮಕರ', kumbha: 'ಕುಂಭ', meena: 'ಮೀನ' },
  ml: { mesha: 'മേഷം', vrishabha: 'ഇടവം', mithuna: 'മിഥുനം', karka: 'കർക്കടകം', simha: 'ചിങ്ങം', kanya: 'കന്നി', tula: 'തുലാം', vrishchika: 'വൃശ്ചികം', dhanu: 'ധനു', makara: 'മകരം', kumbha: 'കുംഭം', meena: 'മീനം' },
  pa: { mesha: 'ਮੇਸ਼', vrishabha: 'ਵ੍ਰਿਸ਼ਭ', mithuna: 'ਮਿਥੁਨ', karka: 'ਕਰਕ', simha: 'ਸਿੰਘ', kanya: 'ਕੰਨਿਆ', tula: 'ਤੁਲਾ', vrishchika: 'ਵ੍ਰਿਸ਼ਚਿਕ', dhanu: 'ਧਨੁ', makara: 'ਮਕਰ', kumbha: 'ਕੁੰਭ', meena: 'ਮੀਨ' },
};

// ============================================================
// LOCALIZED TITLE & DESCRIPTION TEMPLATES
// Intent-matching formula: [Name] + meaning/rashi keywords
// in native script — beats generic English template
// ============================================================
function buildMetaTitle(nameLatn: string, nativeName: string, lang: string, rashiLocale: string): string {
  switch (lang) {
    case 'hi': return `${nameLatn} नाम का अर्थ, राशि और नक्षत्र | ${nativeName} — Naamakaran`;
    case 'mr': return `${nameLatn} नावाचा अर्थ, राशी व नक्षत्र | ${nativeName} — Naamakaran`;
    case 'gu': return `${nameLatn} નામનો અર્થ, રાશિ અને નક્ષત્ર | ${nativeName} — Naamakaran`;
    case 'bn': return `${nameLatn} নামের অর্থ, রাশি ও নক্ষত্র | ${nativeName} — Naamakaran`;
    case 'ta': return `${nameLatn} பெயரின் பொருள், ராசி & நட்சத்திரம் | ${nativeName} — Naamakaran`;
    case 'te': return `${nameLatn} పేరు అర్థం, రాశి & నక్షత్రం | ${nativeName} — Naamakaran`;
    case 'kn': return `${nameLatn} ಹೆಸರಿನ ಅರ್ಥ, ರಾಶಿ & ನಕ್ಷತ್ರ | ${nativeName} — Naamakaran`;
    case 'ml': return `${nameLatn} പേരിന്റെ അർത്ഥം, രാശി & നക്ഷത്രം | ${nativeName} — Naamakaran`;
    case 'pa': return `${nameLatn} ਨਾਮ ਦਾ ਅਰਥ, ਰਾਸ਼ੀ ਅਤੇ ਨਕਸ਼ਤਰ | ${nativeName} — Naamakaran`;
    default: return `${nameLatn} Name Meaning, Rashi & Nakshatra | Naamakaran`;
  }
}

function buildMetaDescription(
  nameLatn: string, nativeName: string, meaning: string,
  rashiLocale: string, nakshatra: string | undefined,
  gender: string, lang: string
): string {
  const nakStr = nakshatra ? nakshatra : '';
  switch (lang) {
    case 'hi': return `${nameLatn} (${nativeName}) नाम का अर्थ "${meaning}" है। राशि: ${rashiLocale}${nakStr ? `, नक्षत्र: ${nakStr}` : ''}। ${gender === 'Boy' ? 'लड़के' : gender === 'Girl' ? 'लड़की' : 'यूनिसेक्स'} के नाम की पूरी जानकारी — Naamakaran`;
    case 'mr': return `${nameLatn} (${nativeName}) नावाचा अर्थ "${meaning}" आहे। राशी: ${rashiLocale}${nakStr ? `, नक्षत्र: ${nakStr}` : ''}। ${gender === 'Boy' ? 'मुलाच्या' : gender === 'Girl' ? 'मुलीच्या' : 'युनिसेक्स'} नावाची संपूर्ण माहिती — Naamakaran`;
    case 'gu': return `${nameLatn} (${nativeName}) નામનો અર્થ "${meaning}" છે। રાશિ: ${rashiLocale}${nakStr ? `, નક્ષત્ર: ${nakStr}` : ''}। ${gender === 'Boy' ? 'છોકરાનું' : gender === 'Girl' ? 'છોકરીનું' : 'યુનિસેક્સ'} નામ — Naamakaran`;
    case 'bn': return `${nameLatn} (${nativeName}) নামের অর্থ "${meaning}"। রাশি: ${rashiLocale}${nakStr ? `, নক্ষত্র: ${nakStr}` : ''}। ${gender === 'Boy' ? 'ছেলে' : gender === 'Girl' ? 'মেয়ে' : 'ইউনিসেক্স'} নামের বিস্তারিত তথ্য — Naamakaran`;
    case 'ta': return `${nameLatn} (${nativeName}) பெயரின் பொருள் "${meaning}". ராசி: ${rashiLocale}${nakStr ? `, நட்சத்திரம்: ${nakStr}` : ''}. ${gender === 'Boy' ? 'ஆண்' : gender === 'Girl' ? 'பெண்' : 'யுனிசெக்ஸ்'} பெயர் விவரங்கள் — Naamakaran`;
    case 'te': return `${nameLatn} (${nativeName}) పేరు అర్థం "${meaning}". రాశి: ${rashiLocale}${nakStr ? `, నక్షత్రం: ${nakStr}` : ''}. ${gender === 'Boy' ? 'అబ్బాయి' : gender === 'Girl' ? 'అమ్మాయి' : 'యూనిసెక్స్'} పేరు వివరాలు — Naamakaran`;
    case 'kn': return `${nameLatn} (${nativeName}) ಹೆಸರಿನ ಅರ್ಥ "${meaning}". ರಾಶಿ: ${rashiLocale}${nakStr ? `, ನಕ್ಷತ್ರ: ${nakStr}` : ''}. ${gender === 'Boy' ? 'ಗಂಡು' : gender === 'Girl' ? 'ಹೆಣ್ಣು' : 'ಯೂನಿಸೆಕ್ಸ್'} ಹೆಸರಿನ ವಿವರಗಳು — Naamakaran`;
    case 'ml': return `${nameLatn} (${nativeName}) പേരിന്റെ അർത്ഥം "${meaning}". രാശി: ${rashiLocale}${nakStr ? `, നക്ഷത്രം: ${nakStr}` : ''}. ${gender === 'Boy' ? 'ആൺകുട്ടി' : gender === 'Girl' ? 'പെൺകുട്ടി' : 'യൂണിസെക്സ്'} പേരിന്റെ വിശദ വിവരങ്ങൾ — Naamakaran`;
    case 'pa': return `${nameLatn} (${nativeName}) ਨਾਮ ਦਾ ਅਰਥ "${meaning}" ਹੈ। ਰਾਸ਼ੀ: ${rashiLocale}${nakStr ? `, ਨਕਸ਼ਤਰ: ${nakStr}` : ''}। ${gender === 'Boy' ? 'ਲੜਕੇ' : gender === 'Girl' ? 'ਲੜਕੀ' : 'ਯੂਨੀਸੈਕਸ'} ਦਾ ਨਾਮ — Naamakaran`;
    default: return `${nameLatn} (${nativeName}) means "${meaning}". Rashi: ${rashiLocale}${nakStr ? `, Nakshatra: ${nakStr}` : ''}. Hindu ${gender.toLowerCase()} name etymology & numerology.`;
  }
}

// ============================================================
// GENERATE METADATA
// ============================================================
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  const nameData = NAMES_DB.find((n) => n.id === id);
  if (!nameData) return {};

  const reviewed = getReviewedNameTranslation(nameData, lang);
  const nativeName = reviewed?.spellingNative || getNativeScript(nameData, lang);
  const rashi = RASHI_DATA[nameData.rashi as RashiKey];
  const rashiLocaleMap = RASHI_LOCALE_NAMES[lang] || RASHI_LOCALE_NAMES.en;
  const rashiLocale = rashiLocaleMap[nameData.rashi as RashiKey];

  const title = buildMetaTitle(nameData.name_latin, nativeName, lang, rashiLocale);
  const description = reviewed
    ? `${nameData.name_latin} (${reviewed.spellingNative}) — ${reviewed.meaning}.`
    : buildMetaDescription(
      nameData.name_latin,
      nativeName,
      nameData.meaning,
      rashiLocale,
      nameData.nakshatra,
      nameData.gender,
      lang,
    );
  const url = `${CANONICAL_HOST}/${lang}/name/${id}`;

  // Human-gated indexing: English allowlisted names + hi/mr ONLY when translationReviewed === true
  const indexable = isNameLocaleIndexable(id, lang);
  const robots = indexable ? 'index,follow' : 'noindex,follow';
  const indexableLocales = indexable ? getIndexableNameLocales(id) : [];

  const languages: Record<string, string> | undefined = indexable
    ? {
      'x-default': `${CANONICAL_HOST}/en/name/${id}`,
      ...Object.fromEntries(indexableLocales.map((l) => [l, `${CANONICAL_HOST}/${l}/name/${id}`])),
    }
    : undefined;

  const alternates = languages ? { canonical: url, languages } : { canonical: url };

  return {
    title,
    description,
    // No keywords meta (removed — keyword stuffing signal)
    robots,
    alternates,
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      images: [
        {
          url: `https://naamakaran.com/api/og?title=${encodeURIComponent(nameData.name_latin)}&subtitle=${encodeURIComponent(nativeName + ' • ' + rashi.sanskrit + ' Rashi')}`,
          width: 1200,
          height: 630,
          alt: title,
        }
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`https://naamakaran.com/api/og?title=${encodeURIComponent(nameData.name_latin)}&subtitle=${encodeURIComponent(nativeName + ' • ' + rashi.sanskrit + ' Rashi')}`],
    }
  };
}

// ============================================================
// PAGE COMPONENT
// ============================================================
export default async function NameDetailsPage({ params }: Props) {
  const { lang, id } = await params;
  const nameData = NAMES_DB.find((n) => n.id === id);

  if (!nameData) {
    notFound();
  }

  const reviewed = getReviewedNameTranslation(nameData, lang);
  const nativeName = reviewed?.spellingNative || getNativeScript(nameData, lang);
  const rashi = RASHI_DATA[nameData.rashi as RashiKey];
  const rashiLocaleMap = RASHI_LOCALE_NAMES[lang] || RASHI_LOCALE_NAMES.en;
  const rashiLocale = rashiLocaleMap[nameData.rashi as RashiKey];
  const firstLetter = nameData.name_latin.charAt(0).toUpperCase();

  // ----------------------------------------------------------
  // BREADCRUMB SCHEMA (Home > Names > Letter > Name)
  // ----------------------------------------------------------
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": `https://naamakaran.com/${lang}` },
      { "@type": "ListItem", "position": 2, "name": "Names", "item": `https://naamakaran.com/${lang}/names` },
      { "@type": "ListItem", "position": 3, "name": `Letter ${firstLetter}`, "item": `https://naamakaran.com/${lang}/names/starting-with/${firstLetter.toLowerCase()}` },
      { "@type": "ListItem", "position": 4, "name": nameData.name_latin, "item": `https://naamakaran.com/${lang}/name/${id}` }
    ]
  };

  // ----------------------------------------------------------
  // ON-PAGE FAQ CONTENT (Helpful user guide)
  // ----------------------------------------------------------
  const faqItems = [
    {
      question: `What is the meaning of the name ${nameData.name_latin}?`,
      answer: `${nameData.name_latin} (${nativeName}) means "${nameData.meaning}".${nameData.cultural_context ? ' ' + nameData.cultural_context : ''}`
    },
    {
      question: `What is the Rashi (Moon Sign) of ${nameData.name_latin}?`,
      answer: `The Rashi of ${nameData.name_latin} is ${rashi.sanskrit} (${rashi.western}). The ruling planet is ${rashi.lord} and the element is ${rashi.element}.`
    },
    ...(nameData.nakshatra ? [{
      question: `What is the Nakshatra of ${nameData.name_latin}?`,
      answer: `${nameData.name_latin} belongs to the ${nameData.nakshatra} Nakshatra${nameData.pada ? `, Pada ${nameData.pada}` : ''}.`
    }] : []),
    {
      question: `Is ${nameData.name_latin} a boy or girl name?`,
      answer: `${nameData.name_latin} is a ${nameData.gender === 'Unisex' ? 'unisex name suitable for both boys and girls' : `${nameData.gender.toLowerCase()} name`}. It is classified as a ${nameData.classification} Hindu name.`
    },
    {
      question: `What is the lucky number for ${nameData.name_latin}?`,
      answer: `According to Chaldean numerology, the lucky/destiny number for ${nameData.name_latin} is ${nameData.chaldean_destiny}. The lucky color for ${rashi.sanskrit} Rashi is ${rashi.luckyColor} and the lucky day is ${rashi.luckyDay}.`
    },
    ...(nameData.scripturalCitation ? [{
      question: `What is the scriptural origin of the name ${nameData.name_latin}?`,
      answer: nameData.scripturalCitation
    }] : []),
  ];

  // ----------------------------------------------------------
  // ANSWER-FIRST OPENING SUMMARY (derived strictly from existing fields)
  // ----------------------------------------------------------
  const genderLabel =
    nameData.gender === 'Unisex' ? 'unisex' : nameData.gender.toLowerCase();
  const sentence1 = `${nameData.name_latin} (${nativeName}) is a ${nameData.classification} Hindu ${genderLabel} name meaning "${nameData.meaning}."`;
  const astroClauses: string[] = [];
  if (rashi?.western) {
    astroClauses.push(`associated with ${rashi.western} Rashi`);
  }
  if (nameData.nakshatra) {
    astroClauses.push(
      `${nameData.nakshatra} Nakshatra${nameData.pada ? ` (Pada ${nameData.pada})` : ''}`,
    );
  }
  const hasVerifiedOrigin = hasRealCitationAndEtymology(nameData);
  const originSuffix =
    hasVerifiedOrigin && nameData.etymologyRoot && nameData.scripturalCitation
      ? `, tracing to root ${nameData.etymologyRoot} in ${nameData.scripturalCitation}`
      : '';
  const sentence2 =
    astroClauses.length > 0
      ? `In Vedic naming tradition, it is ${astroClauses.join(' and ')}${originSuffix}.`
      : originSuffix
        ? `In Vedic naming tradition, it carries lineage${originSuffix}.`
        : '';
  const openingAnswer = [sentence1, sentence2].filter(Boolean).join(' ');

  // ----------------------------------------------------------
  // DEFINED TERM SCHEMA
  // ----------------------------------------------------------
  const termSchema = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    "name": nameData.name_latin,
    "description": nameData.meaning,
    "inDefinedTermSet": "https://naamakaran.com",
    "termCode": nativeName
  };

  // ----------------------------------------------------------
  // ARTICLE SCHEMA
  // ----------------------------------------------------------
  const editorialAuthor = AUTHORS[DEFAULT_AUTHOR_SLUG];
  const lastUpdatedIso = REAL_CONTENT_DATES.hubs.nameDetail;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": buildMetaTitle(nameData.name_latin, nativeName, lang, rashiLocale),
    "description": nameData.meaning,
    "datePublished": "2026-08-26",
    "dateModified": lastUpdatedIso,
    "author": {
      "@type": "Person",
      "name": editorialAuthor.name,
      "url": `${CANONICAL_HOST}/en/authors/${editorialAuthor.slug}`
    },
    "publisher": {
      "@type": "Organization",
      "name": "Naamakaran",
      "logo": { "@type": "ImageObject", "url": "https://naamakaran.com/logo.png" }
    },
    "mainEntityOfPage": { "@type": "WebPage", "@id": `https://naamakaran.com/${lang}/name/${id}` }
  };

  // Localized h1 label differentiated from Nakshatra H1s (prevents duplicate H1s like Rohini)
  const isEnglish = lang === 'en';
  const chaldeanBreakdown = computeChaldeanBreakdown(nameData.name_latin);
  const phoneticInfo = resolvePhoneticNakshatra({
    nameLatin: nameData.name_latin,
    nameNative: nameData.name_native,
    iast: nameData.iast,
    preferredRashi: nameData.rashi,
  });
  const nakshatraMeta = nameData.nakshatra
    ? NAKSHATRA_DATA.find((n) => n.name.toLowerCase() === nameData.nakshatra?.toLowerCase())
    : undefined;
  const sameLetterCount = NAMES_DB.filter((n) => n.name_latin.charAt(0).toUpperCase() === firstLetter).length;
  const sameRashiCount = NAMES_DB.filter((n) => n.rashi === nameData.rashi).length;
  const scriptSpellings = ALL_LOCALES
    .filter((l) => l !== 'en')
    .map((l) => ({ code: l.toUpperCase(), text: getNativeScript(nameData, l) }))
    .filter((s) => Boolean(s.text));
  const pinImageUrl = `${CANONICAL_HOST}/api/og?title=${encodeURIComponent(nameData.name_latin)}&subtitle=${encodeURIComponent(`${nativeName} · ${rashi.sanskrit} Rashi`)}&size=pinterest`;
  const pageUrl = `${CANONICAL_HOST}/${lang}/name/${id}`;
  const pinShareUrl = `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(pageUrl)}&media=${encodeURIComponent(pinImageUrl)}&description=${encodeURIComponent(`${nameData.name_latin} (${nativeName}) — ${nameData.meaning}`)}`;
  const letterHubHref = isLetterIndexable(firstLetter, 'en')
    ? `/en/names/starting-with/${firstLetter.toLowerCase()}`
    : '/en/names';

  // 6-12 related indexable names (same nakshatra, same rashi, or same starting letter)
  const relatedNames = NAMES_DB
    .filter((n) => n.id !== id && isNameIndexable(n.id))
    .sort((a, b) => {
      const aNak = a.nakshatra && nameData.nakshatra && a.nakshatra.toLowerCase() === nameData.nakshatra.toLowerCase() ? 3 : 0;
      const bNak = b.nakshatra && nameData.nakshatra && b.nakshatra.toLowerCase() === nameData.nakshatra.toLowerCase() ? 3 : 0;
      const aRashi = a.rashi === nameData.rashi ? 2 : 0;
      const bRashi = b.rashi === nameData.rashi ? 2 : 0;
      const aLet = a.name_latin.charAt(0).toUpperCase() === firstLetter ? 1 : 0;
      const bLet = b.name_latin.charAt(0).toUpperCase() === firstLetter ? 1 : 0;
      return (bNak + bRashi + bLet) - (aNak + aRashi + aLet);
    })
    .slice(0, 8);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(termSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

      <Navbar />

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Breadcrumb UI */}
        <nav className="text-sm text-gray-600 mb-8 flex items-center gap-2 flex-wrap">
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">Home</Link>
          <span>/</span>
          <Link href="/en/names" className="hover:text-[#9e3c00] no-underline">Names</Link>
          <span>/</span>
          <Link href={letterHubHref} className="hover:text-[#9e3c00] no-underline">
            Letter {firstLetter}
          </Link>
          <span>/</span>
          <span className="text-[#9e3c00] font-bold">{nameData.name_latin}</span>
        </nav>

        <div className="card p-10 mb-8 border-t-4 border-[#ff9933]">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#9e3c00] mb-2 flex items-center gap-3 flex-wrap">
                {isEnglish ? (
                  <>
                    <span>{nameData.name_latin} — Hindu {nameData.gender} Name</span>
                    <span className="text-3xl text-[#b34200] font-normal">{nativeName}</span>
                  </>
                ) : (
                  <>
                    <span className="text-3xl text-[#b34200]">{nativeName}</span>
                    <span className="text-2xl font-semibold text-[#9e3c00]">({nameData.name_latin} — {nameData.gender})</span>
                  </>
                )}
              </h1>
              {nameData.pronunciation && (
                <p className="text-gray-600 font-medium">🗣️ Pronunciation: {nameData.pronunciation}</p>
              )}
              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 mt-2">
                <span>
                  By{' '}
                  <Link href={getAuthorHref(editorialAuthor)} className="font-bold text-[#9e3c00] hover:underline no-underline">
                    {editorialAuthor.name}
                  </Link>
                </span>
                <span>•</span>
                <span>Last updated: {formatReadableDate(lastUpdatedIso)}</span>
                <span>•</span>
                <Link href="/en/editorial-policy" className="text-[#9e3c00] font-semibold hover:underline no-underline">
                  Editorial Standards
                </Link>
              </div>
            </div>
            <div className="mt-4 md:mt-0 flex flex-wrap items-center gap-2">
              <span className="bg-orange-100 text-[#9e3c00] font-bold text-sm px-4 py-1.5 rounded-full border border-orange-200 shadow-sm">
                {nameData.gender} Name
              </span>
              <a
                href={pinShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-rose-50 text-rose-800 border border-rose-200 font-bold text-xs px-3.5 min-h-[44px] py-1.5 rounded-full hover:bg-rose-100 no-underline inline-flex items-center gap-1"
              >
                📌 Save / Pin Card
              </a>
              <ShareButton
                title={`${nameData.name_latin} Meaning & Rashi | Naamakaran`}
                text={`${nameData.name_latin} (${nameData.name_native}) — ${nameData.meaning} | ${rashiLocale}${nameData.nakshatra ? `, ${nameData.nakshatra}` : ''}`}
                url={`${CANONICAL_HOST}/${lang}/name/${id}`}
                label="Share"
              />
            </div>
          </div>

          {/* Answer-First Summary */}
          <p className="bg-amber-50/60 border-l-4 border-[#ff9933] rounded-r-xl px-5 py-4 mb-6 text-base text-[#3d0c02] font-medium leading-relaxed">
            {openingAnswer}
          </p>

          {/* Qualifying Reviewed Native Section (Hindi / Marathi only when translationReviewed === true) */}
          {reviewed && (lang === 'hi' || lang === 'mr') && (
            <div className="bg-amber-50/70 rounded-xl p-6 mb-8 border border-amber-200">
              <h2 className="text-xl font-bold text-[#cc5200] mb-2">
                {lang === 'hi'
                  ? `${nameData.name_latin} का अर्थ (Meaning of ${nameData.name_latin})`
                  : `${nameData.name_latin} चा अर्थ (Meaning of ${nameData.name_latin})`}
              </h2>
              <p className="text-lg text-[#4a2600] font-semibold mb-2">{reviewed.meaning}</p>
              {reviewed.shortIntro && (
                <p className="text-sm text-[#5a2200] leading-relaxed mb-3">{reviewed.shortIntro}</p>
              )}
              <p className="text-sm font-bold text-[#5a2200]">
                {lang === 'hi'
                  ? `${nameData.name_latin} की वर्तनी (${nameData.name_latin} spelling): `
                  : `${nameData.name_latin} चे स्पेलिंग (${nameData.name_latin} spelling): `}
                <span className="text-[#cc5200]">{reviewed.spellingNative}</span>
                {reviewed.transliteration ? ` (${reviewed.transliteration})` : ''}
              </p>
            </div>
          )}

          <div className="bg-orange-50/50 rounded-xl p-6 mb-8 border border-orange-100">
            <h2 className="text-xl font-bold text-[#5a2200] mb-2">Meaning</h2>
            <p className="text-lg text-[#4a2600]">{nameData.meaning}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Jyotish Details */}
            <div className="card p-6 bg-white shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-[#9e3c00] mb-4 border-b border-orange-100 pb-2">Astrological Profile</h3>
              <ul className="space-y-3 list-none p-0 m-0">
                <li className="flex justify-between gap-3">
                  <span className="text-gray-600 font-medium">Rashi (Moon Sign): </span>
                  <Link href={`/en/rashi/${nameData.rashi}`} className="font-bold text-[#9e3c00] hover:underline text-right">
                    {rashiLocale}{' '}<span aria-hidden="true">{rashi.emoji}</span>
                  </Link>
                </li>
                {nameData.nakshatra && (
                  <li className="flex justify-between gap-3">
                    <span className="text-gray-600 font-medium">Nakshatra: </span>
                    <Link
                      href={`/en/nakshatra/${nakshatraToSlug(nameData.nakshatra)}`}
                      className="font-bold text-[#9e3c00] hover:underline text-right"
                    >
                      {nameData.nakshatra}
                    </Link>
                  </li>
                )}
                {nameData.pada && (
                  <li className="flex justify-between gap-3">
                    <span className="text-gray-600 font-medium">Pada: </span>
                    <span className="font-bold text-[#5a2200] text-right">{nameData.pada}</span>
                  </li>
                )}
                {nameData.chaldean_destiny && (
                  <li className="flex justify-between gap-3">
                    <span className="text-gray-600 font-medium">Chaldean Numerology: </span>
                    <span className="font-bold text-[#5a2200] text-right">{nameData.chaldean_destiny}</span>
                  </li>
                )}
                <li className="flex justify-between gap-3">
                  <span className="text-gray-600 font-medium">Lucky Color: </span>
                  <span className="font-bold text-[#5a2200] text-right">{rashi.luckyColor}</span>
                </li>
                <li className="flex justify-between gap-3">
                  <span className="text-gray-600 font-medium">Lucky Day: </span>
                  <span className="font-bold text-[#5a2200] text-right">{rashi.luckyDay}</span>
                </li>
              </ul>
            </div>

            {/* Cultural Context */}
            <div className="card p-6 bg-white shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-[#9e3c00] mb-4 border-b border-orange-100 pb-2">Cultural Context</h3>
              <ul className="space-y-3 list-none p-0 m-0">
                {nameData.classification && (
                  <li className="flex justify-between gap-3">
                    <span className="text-gray-600 font-medium">Style: </span>
                    <span className="font-bold text-[#5a2200] text-right">{nameData.classification}</span>
                  </li>
                )}
                {nameData.modern_appeal && (
                  <li className="flex justify-between gap-3">
                    <span className="text-gray-600 font-medium">Modern Appeal: </span>
                    <span className="font-bold text-[#5a2200] text-right">{nameData.modern_appeal}</span>
                  </li>
                )}
                {nameData.global_compatibility && (
                  <li className="flex justify-between gap-3">
                    <span className="text-gray-600 font-medium">NRI Friendly: </span>
                    <span className="font-bold text-[#5a2200] text-right">{nameData.global_compatibility}</span>
                  </li>
                )}
                {nameData.iast && (
                  <li className="flex justify-between gap-3">
                    <span className="text-gray-600 font-medium">IAST: </span>
                    <span className="font-bold text-[#5a2200] italic text-right">{nameData.iast}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {(nameData.cultural_context || nameData.spiritual_significance || nameData.etymologyRoot) && (
            <div className="mt-8 space-y-6">
              {nameData.etymologyRoot && (
                <div>
                  <h3 className="text-lg font-bold text-[#9e3c00] mb-2">Sanskrit Etymology</h3>
                  <p className="text-[#4a2600] leading-relaxed">{nameData.etymologyRoot}</p>
                </div>
              )}
              {nameData.cultural_context && (
                <div>
                  <h3 className="text-lg font-bold text-[#9e3c00] mb-2">Origins & Context</h3>
                  <p className="text-[#4a2600] leading-relaxed">{nameData.cultural_context}</p>
                </div>
              )}
              {nameData.spiritual_significance && (
                <div>
                  <h3 className="text-lg font-bold text-[#9e3c00] mb-2">Spiritual Significance</h3>
                  <p className="text-[#4a2600] leading-relaxed">{nameData.spiritual_significance}</p>
                </div>
              )}
              {nameData.scripturalCitation && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <h3 className="text-lg font-bold text-[#9e3c00] mb-2">📜 Scriptural Reference</h3>
                  <p className="text-[#4a2600] leading-relaxed italic">{nameData.scripturalCitation}</p>
                </div>
              )}
            </div>
          )}

          {/* Factual Data-Derived Chaldean Breakdown & Script Spellings */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {chaldeanBreakdown.pairs.length > 0 && (
              <div className="bg-orange-50/40 rounded-xl p-5 border border-orange-100">
                <h2 className="text-lg font-bold text-[#9e3c00] mb-2">
                  Chaldean Numerology Breakdown for {nameData.name_latin}
                </h2>
                <p className="text-sm text-[#4a2600] leading-relaxed mb-2">
                  Using traditional Chaldean phonetic weights ({chaldeanBreakdown.pairs.map((p) => `${p.letter}=${p.value}`).join(' + ')}), the letters of {nameData.name_latin} sum to <strong>{chaldeanBreakdown.total}</strong>, corresponding to single-digit root <strong>{chaldeanBreakdown.root}</strong>{nameData.chaldean_destiny ? ` (catalog destiny value ${nameData.chaldean_destiny})` : ''}.
                </p>
                <p className="text-xs text-gray-600">
                  In the {rashi.western} tradition ruled by {rashi.lord} ({rashi.element} element, {rashi.quality} quality), associated starting syllables are {rashi.syllables.join(', ')}.
                </p>
              </div>
            )}

            {nakshatraMeta && (
              <div className="bg-orange-50/40 rounded-xl p-5 border border-orange-100">
                <h2 className="text-lg font-bold text-[#9e3c00] mb-2">
                  {nakshatraMeta.name} Nakshatra &amp; Repository Context
                </h2>
                <p className="text-sm text-[#4a2600] leading-relaxed mb-2">
                  {nakshatraMeta.name} ({nakshatraMeta.sanskrit}) spans {nakshatraMeta.startDeg.toFixed(1)}° to {nakshatraMeta.endDeg.toFixed(1)}° in the sidereal zodiac, linked to deity {nakshatraMeta.deity}, planetary lord {nakshatraMeta.dashaLord} ({nakshatraMeta.dashaYears} years in Vimshottari Dasha), and symbol {nakshatraMeta.symbol}. Its four Padas assign syllables {nakshatraMeta.padas.join(', ')}.
                </p>
                <p className="text-xs text-gray-600">
                  Catalog statistics: {sameLetterCount} names starting with &apos;{firstLetter}&apos; and {sameRashiCount} entries classified under {rashi.sanskrit} Rashi.
                </p>
                {phoneticInfo?.approximate && phoneticInfo.note && (
                  <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mt-2 leading-relaxed">
                    Phonetic note: {phoneticInfo.note}
                  </p>
                )}
              </div>
            )}
          </div>

          {scriptSpellings.length > 0 && (
            <div className="mt-6 bg-white rounded-xl p-5 border border-orange-100">
              <h2 className="text-lg font-bold text-[#9e3c00] mb-3">
                {nameData.name_latin} Across Indian Scripts
              </h2>
              <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
                {scriptSpellings.map((sp, idx) => (
                  <li key={sp.code} className="inline-flex items-center">
                    <span className="bg-orange-50 border border-orange-100 rounded-lg px-3 py-1.5 text-sm text-[#4a2600]">
                      <span className="text-[10px] font-bold text-gray-600 mr-1.5">{sp.code}:{' '}</span>
                      <strong>{sp.text}</strong>
                    </span>
                    {idx < scriptSpellings.length - 1 && <span className="sr-only">, </span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* FAQ Section — visible on-page with h3 headings */}
          <div className="mt-10">
            <h2 className="text-2xl font-bold text-[#5a2200] mb-6 border-b border-orange-100 pb-3">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {faqItems.map(({ question, answer }, i) => (
                <details key={i} className="group bg-orange-50/60 border border-orange-100 rounded-xl overflow-hidden" open>
                  <summary className="flex justify-between items-center px-6 py-4 cursor-pointer font-semibold text-[#5a2200] list-none group-open:bg-orange-100/60 transition-colors">
                    <h3 className="text-base font-semibold text-[#5a2200] m-0">{question}</h3>
                    <span className="text-[#9e3c00] text-xl leading-none transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <div className="px-6 py-4 text-[#4a2600] leading-relaxed border-t border-orange-100">
                    {answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>

        {/* Related Names Block */}
        {relatedNames.length > 0 && (
          <div className="card p-8 mb-8 border-t-4 border-[#ff9933]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div>
                <h2 className="text-2xl font-extrabold text-[#9e3c00]">
                  Related Auspicious Names
                </h2>
                <p className="text-sm text-gray-600">
                  Curated Hindu baby names sharing {rashi.sanskrit} Rashi, {nameData.nakshatra ? `${nameData.nakshatra} Nakshatra, or ` : ''}starting letter &apos;{firstLetter}&apos;
                </p>
              </div>
              <Link
                href={letterHubHref}
                className="text-xs font-bold text-[#9e3c00] hover:underline no-underline shrink-0"
              >
                More &apos;{firstLetter}&apos; Names →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {relatedNames.map((rel) => {
                const relNative = getNativeScript(rel, lang);
                const relRashi = RASHI_DATA[rel.rashi as RashiKey];
                return (
                  <Link
                    key={rel.id}
                    href={`/en/name/${rel.id}`}
                    className="bg-white border border-orange-100 hover:border-orange-300 rounded-xl p-4 shadow-2xs hover:shadow-md transition-all no-underline flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-extrabold text-base text-[#9e3c00]">{rel.name_latin}</span>
                        <span className="text-sm font-semibold text-[#b34200]">{relNative}</span>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-2 mb-3">{rel.meaning}</p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-gray-600 pt-2 border-t border-orange-50">
                      <span className={rel.gender === 'Boy' ? 'text-blue-700' : 'text-rose-700'}>
                        {rel.gender}
                      </span>
                      <span>{relRashi?.emoji} {relRashi?.sanskrit}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div className="text-center p-8 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-3">Explore More Names</h2>
          <p className="text-[#5a2200] mb-5">Looking for more names like {nameData.name_latin}? Try our Vedic name generator and Rashi guides.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/en" className="inline-block bg-[#9e3c00] text-white font-extrabold px-8 py-3 rounded-full hover:shadow-lg transition-all no-underline">
              Go to Generator
            </Link>
            <a
              href={pinShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-white border border-rose-300 text-rose-800 font-bold px-6 py-3 rounded-full hover:bg-rose-50 transition-all no-underline"
            >
              📌 Pin {nameData.name_latin} Card
            </a>
          </div>
        </div>
      </main>
    </>
  );
}
