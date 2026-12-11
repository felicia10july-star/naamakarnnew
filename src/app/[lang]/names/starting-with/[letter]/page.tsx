import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { NAMES_DB, NameRecord } from '@/lib/names-db';
import { RASHI_DATA, NAKSHATRA_DATA, nakshatraToSlug, computeChaldeanBreakdown, RashiKey } from '@/lib/astro';
import {
  CANONICAL_HOST,
  INDEXABLE_LOCALES_NAMES_HUB,
  buildSeoRobotsAndAlternates,
  isLetterIndexable,
  isNameIndexable,
  resolveIndexableNavHref,
} from '@/lib/seo/indexing';
import { AUTHORS, DEFAULT_AUTHOR_SLUG, REAL_CONTENT_DATES, formatReadableDate, getAuthorHref } from '@/lib/authors';

interface Props {
  params: Promise<{
    lang: string;
    letter: string;
  }>;
}

const VALID_LETTERS = [
  'a', 'b', 'c', 'd', 'e', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'r', 's', 't', 'u', 'v', 'y', 'z',
];

export const dynamicParams = true;

export async function generateStaticParams() {
  const params: { lang: string; letter: string }[] = [];
  for (const lang of INDEXABLE_LOCALES_NAMES_HUB) {
    for (const letter of VALID_LETTERS) {
      if (isLetterIndexable(letter, lang)) {
        params.push({ lang, letter });
      }
    }
  }
  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, letter } = await params;
  const letterLower = letter.toLowerCase();
  const letterUpper = letter.toUpperCase();
  const isHi = lang === 'hi';
  const url = `${CANONICAL_HOST}/${lang}/names/starting-with/${letterLower}`;
  const indexable = isLetterIndexable(letterLower, lang);
  const seo = buildSeoRobotsAndAlternates('names-letter', lang, `/names/starting-with/${letterLower}`);

  const title = isHi
    ? `${letterUpper} से शुरू होने वाले हिंदू बच्चों के नाम | Naamakaran`
    : `Baby Names Starting with ${letterUpper} | Meanings — Naamakaran`;
  const description = isHi
    ? `${letterUpper} अक्षर से शुरू होने वाले वैदिक और आधुनिक हिंदू बच्चों के नाम, संस्कृत अर्थ, चंद्र राशि एवं नक्षत्र पद।`
    : `Explore Hindu baby names starting with ${letterUpper}. Browse Sanskrit meanings, traditional Rashi links, Nakshatra Padas, and Chaldean numerology.`;

  return {
    title,
    description,
    robots: indexable ? seo.robots : 'noindex,follow',
    alternates: indexable ? seo.alternates : { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
    },
  };
}

