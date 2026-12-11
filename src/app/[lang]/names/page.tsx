import Navbar from '@/components/Navbar';
import Link from 'next/link';
import type { Metadata } from 'next';
import { NAMES_DB } from '@/lib/names-db';
import { RASHI_DATA, RashiKey } from '@/lib/astro';
import {
  CANONICAL_HOST,
  INDEXABLE_LOCALES_NAMES_HUB,
  NAME_STATS,
  buildSeoRobotsAndAlternates,
  isLetterIndexable,
  resolveIndexableNavHref,
} from '@/lib/seo/indexing';
import { AUTHORS, DEFAULT_AUTHOR_SLUG, REAL_CONTENT_DATES, formatReadableDate, getAuthorHref } from '@/lib/authors';

export const dynamicParams = true;

export async function generateStaticParams() {
  return INDEXABLE_LOCALES_NAMES_HUB.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isHi = lang === 'hi';
  const url = `${CANONICAL_HOST}/${lang}/names`;
  const seo = buildSeoRobotsAndAlternates('names-hub', lang, '/names');

  return {
    title: isHi
      ? 'वर्णमाला अनुसार हिंदू बच्चों के नाम (A-Z) | Naamakaran'
      : 'Hindu Baby Names A–Z Directory | Vedic Letters | Naamakaran',
    description: isHi
      ? 'A से Z तक सभी अक्षरों से शुरू होने वाले हिंदू बच्चों के नाम। वैदिक नामाक्षर, संस्कृत अर्थ और ज्योतिषीय महत्व।'
      : `Browse ${NAME_STATS.totalRecords} curated Hindu baby names from A to Z. Explore Sanskrit meanings, Rashi, Nakshatra syllables, and numerology profiles.`,
    robots: seo.robots,
    alternates: seo.alternates,
    openGraph: {
      title: isHi
        ? 'वर्णमाला अनुसार हिंदू बच्चों के नाम (A-Z) | Naamakaran'
        : 'Hindu Baby Names A–Z Directory | Naamakaran',
      description: isHi
        ? 'A से Z तक वैदिक हिंदू नाम'
        : `Browse ${NAME_STATS.totalRecords} curated Hindu baby names from A to Z with Sanskrit meanings and Nakshatra syllable mappings.`,
      url,
      type: 'website',
    },
  };
}

