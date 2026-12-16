import Navbar from '@/components/Navbar';
import PhysicsEngine from '@/components/PhysicsEngine';
import SeoContentServer from '@/components/SeoContentServer';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { RASHI_DATA, NAKSHATRA_DATA, nakshatraToSlug } from '@/lib/astro';
import { NAMES_DB } from '@/lib/names-db';
import {
  CANONICAL_HOST,
  ALL_LOCALES,
  INDEXABLE_LOCALES_HOME,
  NAME_STATS,
  isNameIndexable,
  buildSeoRobotsAndAlternates,
  resolveIndexableNavHref,
} from '@/lib/seo/indexing';
import { AUTHORS, DEFAULT_AUTHOR_SLUG, REAL_CONTENT_DATES, formatReadableDate } from '@/lib/authors';
import { NEW_POSTS } from '@/lib/blog-posts';
import Link from 'next/link';

export const dynamicParams = true;

export async function generateStaticParams() {
  return INDEXABLE_LOCALES_HOME.map((lang) => ({ lang }));
}

const TOTAL_NAMES_FMT = NAME_STATS.totalRecords.toLocaleString('en-US');

// ─── Per-locale metadata ──────────────────────────────────────────────────────
const LOCALE_META: Record<string, { title: string; description: string }> = {
  en: {
    title: 'Hindu Baby Names by Rashi & Nakshatra | Naamakaran',
    description:
      `Explore ${TOTAL_NAMES_FMT} Hindu baby names by Rashi, Nakshatra, and Sanskrit roots, with free Kundli and birth star syllable guides in English and Hindi.`,
  },
  hi: {
    title: 'नामकरण | राशि और नक्षत्र से हिंदू बच्चों के नाम',
    description:
      `वैदिक ज्योतिष परंपरा के अनुसार ${TOTAL_NAMES_FMT} हिंदू बच्चों के नाम, नाम से राशि और सभी 12 राशियों के नामाक्षर खोजें।`,
  },
  bn: {
    title: 'নামকরণ | রাশি ও নক্ষত্র অনুসারে শিশুর নাম',
    description:
      'বৈদিক জ্যোতিষ অনুযায়ী শিশুর শুভ নাম খুঁজুন। নাম থেকে রাশি, নাম দিয়ে রাশিফল এবং ১২ রাশির নাম।',
  },
  ta: {
    title: 'நாமகரணம் | ராசி & நட்சத்திரம் படி குழந்தை பெயர்கள்',
    description:
      'வேத ஜோதிடப்படி குழந்தைக்கு சிறந்த பெயர் தேர்ந்தெடுங்கள். பெயர் மூலம் ராசி, ராசிபலன் மற்றும் 12 ராசி பெயர்கள்.',
  },
  te: {
    title: 'నామకరణం | రాశి & నక్షత్రం ప్రకారం పిల్లల పేర్లు',
    description:
      'వేద జ్యోతిష్యం ప్రకారం శిశువుకు శుభ పేరు ఎంచుకోండి. పేరు ద్వారా రాశి, రాశిఫలాలు మరియు 12 రాశుల పేర్లు.',
  },
  mr: {
    title: 'नामकरण | राशी व नक्षत्रानुसार बालकांचे नाव',
    description:
      'वैदिक ज्योतिषानुसार बाळाचे शुभ नाव निवडा. नावावरून राशी, नावासह राशीभविष्य आणि 12 राशींची नावे.',
  },
  gu: {
    title: 'નામકરણ | રાશિ અને નક્ષત્ર પ્રમાણે બાળકનાં નામ',
    description:
      'વૈદિક જ્યોતિષ મુજબ બાળક માટે શ્રેષ્ઠ નામ શોધો. નામ પ્રમાણે રાશિ, નામ સાથે રાશિફળ અને 12 રાશિઓના નામ.',
  },
  pa: {
    title: 'ਨਾਮਕਰਨ | ਰਾਸ਼ੀ ਅਤੇ ਨਕਸ਼ਤਰ ਅਨੁਸਾਰ ਬੱਚੇ ਦਾ ਨਾਮ',
    description:
      'ਵੈਦਿਕ ਜੋਤਿਸ਼ ਅਨੁਸਾਰ ਬੱਚੇ ਲਈ ਸ਼ੁਭ ਨਾਮ ਲੱਭੋ। ਨਾਮ ਤੋਂ ਰਾਸ਼ੀ, ਨਾਮ ਦੇ ਨਾਲ ਰਾਸ਼ੀਫਲ ਅਤੇ 12 ਰਾਸ਼ੀਆਂ ਦੇ ਨਾਮ।',
  },
  kn: {
    title: 'ನಾಮಕರಣ | ರಾಶಿ & ನಕ್ಷತ್ರದ ಪ್ರಕಾರ ಮಗುವಿನ ಹೆಸರು',
    description:
      'ವೈದಿಕ ಜ್ಯೋತಿಷ್ಯದ ಪ್ರಕಾರ ಮಗುವಿನ ಶುಭ ಹೆಸರು ಹುಡುಕಿ. ಹೆಸರಿನಿಂದ ರಾಶಿ, ಹೆಸರಿನೊಂದಿಗೆ ರಾಶಿಫಲ ಮತ್ತು 12 ರಾಶಿ ಹೆಸರುಗಳು.',
  },
  ml: {
    title: 'നാമകരണം | രാശി & നക്ഷത്രം അനുസരിച്ച് കുഞ്ഞുങ്ങളുടെ പേര്',
    description:
      'വേദ ജ്യോതിഷ പ്രകാരം ശിശുവിന് ഉത്തമമായ പേര് കണ്ടെത്തുക. പേര് പ്രകാരം രാശി, പേര് വഴി രാശിഫലം, 12 രാശി പേരുകൾ.',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!(ALL_LOCALES as readonly string[]).includes(lang)) return {};

  const meta = LOCALE_META[lang] ?? LOCALE_META.en;
  const url = `${CANONICAL_HOST}/${lang}`;
  const seo = buildSeoRobotsAndAlternates('home', lang, '');

  return {
    title: meta.title,
    description: meta.description,
    robots: seo.robots,
    // No keywords — meta keywords tag removed (keyword stuffing)
    alternates: seo.alternates,
    openGraph: {
      title: meta.title,
      description: meta.description,
      type: 'website',
      url,
      siteName: 'Naamakaran',
      locale: lang === 'en' ? 'en_IN' : `${lang}_IN`,
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
    },
  };
}

