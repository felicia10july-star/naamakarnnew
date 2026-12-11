import Navbar from '@/components/Navbar';
import Link from 'next/link';
import type { Metadata } from 'next';
import { NAKSHATRA_DATA, nakshatraToSlug } from '@/lib/astro';
import { CANONICAL_HOST, INDEXABLE_LOCALES_NAKSHATRA, buildSeoRobotsAndAlternates, isLongtailPadaIndexable, resolveIndexableNavHref } from '@/lib/seo/indexing';
import { AUTHORS, DEFAULT_AUTHOR_SLUG, REAL_CONTENT_DATES, formatReadableDate, getAuthorHref } from '@/lib/authors';

export const dynamicParams = true;

export async function generateStaticParams() {
  return INDEXABLE_LOCALES_NAKSHATRA.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isHi = lang === 'hi';
  const url = `${CANONICAL_HOST}/${lang}/nakshatra`;
  const seo = buildSeoRobotsAndAlternates('nakshatra-hub', lang, '/nakshatra');

  return {
    title: isHi
      ? '27 नक्षत्र एवं नामाक्षर | जन्म नक्षत्र अनुसार नाम | Naamakaran'
      : '27 Nakshatras & Baby Name Syllables | Naamakaran',
    description: isHi
      ? 'वैदिक ज्योतिष के 27 नक्षत्र, 108 नक्षत्र पद एवं शुभ नामाक्षर। जन्म नक्षत्र के अनुसार अपने बच्चे का शुभ नाम खोजें।'
      : 'Complete guide to all 27 Vedic Nakshatras and 108 Pada syllables (Namaakshara). Discover auspicious baby names by birth star, deity, and planetary lord.',
    robots: seo.robots,
    alternates: seo.alternates,
    openGraph: {
      title: '27 Nakshatras & Baby Name Letters | Naamakaran',
      description: 'Explore all 27 Vedic Nakshatras with auspicious syllables, ruling deities, and birth star names.',
      url,
      type: 'website',
    },
  };
}