export default async function LetterNamesPage({ params }: Props) {
  const { lang, letter } = await params;
  const letterLower = letter.toLowerCase();
  const letterUpper = letter.toUpperCase();

  if (!VALID_LETTERS.includes(letterLower)) {
    notFound();
  }

  // Filter names starting with this letter
  const matchingNames = NAMES_DB.filter(
    (n) => n.name_latin.charAt(0).toLowerCase() === letterLower
  );

  const boys = matchingNames.filter((n) => n.gender === 'Boy' || n.gender === 'Unisex');
  const girls = matchingNames.filter((n) => n.gender === 'Girl' || n.gender === 'Unisex');
  const profiledNames = matchingNames.filter((n) => isNameIndexable(n.id));

  // Compute real Nakshatra Padas matching this starting letter
  const matchingPadas = NAKSHATRA_DATA.flatMap((nak) =>
    nak.padas
      .map((syl, idx) => ({
        nakshatraName: nak.name,
        nakshatraSanskrit: nak.sanskrit,
        nakshatraSlug: nakshatraToSlug(nak.name),
        pada: idx + 1,
        syllable: syl,
        deity: nak.deity,
      }))
      .filter((item) => item.syllable.toLowerCase().startsWith(letterLower))
  );

  // Compute real Rashi distribution from matching names
  const rashiCounts: Record<string, number> = {};
  for (const n of matchingNames) {
    rashiCounts[n.rashi] = (rashiCounts[n.rashi] || 0) + 1;
  }
  const rashiBreakdown = Object.entries(rashiCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => ({
      key: key as RashiKey,
      count,
      rashi: RASHI_DATA[key as RashiKey],
    }))
    .filter((entry) => Boolean(entry.rashi));

  const letterChaldean = computeChaldeanBreakdown(letterUpper);

  const indexableLetters = VALID_LETTERS.filter((l) => isLetterIndexable(l, 'en'));
  const currentIdx = indexableLetters.indexOf(letterLower);
  const prevLetter = currentIdx > 0 ? indexableLetters[currentIdx - 1] : null;
  const nextLetter =
    currentIdx >= 0 && currentIdx < indexableLetters.length - 1
      ? indexableLetters[currentIdx + 1]
      : null;

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_HOST}/en` },
      { '@type': 'ListItem', position: 2, name: 'Names', item: `${CANONICAL_HOST}/en/names` },
      {
        '@type': 'ListItem',
        position: 3,
        name: `Letter ${letterUpper}`,
        item: `${CANONICAL_HOST}/en/names/starting-with/${letterLower}`,
      },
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
          <Link href="/en/names" className="hover:text-[#9e3c00] no-underline">
            Names
          </Link>
          <span>/</span>
          <span className="text-[#9e3c00] font-bold">Letter &apos;{letterUpper}&apos;</span>
        </nav>

        {/* Hero */}
        <div className="card p-8 mb-8 text-center bg-gradient-to-br from-orange-50/60 to-amber-50/60 border border-orange-100 rounded-2xl">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#c84300] to-[#9e3500] text-white text-3xl font-extrabold mb-3 shadow-md">
            {letterUpper}
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#9e3c00] mb-2">
            Hindu Baby Names Starting with &apos;{letterUpper}&apos;
          </h1>
          <p className="text-[#4a2600] max-w-2xl mx-auto text-sm leading-relaxed mb-4">
            Explore {matchingNames.length} curated Vedic and modern Hindu baby names beginning with the letter &apos;{letterUpper}&apos; ({boys.length} for boys, {girls.length} for girls), with {profiledNames.length} detailed scriptural and etymological profiles. In Chaldean numerology, the standalone letter &apos;{letterUpper}&apos; carries vibration value {letterChaldean.total}.
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-xs font-bold mb-4">
            <span className="bg-orange-100 text-[#9e3c00] px-3 py-1 rounded-full">
              {boys.length} Boy Names
            </span>
            <span className="bg-rose-100 text-rose-800 px-3 py-1 rounded-full">
              {girls.length} Girl Names
            </span>
            <span className="bg-amber-100 text-[#5a2200] px-3 py-1 rounded-full">
              Chaldean Base: {letterChaldean.total}
            </span>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-gray-600">
            <span>
              By{' '}
              <Link href={getAuthorHref(AUTHORS[DEFAULT_AUTHOR_SLUG])} className="font-bold text-[#9e3c00] hover:underline no-underline">
                {AUTHORS[DEFAULT_AUTHOR_SLUG].name}
              </Link>
            </span>
            <span>•</span>
            <span>Last updated: {formatReadableDate(REAL_CONTENT_DATES.hubs.namesLetter)}</span>
            <span>•</span>
            <Link href="/en/editorial-policy" className="font-semibold text-[#9e3c00] hover:underline no-underline">
              Editorial Policy
            </Link>
          </div>
        </div>

        {/* Quick Letter Navigation Bar */}
        <div className="bg-white border border-orange-100 rounded-2xl p-4 mb-8 shadow-xs">
          <span className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-2 text-center">
            Jump to Another Letter
          </span>
          <div className="flex flex-wrap justify-center gap-1.5">
            {VALID_LETTERS.map((l) => {
              const linkable = isLetterIndexable(l, 'en');
              if (!linkable) {
                return (
                  <span
                    key={l}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-xs ${
                      l === letterLower
                        ? 'bg-[#9e3c00] text-white shadow-sm'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                    title={`Letter ${l.toUpperCase()} directory (index-pending)`}
                  >
                    {l.toUpperCase()}
                  </span>
                );
              }
              return (
                <Link
                  key={l}
                  href={`/en/names/starting-with/${l}`}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-xs no-underline transition-all ${
                    l === letterLower
                      ? 'bg-[#9e3c00] text-white shadow-sm'
                      : 'bg-orange-50/80 text-[#5a2200] hover:bg-orange-100 hover:text-[#9e3c00]'
                  }`}
                >
                  {l.toUpperCase()}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Names Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {matchingNames.map((name: NameRecord) => {
            const rashi = RASHI_DATA[name.rashi as RashiKey];
            const indexableDetail = isNameIndexable(name.id);
            return (
              <div
                key={name.id}
                className="bg-white border border-orange-100 rounded-2xl p-5 hover:border-orange-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    {indexableDetail ? (
                      <Link
                        href={`/en/name/${name.id}`}
                        className="text-xl font-extrabold text-[#9e3c00] hover:text-[#5a2200] no-underline transition-colors"
                      >
                        {name.name_latin}
                      </Link>
                    ) : (
                      <span className="text-xl font-extrabold text-[#9e3c00]">
                        {name.name_latin}
                      </span>
                    )}
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        name.gender === 'Boy'
                          ? 'bg-blue-50 text-blue-800 border border-blue-100'
                          : name.gender === 'Girl'
                          ? 'bg-rose-50 text-rose-800 border border-rose-100'
                          : 'bg-amber-50 text-[#5a2200] border border-amber-100'
                      }`}
                    >
                      {name.gender}
                    </span>
                  </div>

                  <p className="text-lg font-bold text-[#9e3c00] mb-2">{name.name_native}</p>
                  <p className="text-sm text-[#4a2600] leading-relaxed mb-4">
                    {name.meaning}
                  </p>
                </div>

                <div className="pt-3 border-t border-orange-50 flex items-center justify-between text-xs">
                  {rashi ? (
                    <Link
                      href={`/en/rashi/${name.rashi}`}
                      className="text-gray-600 hover:text-[#9e3c00] font-semibold no-underline flex items-center gap-1"
                    >
                      <span>{rashi.emoji}</span>
                      <span>{rashi.sanskrit}</span>
                    </Link>
                  ) : (
                    <span className="text-gray-600 capitalize">{name.rashi}</span>
                  )}

                  {indexableDetail ? (
                    <Link
                      href={`/en/name/${name.id}`}
                      className="font-bold text-[#9e3c00] hover:underline no-underline"
                    >
                      View Details →
                    </Link>
                  ) : (
                    <span className="font-semibold text-gray-600">
                      Pada: {name.syllable_root}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Vedic Nakshatra Syllables & Rashi Breakdown for Letter */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-orange-50/50 border border-orange-100 rounded-2xl p-6">
            <h2 className="text-lg font-extrabold text-[#9e3c00] mb-2">
              Nakshatra Padas Associated with &apos;{letterUpper}&apos;
            </h2>
            {matchingPadas.length > 0 ? (
              <>
                <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
                  In the traditional 27-Nakshatra system (108 quarters), the following lunar Padas map to starting sounds beginning with &apos;{letterUpper}&apos;:
                </p>
                <div className="space-y-2">
                  {matchingPadas.map((item) => (
                    <div
                      key={`${item.nakshatraSlug}-${item.pada}`}
                      className="flex items-center justify-between bg-white border border-orange-100 rounded-xl px-3 py-2 text-xs"
                    >
                      <Link
                        href={`/en/nakshatra/${item.nakshatraSlug}`}
                        className="font-bold text-[#9e3c00] hover:underline no-underline"
                      >
                        {item.nakshatraName} ({item.nakshatraSanskrit}) — Pada {item.pada}
                      </Link>
                      <span className="font-extrabold bg-orange-100 text-[#9e3c00] px-2.5 py-0.5 rounded-full">
                        {item.syllable}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-[#4a2600] leading-relaxed">
                Names transliterated with &apos;{letterUpper}&apos; in Roman script often adapt classical Sanskrit phonetic syllables (such as soft palatal or sibilant sounds depending on Devanagari spelling). When pairing with a Janma Nakshatra, check the baby&apos;s exact lunar Pada syllable using our{' '}
                <Link href="/en/name-starting-letter-by-dob-time" className="text-[#9e3c00] font-bold underline">
                  DOB Nakshatra calculator
                </Link>
                .
              </p>
            )}
          </div>

          <div className="bg-orange-50/50 border border-orange-100 rounded-2xl p-6">
            <h2 className="text-lg font-extrabold text-[#9e3c00] mb-2">
              Rashi Coverage for Letter &apos;{letterUpper}&apos; Names
            </h2>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
              Across our {matchingNames.length} entries starting with &apos;{letterUpper}&apos;, names distribute across {rashiBreakdown.length} Vedic Moon Signs based on traditional phonetic syllables:
            </p>
            <div className="flex flex-wrap gap-2 mb-4">
              {rashiBreakdown.map((item) => (
                <Link
                  key={item.key}
                  href={`/en/rashi/${item.key}`}
                  className="bg-white border border-orange-200 hover:border-orange-400 rounded-full px-3 py-1 text-xs font-bold text-[#9e3c00] no-underline flex items-center gap-1"
                >
                  <span>{item.rashi.emoji}</span>
                  <span>{item.rashi.western}:</span>
                  <span>{item.count}</span>
                </Link>
              ))}
            </div>
            <p className="text-xs text-[#5a2200] leading-relaxed">
              Need an individualized syllable reading from birth date and time? Run the{' '}
              <Link href="/en/kundli" className="font-bold text-[#9e3c00] underline">
                Janam Kundli tool
              </Link>{' '}
              or explore all{' '}
              <Link href="/en/nakshatra" className="font-bold text-[#9e3c00] underline">
                27 Nakshatra star hubs
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Data-Driven FAQs */}
        <section className="mb-10 space-y-3">
          <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">
            Frequently Asked Questions — Letter &apos;{letterUpper}&apos; Baby Names
          </h2>
          <details className="border border-orange-100 rounded-xl p-4 bg-white group cursor-pointer">
            <summary className="font-bold text-[#9e3c00] text-sm list-none flex justify-between items-center">
              <h3 className="m-0 text-sm font-bold text-[#9e3c00]">
                How many Hindu baby names starting with &apos;{letterUpper}&apos; are listed?
              </h3>
              <span className="text-lg group-open:rotate-180 transition-transform">▾</span>
            </summary>
            <p className="mt-2.5 text-sm text-[#4a2600] leading-relaxed">
              This directory currently catalogs {matchingNames.length} baby names starting with &apos;{letterUpper}&apos;, comprising {boys.length} boy/unisex options and {girls.length} girl/unisex options.
            </p>
          </details>
          <details className="border border-orange-100 rounded-xl p-4 bg-white group cursor-pointer">
            <summary className="font-bold text-[#9e3c00] text-sm list-none flex justify-between items-center">
              <h3 className="m-0 text-sm font-bold text-[#9e3c00]">
                Which Vedic Nakshatra Padas correspond to names beginning with &apos;{letterUpper}&apos;?
              </h3>
              <span className="text-lg group-open:rotate-180 transition-transform">▾</span>
            </summary>
            <p className="mt-2.5 text-sm text-[#4a2600] leading-relaxed">
              {matchingPadas.length > 0
                ? `Traditional Nakshatra Pada syllables starting with '${letterUpper}' include ${matchingPadas.map((p) => `${p.syllable} (${p.nakshatraName} Pada ${p.pada})`).join(', ')}.`
                : `Roman spellings starting with '${letterUpper}' depend on the underlying Devanagari consonant or vowel sound; use our birth-time Nakshatra lookup to verify the exact Pada syllable.`}
            </p>
          </details>
        </section>

        {/* Next / Previous Letter Pagination */}
        <div className="flex items-center justify-between pt-6 border-t border-orange-100 mb-8">
          {prevLetter ? (
            <Link
              href={`/en/names/starting-with/${prevLetter}`}
              className="inline-flex items-center gap-2 font-bold text-sm text-[#9e3c00] hover:text-[#5a2200] no-underline bg-orange-50 px-4 py-2 rounded-full"
            >
              ← Names Starting with &apos;{prevLetter.toUpperCase()}&apos;
            </Link>
          ) : (
            <div />
          )}

          <Link
            href="/en/names"
            className="text-xs font-bold text-gray-600 hover:text-[#9e3c00] no-underline"
          >
            All Letters A–Z
          </Link>

          {nextLetter ? (
            <Link
              href={`/en/names/starting-with/${nextLetter}`}
              className="inline-flex items-center gap-2 font-bold text-sm text-[#9e3c00] hover:text-[#5a2200] no-underline bg-orange-50 px-4 py-2 rounded-full"
            >
              Names Starting with &apos;{nextLetter.toUpperCase()}&apos; →
            </Link>
          ) : (
            <div />
          )}
        </div>
      </main>
    </>
  );
}