export default async function NamesHubPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const isHi = lang === 'hi';

  // Compute name counts per letter A-Z, gender, and classification directly from NAMES_DB
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const counts: Record<string, number> = {};
  for (const l of alphabet) {
    counts[l] = 0;
  }
  const genderCounts = { Boy: 0, Girl: 0, Unisex: 0 };
  const classCounts = { Mythological: 0, Traditional: 0, Modern: 0 };
  const rashiCounts: Record<string, number> = {};

  for (const name of NAMES_DB) {
    const firstChar = name.name_latin.charAt(0).toUpperCase();
    if (counts[firstChar] !== undefined) {
      counts[firstChar]++;
    }
    if (name.gender === 'Boy' || name.gender === 'Girl' || name.gender === 'Unisex') {
      genderCounts[name.gender]++;
    }
    if (
      name.classification === 'Mythological' ||
      name.classification === 'Traditional' ||
      name.classification === 'Modern'
    ) {
      classCounts[name.classification]++;
    }
    if (name.rashi) {
      rashiCounts[name.rashi] = (rashiCounts[name.rashi] || 0) + 1;
    }
  }

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_HOST}/en` },
      { '@type': 'ListItem', position: 2, name: 'Names (A–Z)', item: `${CANONICAL_HOST}/en/names` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-10">
        {/* Breadcrumb nav */}
        <nav className="text-sm text-gray-600 mb-6 flex items-center gap-2">
          <Link href={resolveIndexableNavHref('', lang)} className="hover:text-[#9e3c00] no-underline">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#9e3c00] font-bold">Names (A–Z)</span>
        </nav>

        {/* Hero */}
        <div className="card p-8 mb-8 text-center bg-gradient-to-br from-orange-50/60 to-amber-50/60 border border-orange-100 rounded-2xl">
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#9e3c00] mb-3">
            {isHi ? 'हिंदू बच्चों के नाम — वर्णमाला A–Z' : 'Hindu Baby Names from A to Z'}
          </h1>
          <p className="text-[#4a2600] max-w-2xl mx-auto text-base leading-relaxed mb-4">
            {isHi
              ? 'वैदिक परंपरा में नाम का पहला अक्षर (नामाक्षर) शुभ माना जाता है। नीचे दी गई वर्णमाला से किसी भी अक्षर का चयन करें और उस अक्षर से शुरू होने वाले वैदिक नाम देखें।'
              : `In Vedic naming tradition, the starting sound (Namaakshara) connects a child's given name to their lunar Nakshatra Pada. Browse our collection of ${NAME_STATS.totalRecords} curated Hindu names organised by starting letter, gender, and Rashi.`}
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm font-bold text-[#9e3c00] mb-4">
            <span className="bg-orange-100 px-3 py-1 rounded-full">{NAME_STATS.totalRecords} Curated Names</span>
            <span className="bg-amber-100 px-3 py-1 rounded-full">{NAME_STATS.rashiCount} Rashis Covered</span>
            <span className="bg-yellow-100 px-3 py-1 rounded-full">{NAME_STATS.nakshatraCount} Nakshatras</span>
            <span className="bg-orange-50 border border-orange-200 px-3 py-1 rounded-full">{NAME_STATS.wave1IndexableCount} Featured Profiles</span>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-gray-600">
            <span>
              By{' '}
              <Link href={getAuthorHref(AUTHORS[DEFAULT_AUTHOR_SLUG])} className="font-bold text-[#9e3c00] hover:underline no-underline">
                {AUTHORS[DEFAULT_AUTHOR_SLUG].name}
              </Link>
            </span>
            <span>•</span>
            <span>Last updated: {formatReadableDate(REAL_CONTENT_DATES.hubs.namesHub)}</span>
            <span>•</span>
            <Link href="/en/editorial-policy" className="text-[#9e3c00] font-semibold hover:underline no-underline">
              Editorial Policy
            </Link>
          </div>
        </div>

        {/* A-Z Grid */}
        <section className="mb-12">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-6 text-center">
            {isHi ? 'अक्षर चुनें' : 'Select a Starting Letter'}
          </h2>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-9 gap-3">
            {alphabet.map((letter) => {
              const count = counts[letter] || 0;
              const letterLower = letter.toLowerCase();
              const indexable = count > 0 && isLetterIndexable(letterLower, 'en');

              if (count === 0) {
                return (
                  <div
                    key={letter}
                    className="flex flex-col items-center justify-center p-4 bg-gray-50 border border-gray-100 rounded-xl opacity-50 cursor-not-allowed text-center"
                  >
                    <span className="text-2xl font-extrabold text-gray-500">{letter}</span>
                    <span className="text-[11px] text-gray-500 mt-1">0 names</span>
                  </div>
                );
              }

              if (!indexable) {
                return (
                  <div
                    key={letter}
                    className="flex flex-col items-center justify-center p-4 bg-orange-50/40 border border-orange-100 rounded-xl text-center"
                    title={`Letter ${letter} currently has ${count} name in review`}
                  >
                    <span className="text-2xl font-extrabold text-[#9e3c00]">{letter}</span>
                    <span className="text-[11px] font-bold text-gray-600 mt-1">
                      {count} name
                    </span>
                  </div>
                );
              }

              return (
                <Link
                  key={letter}
                  href={`/en/names/starting-with/${letterLower}`}
                  className="flex flex-col items-center justify-center p-4 bg-white border border-orange-200 rounded-xl hover:border-orange-500 hover:shadow-md hover:bg-orange-50/50 transition-all text-center no-underline group"
                >
                  <span className="text-3xl font-extrabold text-[#9e3c00] group-hover:scale-110 transition-transform">
                    {letter}
                  </span>
                  <span className="text-[11px] font-bold text-gray-600 mt-1 group-hover:text-[#9e3c00]">
                    {count} name{count !== 1 ? 's' : ''}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Computed Directory Overview by Gender, Origin & Rashi */}
        <section className="mb-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-orange-100 rounded-2xl p-6 shadow-xs">
            <h2 className="text-lg font-extrabold text-[#9e3c00] mb-3">
              Directory Breakdown ({NAME_STATS.totalRecords} Total Entries)
            </h2>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-4">
              Our dataset compiles {genderCounts.Boy} boy names, {genderCounts.Girl} girl names, and{' '}
              {genderCounts.Unisex} unisex names across three naming categories: {classCounts.Mythological}{' '}
              scriptural and classical entries, {classCounts.Traditional} traditional names, and{' '}
              {classCounts.Modern} contemporary Sanskrit adaptations.
            </p>
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
              <div className="bg-blue-50 text-blue-800 rounded-xl p-2.5 border border-blue-100">
                <div className="text-lg">{genderCounts.Boy}</div>
                <div>Boy Names</div>
              </div>
              <div className="bg-rose-50 text-rose-800 rounded-xl p-2.5 border border-rose-100">
                <div className="text-lg">{genderCounts.Girl}</div>
                <div>Girl Names</div>
              </div>
              <div className="bg-amber-50 text-[#5a2200] rounded-xl p-2.5 border border-amber-200">
                <div className="text-lg">{genderCounts.Unisex}</div>
                <div>Unisex Names</div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-orange-100 rounded-2xl p-6 shadow-xs">
            <h2 className="text-lg font-extrabold text-[#9e3c00] mb-3">
              Browse by Moon Sign (12 Rashis)
            </h2>
            <p className="text-xs text-[#5a2200] mb-3">
              Every name in the A–Z directory maps to a primary Rashi syllable group and Nakshatra Pada:
            </p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(RASHI_DATA) as RashiKey[]).map((key) => {
                const rd = RASHI_DATA[key];
                return (
                  <Link
                    key={key}
                    href={`/en/rashi/${key}`}
                    className="inline-flex items-center gap-1 bg-orange-50/70 border border-orange-200 hover:border-orange-400 rounded-full px-3 py-1 text-xs font-bold text-[#9e3c00] no-underline"
                  >
                    <span>{rd.emoji}</span>
                    <span>{rd.sanskrit}</span>
                    <span className="text-gray-600 font-normal">({rashiCounts[key] || 0})</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Informational guide */}
        <section className="bg-orange-50/40 border border-orange-100 rounded-2xl p-6 md:p-8 mb-10">
          <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">
            {isHi ? 'वैदिक नामाक्षर और वर्णमाला का महत्व' : 'The Significance of Starting Letters in Vedic Naming'}
          </h2>
          <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
            Unlike Western traditions where names are chosen primarily for sound or family heritage alone,
            Vedic naming (Namkaran Sanskar) pairs the child&apos;s birth star (Janma Nakshatra) with traditional phonetic starting sounds.
            Each of the {NAME_STATS.nakshatraCount} Nakshatras is divided into 4 quarters (Padas), yielding 108 traditional syllable divisions across {NAME_STATS.rashiCount} Rashis.
          </p>
          <p className="text-sm text-[#4a2600] leading-relaxed mb-4">
            If you know your baby&apos;s birth date and time, you can calculate the approximate sidereal Moon sign, Nakshatra Pada, and recommended starting sound using our calculator:
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={resolveIndexableNavHref('/name-starting-letter-by-dob-time', lang)}
              className="inline-block bg-gradient-to-br from-[#c84300] to-[#9e3500] text-white font-extrabold px-6 py-2.5 rounded-full hover:shadow-md transition-all text-sm no-underline"
            >
              ✨ Calculate Starting Letters by DOB
            </Link>
            <Link
              href={resolveIndexableNavHref('/rashi', lang)}
              className="inline-block bg-white border border-orange-300 text-[#9e3c00] font-extrabold px-6 py-2.5 rounded-full hover:bg-orange-50 transition-all text-sm no-underline"
            >
              🔭 Browse by Rashi (Moon Sign)
            </Link>
            <Link
              href="/en/nakshatra"
              className="inline-block bg-white border border-orange-300 text-[#9e3c00] font-extrabold px-6 py-2.5 rounded-full hover:bg-orange-50 transition-all text-sm no-underline"
            >
              ⭐ Browse by Nakshatra
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