// ─── Static hub data for crawlable sections ───────────────────────────────────
const RASHI_LIST = Object.values(RASHI_DATA);

const POPULAR_LETTERS = ['A', 'S', 'R', 'K', 'V', 'M', 'P', 'D', 'N', 'T', 'B', 'J'];

// Pick up to 8 Wave-1 indexable names across Rashis for homepage internal linking
const FEATURED_NAMES = NAMES_DB
  .filter((n) => isNameIndexable(n.id) && n.classification === 'Mythological' && n.gender === 'Boy')
  .slice(0, 8);

const FEATURED_POSTS = Object.entries(NEW_POSTS).slice(0, 3);

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!(ALL_LOCALES as readonly string[]).includes(lang)) {
    notFound();
  }

  const isHi = lang === 'hi';
  const editorialAuthor = AUTHORS[DEFAULT_AUTHOR_SLUG];

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Naamakaran',
    url: `${CANONICAL_HOST}/${lang}`,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${CANONICAL_HOST}/en/names?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Naamakaran',
    url: CANONICAL_HOST,
    logo: `${CANONICAL_HOST}/logo.png`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <Navbar />

      <main className="w-full">
        {/* ── Static crawlable intro (Single H1 + computed count + author/date) ── */}
        <header className="max-w-6xl mx-auto px-4 pt-6 pb-2 text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#9e3c00] mb-1">
            {isHi ? 'वैदिक नामकरण — राशि और नक्षत्र से शुभ नाम' : 'Hindu Baby Names by Rashi & Nakshatra'}
          </h1>
          <p className="text-[#5a2200] text-sm mb-2">
            {isHi
              ? `${TOTAL_NAMES_FMT} हिंदू वैदिक नाम — 12 राशियों और 27 नक्षत्रों के अनुसार (हिंदी एवं अंग्रेज़ी निर्देशिका)`
              : `${TOTAL_NAMES_FMT} curated Vedic and Hindu names across 12 Rashis and 27 Nakshatras`}
          </p>
          <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-gray-600 mb-2">
            <span>Compiled by {editorialAuthor.name}</span>
            <span>•</span>
            <span>Last updated: {formatReadableDate(REAL_CONTENT_DATES.hubs.home)}</span>
            <span>•</span>
            <Link href="/en/editorial-policy" className="text-[#9e3c00] font-bold hover:underline no-underline">
              Editorial Policy
            </Link>
          </div>
        </header>

        {/* Main generator tool (interactive, client-side) */}
        <div className="max-w-6xl mx-auto px-4 py-4">
          <PhysicsEngine />
        </div>

        {/* ── Featured Standalone Guide: Milan (Marriage & Compatibility) ── */}
        <section className="max-w-6xl mx-auto px-4 pt-4 pb-2">
          <Link
            href="/en/milan"
            className="flex flex-col sm:flex-row items-center gap-5 bg-gradient-to-r from-[#6d1933] via-[#4c2b4f] to-[#1f2f46] text-white rounded-2xl p-5 sm:p-6 shadow-md hover:shadow-lg transition-all no-underline border border-amber-300/40"
          >
            <div className="shrink-0 rounded-full p-[2.5px] bg-gradient-to-tr from-[#d49a3a] to-[#f4d48c]">
              <img
                src="/images/milan-avatar.jpg"
                alt="Milan — Indian wedding couple compatibility guide"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover object-[50%_26%] block bg-amber-50"
              />
            </div>
            <div className="flex-1 text-center sm:text-left space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
                {isHi ? 'अलग संबंध एवं विवाह मार्गदर्शक' : 'Independent Relationship & Marriage Guide'}
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold m-0 text-white">
                {isHi ? '💞 मिलन (विवाह एवं अनुकूलता)' : '💞 Milan (Marriage & Compatibility)'}
              </h2>
              <p className="text-xs sm:text-sm text-rose-50/90 m-0 leading-relaxed">
                {isHi
                  ? 'दोनों साथियों के मूलांक, भाग्यांक, नामांक और विवाह अनुकूलता को अपने ब्राउज़र में निजी रूप से जानें।'
                  : "Explore both partners' Moolank, Bhagyank, Chaldean Namank, bond strength, and marriage outlook privately in your browser."}
              </p>
            </div>
            <span className="shrink-0 px-4 py-2 rounded-full bg-amber-300 text-[#1f2f46] font-extrabold text-xs sm:text-sm">
              {isHi ? 'अनुकूलता देखें →' : 'Open Milan →'}
            </span>
          </Link>
        </section>

        {/* ── Crawlable Rashi hub section ── */}
        <section className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold text-[#9e3c00]">
              {isHi ? 'राशि अनुसार नाम — सभी 12 राशियाँ' : 'Browse Names by Rashi (Moon Sign)'}
            </h2>
            <Link
              href={resolveIndexableNavHref('/rashi', lang)}
              className="text-xs font-bold text-[#9e3c00] hover:underline no-underline"
            >
              {isHi ? 'सभी 12 राशियाँ देखें →' : 'View all 12 Rashis →'}
            </Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {RASHI_LIST.map((rashi) => (
              <Link
                key={rashi.key}
                href={`/en/rashi/${rashi.key}`}
                className="flex flex-col items-center bg-orange-50 border border-orange-200 rounded-xl p-3 text-center hover:border-orange-400 hover:bg-orange-100 transition-all no-underline"
              >
                <span className="text-3xl mb-1">{rashi.emoji}</span>
                <span className="font-bold text-[#9e3c00] text-sm">{rashi.sanskrit}</span>
                <span className="text-xs text-gray-600">{rashi.western}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Crawlable Starting Letters section ── */}
        <section className="max-w-6xl mx-auto px-4 pb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold text-[#9e3c00]">
              {isHi ? 'प्रारंभिक अक्षर अनुसार नाम' : 'Browse Names by Starting Letter'}
            </h2>
            <Link
              href="/en/names"
              className="text-xs font-bold text-[#9e3c00] hover:underline no-underline"
            >
              {isHi ? 'A–Z वर्णमाला देखें →' : 'View A–Z Directory →'}
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {POPULAR_LETTERS.map((letter) => (
              <Link
                key={letter}
                href={`/en/names/starting-with/${letter.toLowerCase()}`}
                className="w-11 h-11 flex items-center justify-center font-extrabold text-sm rounded-xl bg-white border border-orange-200 text-[#9e3c00] hover:bg-[#9e3c00] hover:text-white hover:border-transparent transition-all shadow-2xs no-underline"
              >
                {letter}
              </Link>
            ))}
          </div>
        </section>

        {/* ── Crawlable All 27 Nakshatras section ── */}
        <section className="max-w-6xl mx-auto px-4 pb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold text-[#9e3c00]">
              {isHi ? 'सभी 27 वैदिक नक्षत्र' : 'All 27 Vedic Nakshatras (Birth Stars)'}
            </h2>
            <Link
              href="/en/nakshatra"
              className="text-xs font-bold text-[#9e3c00] hover:underline no-underline"
            >
              {isHi ? 'नक्षत्र निर्देशिका देखें →' : 'View Nakshatra Directory →'}
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {NAKSHATRA_DATA.map((nak) => (
              <Link
                key={nak.name}
                href={`/en/nakshatra/${nakshatraToSlug(nak.name)}`}
                className="bg-amber-50 border border-amber-200 text-[#4a2600] hover:border-amber-500 hover:bg-amber-100 font-semibold text-xs sm:text-sm px-3 py-2 rounded-xl transition-all no-underline flex items-center justify-between gap-2"
              >
                <span>⭐ {nak.name}</span>
                <span className="text-[11px] text-[#9e3c00] font-bold">{nak.padas.join(', ')}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Featured Names (crawlable links) ── */}
        {FEATURED_NAMES.length > 0 && (
          <section className="max-w-6xl mx-auto px-4 pb-8">
            <h2 className="text-xl font-extrabold text-[#9e3c00] mb-4">
              {isHi ? 'लोकप्रिय वैदिक नाम' : 'Featured Vedic Baby Names'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {FEATURED_NAMES.map((name) => (
                <Link
                  key={name.id}
                  href={`/en/name/${name.id}`}
                  className="bg-white border border-orange-100 rounded-xl p-4 hover:border-orange-300 transition-all no-underline"
                >
                  <span className="block font-extrabold text-[#9e3c00] text-lg">{name.name_latin}</span>
                  <span className="block text-[#b34200] text-sm font-medium">{name.name_native}</span>
                  <span className="block text-gray-600 text-xs mt-1 truncate">{name.meaning}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ── Latest Blog Posts (crawlable links) ── */}
        {FEATURED_POSTS.length > 0 && (
          <section className="max-w-6xl mx-auto px-4 pb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold text-[#9e3c00]">
                {isHi ? 'वैदिक नामकरण ब्लॉग एवं लेख' : 'Vedic Naming Guides & Articles'}
              </h2>
              <Link
                href="/en/blog"
                className="text-xs font-bold text-[#9e3c00] hover:underline no-underline"
              >
                {isHi ? 'सभी लेख पढ़ें →' : 'Read All Articles →'}
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {FEATURED_POSTS.map(([slug, post]) => (
                <Link
                  key={slug}
                  href={`/en/blog/${slug}`}
                  className="bg-white border border-orange-100 hover:border-orange-300 rounded-xl p-5 transition-all shadow-2xs no-underline flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[11px] font-extrabold text-[#9e3c00] uppercase tracking-wide block mb-1">
                      {post.category} • {post.readTime}
                    </span>
                    <h3 className="font-extrabold text-[#9e3c00] text-base mb-2 line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                      {post.intro}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#9e3c00] mt-3 block">Read Guide →</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ── SEO Content & Footer (server-rendered) ── */}
        <SeoContentServer lang={lang} />
      </main>
    </>
  );
}