export default async function NakshatraHubPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const isHi = lang === 'hi';
  const author = AUTHORS[DEFAULT_AUTHOR_SLUG];
  const lastUpdated = REAL_CONTENT_DATES.hubs.nakshatraHub;

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_HOST}/${lang}` },
      { '@type': 'ListItem', position: 2, name: 'Nakshatras', item: `${CANONICAL_HOST}/${lang}/nakshatra` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-10">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-6 flex items-center gap-2">
          <Link href={`/${lang}`} className="hover:text-[#ff9933] no-underline">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#cc5200] font-bold">Nakshatras (27 Stars)</span>
        </nav>

        {/* Hero */}
        <div className="card p-8 mb-10 text-center bg-gradient-to-br from-orange-50/60 to-amber-50/60 border border-orange-100 rounded-2xl">
          <span className="text-5xl block mb-2">⭐</span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#cc5200] mb-3">
            {isHi ? '27 वैदिक नक्षत्र एवं 108 नामाक्षर' : 'The 27 Vedic Nakshatras (Lunar Mansions)'}
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto text-base leading-relaxed mb-4">
            {isHi
              ? 'वैदिक ज्योतिष परंपरा में चंद्र नक्षत्र के अनुसार नामकरण किया जाता है। प्रत्येक नक्षत्र 4 चरणों (पदों) में विभाजित होता है, जो पारंपरिक नामाक्षर दर्शाता है।'
              : 'In Vedic Jyotish tradition, naming by Janma Nakshatra (birth star) maps a baby’s birth constellation to traditional opening syllables. Each of the 27 Nakshatras spans 13°20′ and contains 4 Padas (quarters), forming the 108 traditional syllables (Namaaksharas).'}
          </p>
          <div className="flex justify-center flex-wrap gap-3 text-xs font-bold text-[#cc5200] mb-4">
            <span className="bg-orange-100 px-3 py-1 rounded-full">27 Nakshatras</span>
            <span className="bg-amber-100 px-3 py-1 rounded-full">108 Pada Syllables</span>
            <span className="bg-yellow-100 px-3 py-1 rounded-full">Vimshottari Dasha Lords</span>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-gray-500">
            <span>
              By{' '}
              <Link href={getAuthorHref(author)} className="font-bold text-[#cc5200] hover:underline no-underline">
                {author.name}
              </Link>
            </span>
            <span>•</span>
            <span>Last updated: {formatReadableDate(lastUpdated)}</span>
            <span>•</span>
            <Link href="/en/editorial-policy" className="text-[#ff9933] font-semibold hover:underline no-underline">
              Editorial Policy
            </Link>
          </div>
        </div>

        {/* 27 Nakshatras Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {NAKSHATRA_DATA.map((nakshatra, index) => {
            const slug = nakshatraToSlug(nakshatra.name);
            return (
              <div
                key={nakshatra.name}
                className="bg-white border border-orange-100 rounded-2xl p-6 hover:border-orange-300 hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="text-xs font-bold text-gray-400 block mb-0.5">
                        #{index + 1} of 27
                      </span>
                      <Link
                        href={`/en/nakshatra/${slug}`}
                        className="text-2xl font-extrabold text-[#9e3c00] hover:text-[#b34200] no-underline transition-colors"
                      >
                        {nakshatra.name}
                      </Link>
                    </div>
                    <span className="text-2xl font-bold text-[#ff9933]">
                      {nakshatra.sanskrit}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-gray-600 mb-4">
                    <div className="flex justify-between">
                      <span className="font-semibold text-gray-500">Ruling Planet:</span>
                      <span className="font-bold text-[#5a2200]">{nakshatra.dashaLord}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-gray-500">Deity:</span>
                      <span className="font-bold text-[#5a2200]">{nakshatra.deity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-gray-500">Symbol:</span>
                      <span className="font-bold text-[#5a2200]">{nakshatra.symbol}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-gray-500">Degrees:</span>
                      <span className="font-medium text-gray-600">
                        {nakshatra.startDeg.toFixed(1)}° – {nakshatra.endDeg.toFixed(1)}°
                      </span>
                    </div>
                  </div>

                  {/* 4 Padas */}
                  <div className="bg-orange-50/60 rounded-xl p-3 mb-4">
                    <span className="text-[11px] font-bold text-[#cc5200] uppercase tracking-wide block mb-1.5">
                      4 Pada Syllables (Namaaksharas):
                    </span>
                    <div className="grid grid-cols-4 gap-1.5 text-center">
                      {nakshatra.padas.map((pada, pIndex) => {
                        const padaLinkable = isLongtailPadaIndexable(slug, pIndex + 1, 'en');
                        return padaLinkable ? (
                          <Link
                            key={pIndex}
                            href={`/en/nakshatra/${slug}/${pIndex + 1}`}
                            className="bg-white border border-orange-200 rounded-lg py-1 hover:border-orange-400 hover:bg-orange-50 no-underline transition-all"
                          >
                            <span className="text-[10px] text-gray-600 block">P{pIndex + 1}</span>
                            <span className="font-extrabold text-xs text-[#5a2200]">{pada}</span>
                          </Link>
                        ) : (
                          <div
                            key={pIndex}
                            className="bg-white border border-orange-100 rounded-lg py-1"
                          >
                            <span className="text-[10px] text-gray-600 block">P{pIndex + 1}</span>
                            <span className="font-extrabold text-xs text-[#5a2200]">{pada}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <Link
                  href={`/en/nakshatra/${slug}`}
                  className="block text-center font-bold text-sm bg-orange-50 hover:bg-orange-100 text-[#9e3c00] py-2.5 rounded-xl transition-colors no-underline"
                >
                  View {nakshatra.name} Names &amp; Details →
                </Link>
              </div>
            );
          })}
        </div>

        {/* Informational Callout */}
        <section className="bg-gradient-to-br from-amber-50 to-orange-50 border border-orange-200 rounded-2xl p-6 md:p-8 text-center">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-2">
            Find Your Baby&apos;s Traditional Janma Nakshatra
          </h2>
          <p className="text-gray-700 max-w-xl mx-auto text-sm mb-5">
            Not sure which Nakshatra and Pada corresponds to your baby&apos;s birth time? Enter the birth date and time to estimate the sidereal Moon longitude using our in-app calculator.
          </p>
          <Link
            href={resolveIndexableNavHref('/name-starting-letter-by-dob-time', lang)}
            className="inline-block bg-[#9e3c00] text-white font-extrabold px-8 py-3 rounded-full hover:shadow-lg transition-all text-sm no-underline"
          >
            ✨ Calculate Nakshatra by Birth Details
          </Link>
        </section>
      </main>
    </>
  );
}
