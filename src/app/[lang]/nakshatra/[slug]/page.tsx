import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { NAKSHATRA_DATA, nakshatraToSlug, slugToNakshatra, RASHI_DATA, RashiKey } from '@/lib/astro';
import { NAMES_DB, NameRecord } from '@/lib/names-db';
import { CANONICAL_HOST, INDEXABLE_LOCALES_NAKSHATRA, isNameIndexable, buildSeoRobotsAndAlternates, isLongtailPadaIndexable } from '@/lib/seo/indexing';
import { AUTHORS, DEFAULT_AUTHOR_SLUG, REAL_CONTENT_DATES, formatReadableDate, getAuthorHref } from '@/lib/authors';

interface Props {
  params: Promise<{
    lang: string;
    slug: string;
  }>;
}

export const dynamicParams = true;

export async function generateStaticParams() {
  const params: { lang: string; slug: string }[] = [];
  for (const lang of INDEXABLE_LOCALES_NAKSHATRA) {
    for (const nakshatra of NAKSHATRA_DATA) {
      params.push({ lang, slug: nakshatraToSlug(nakshatra.name) });
    }
  }
  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const nakshatra = slugToNakshatra(slug);
  if (!nakshatra) return {};

  const isHi = lang === 'hi';
  const url = `${CANONICAL_HOST}/${lang}/nakshatra/${slug}`;
  const seo = buildSeoRobotsAndAlternates('nakshatra-detail', lang, `/nakshatra/${slug}`);

  const title = isHi
    ? `${nakshatra.sanskrit} (${nakshatra.name}) नक्षत्र के नाम | नामाक्षर एवं चरण | Naamakaran`
    : `${nakshatra.name} Nakshatra Baby Names (${nakshatra.padas.join(', ')}) — Naamakaran`;

  const description = isHi
    ? `${nakshatra.sanskrit} नक्षत्र के अनुसार बच्चों के शुभ वैदिक नाम। चार चरण के नामाक्षर (${nakshatra.padas.join(', ')}), स्वामी ग्रह ${nakshatra.dashaLord} और देवता ${nakshatra.deity}।`
    : `Auspicious Hindu baby names for ${nakshatra.name} Nakshatra (${nakshatra.sanskrit}). Namaaksharas: ${nakshatra.padas.join(', ')}. Ruling planet: ${nakshatra.dashaLord}, Deity: ${nakshatra.deity}.`;

  return {
    title,
    description,
    robots: seo.robots,
    alternates: seo.alternates,
    openGraph: {
      title,
      description,
      url,
      type: 'article',
    },
  };
}

export default async function NakshatraDetailPage({ params }: Props) {
  const { lang, slug } = await params;
  const nakshatra = slugToNakshatra(slug);

  if (!nakshatra) {
    notFound();
  }

  const currentIndex = NAKSHATRA_DATA.findIndex((n) => nakshatraToSlug(n.name) === slug);
  const prevNakshatra = currentIndex > 0 ? NAKSHATRA_DATA[currentIndex - 1] : NAKSHATRA_DATA[NAKSHATRA_DATA.length - 1];
  const nextNakshatra = currentIndex < NAKSHATRA_DATA.length - 1 ? NAKSHATRA_DATA[currentIndex + 1] : NAKSHATRA_DATA[0];

  // Indexable names matching this Nakshatra
  const matchingNames = NAMES_DB.filter(
    (n) => n.nakshatra?.toLowerCase() === nakshatra.name.toLowerCase() && isNameIndexable(n.id)
  );
  const author = AUTHORS[DEFAULT_AUTHOR_SLUG];
  const lastUpdated = REAL_CONTENT_DATES.hubs.nakshatraDetail;
  const rashiKeys = Object.keys(RASHI_DATA) as RashiKey[];
  const startRashiIdx = Math.floor(nakshatra.startDeg / 30) % 12;
  const endRashiIdx = Math.floor(Math.max(0, nakshatra.endDeg - 0.001) / 30) % 12;
  const overlappingRashis = startRashiIdx === endRashiIdx
    ? [RASHI_DATA[rashiKeys[startRashiIdx]]]
    : [RASHI_DATA[rashiKeys[startRashiIdx]], RASHI_DATA[rashiKeys[endRashiIdx]]];
  const overlappingRashiText = overlappingRashis.map((r) => `${r.sanskrit} (${r.western})`).join(' and ');
  const nakshatraOpeningAnswer = `${nakshatra.name} (${nakshatra.sanskrit}) is the #${currentIndex + 1} Vedic Nakshatra spanning ${nakshatra.startDeg.toFixed(1)}° to ${nakshatra.endDeg.toFixed(1)}° in the sidereal zodiac across ${overlappingRashiText}, ruled by Dasha lord ${nakshatra.dashaLord} (${nakshatra.dashaYears} years) and deity ${nakshatra.deity}. Its four Padas correspond to traditional starting syllables ${nakshatra.padas.join(', ')}.`;
  const pinImageUrl = `${CANONICAL_HOST}/api/og?title=${encodeURIComponent(`${nakshatra.name} Nakshatra`)}&subtitle=${encodeURIComponent(`Syllables: ${nakshatra.padas.join(', ')} · Lord: ${nakshatra.dashaLord}`)}&size=pinterest`;
  const pageUrl = `${CANONICAL_HOST}/${lang}/nakshatra/${slug}`;
  const pinShareUrl = `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(pageUrl)}&media=${encodeURIComponent(pinImageUrl)}&description=${encodeURIComponent(`${nakshatra.name} Nakshatra baby names and Pada syllables (${nakshatra.padas.join(', ')})`)}`;

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_HOST}/${lang}` },
      { '@type': 'ListItem', position: 2, name: 'Nakshatras', item: `${CANONICAL_HOST}/${lang}/nakshatra` },
      {
        '@type': 'ListItem',
        position: 3,
        name: `${nakshatra.name} (${nakshatra.sanskrit})`,
        item: `${CANONICAL_HOST}/${lang}/nakshatra/${slug}`,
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
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">
            Home
          </Link>
          <span>/</span>
          <Link href="/en/nakshatra" className="hover:text-[#9e3c00] no-underline">
            Nakshatras
          </Link>
          <span>/</span>
          <span className="text-[#9e3c00] font-bold">
            {nakshatra.name} ({nakshatra.sanskrit})
          </span>
        </nav>

        {/* Hero */}
        <div className="card p-8 mb-8 text-center bg-gradient-to-br from-orange-50/60 to-amber-50/60 border border-orange-100 rounded-2xl">
          <span className="text-xs font-bold text-gray-600 uppercase tracking-widest block mb-1">
            Vedic Lunar Mansion #{currentIndex + 1}
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-[#9e3c00] mb-2 flex items-center justify-center gap-3 flex-wrap">
            <span>{nakshatra.name} Nakshatra</span>
            <span className="text-3xl md:text-4xl text-[#b34200] font-normal">
              ({nakshatra.sanskrit})
            </span>
          </h1>
          <p className="text-gray-700 max-w-xl mx-auto text-sm mb-4">
            Spans {nakshatra.startDeg.toFixed(2)}° to {nakshatra.endDeg.toFixed(2)}° of the Vedic sidereal zodiac across {overlappingRashiText}.
          </p>
          <div className="mb-5">
            <a
              href={pinShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-white border border-rose-200 text-rose-800 text-xs font-bold px-3.5 py-1.5 rounded-full hover:bg-rose-50 no-underline"
            >
              📌 Pin {nakshatra.name} Syllable Card
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
            <div className="bg-white border border-orange-100 rounded-xl p-3 text-center">
              <span className="text-[11px] text-gray-400 block font-bold">Ruling Deity</span>
              <span className="text-sm font-extrabold text-[#5a2200]">{nakshatra.deity}</span>
            </div>
            <div className="bg-white border border-orange-100 rounded-xl p-3 text-center">
              <span className="text-[11px] text-gray-400 block font-bold">Dasha Lord</span>
              <span className="text-sm font-extrabold text-[#5a2200]">{nakshatra.dashaLord}</span>
            </div>
            <div className="bg-white border border-orange-100 rounded-xl p-3 text-center">
              <span className="text-[11px] text-gray-400 block font-bold">Sacred Symbol</span>
              <span className="text-sm font-extrabold text-[#5a2200]">{nakshatra.symbol}</span>
            </div>
            <div className="bg-white border border-orange-100 rounded-xl p-3 text-center">
              <span className="text-[11px] text-gray-400 block font-bold">Dasha Years</span>
              <span className="text-sm font-extrabold text-[#5a2200]">{nakshatra.dashaYears} Years</span>
            </div>
          </div>
          <p className="text-sm text-[#3d0c02] max-w-2xl mx-auto bg-white/80 border border-orange-200 rounded-xl px-5 py-3 mt-5 mb-3 leading-relaxed text-left">
            {nakshatraOpeningAnswer}
          </p>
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

        {/* 4 Padas Section (Links ONLY if Pada long-tail page passes data gate) */}
        <section className="mb-10">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-4">
            The 4 Padas (Quarters) of {nakshatra.name} &amp; Namaaksharas
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {nakshatra.padas.map((syllable, pIndex) => {
              const pStart = nakshatra.startDeg + pIndex * (13.3333 / 4);
              const pEnd = nakshatra.startDeg + (pIndex + 1) * (13.3333 / 4);
              const pRashiIdx = Math.floor(pStart / 30) % 12;
              const pRashi = RASHI_DATA[rashiKeys[pRashiIdx]];
              const padaLinkable = isLongtailPadaIndexable(slug, pIndex + 1, 'en');
              return padaLinkable ? (
                <Link
                  key={pIndex}
                  href={`/en/nakshatra/${slug}/${pIndex + 1}`}
                  className="bg-white border border-orange-200 hover:border-orange-500 rounded-2xl p-5 text-center shadow-xs hover:shadow-md transition-all no-underline group"
                >
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                    Pada {pIndex + 1} · {pRashi.sanskrit}
                  </span>
                  <span className="text-3xl font-extrabold text-[#9e3c00] block mb-1">{syllable}</span>
                  <span className="text-[11px] text-gray-600 block mb-1">{pStart.toFixed(2)}°–{pEnd.toFixed(2)}°</span>
                  <span className="text-xs font-bold text-[#9e3c00] group-hover:underline">View Pada {pIndex + 1} Guide →</span>
                </Link>
              ) : (
                <div
                  key={pIndex}
                  className="bg-white border border-orange-100 rounded-2xl p-5 text-center shadow-xs"
                >
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                    Pada {pIndex + 1} · {pRashi.sanskrit}
                  </span>
                  <span className="text-3xl font-extrabold text-[#9e3c00] block mb-1">{syllable}</span>
                  <span className="text-[11px] text-gray-600 block">{pStart.toFixed(2)}° – {pEnd.toFixed(2)}°</span>
                </div>
              );
            })}
          </div>

          {/* Factual Rashi & Vimshottari Reference Box (derived from NAKSHATRA_DATA & RASHI_DATA) */}
          <div className="bg-white border border-orange-100 rounded-2xl p-6 space-y-3 text-sm text-[#4a2600] leading-relaxed">
            <h3 className="text-lg font-extrabold text-[#9e3c00]">
              Zodiac Sign Overlap &amp; Naming Reference for {nakshatra.name}
            </h3>
            <p>
              In sidereal Jyotish astronomy, {nakshatra.name} ({nakshatra.sanskrit}) occupies 13°20′ of ecliptic arc from {nakshatra.startDeg.toFixed(2)}° to {nakshatra.endDeg.toFixed(2)}°, overlapping{' '}
              {overlappingRashis.map((r, idx) => (
                <span key={r.key}>
                  {idx > 0 ? ' and ' : ''}
                  <Link href={`/en/rashi/${r.key}`} className="font-bold text-[#9e3c00] underline">
                    {r.sanskrit} ({r.western})
                  </Link>
                </span>
              ))}
              . Each 3°20′ quarter (Pada) assigns one traditional starting sound ({nakshatra.padas.join(', ')}) used during the Namkaran Sanskar ceremony.
            </p>
            <p>
              Associated classical attributes recorded in Vedic Jyotish tables include presiding deity {nakshatra.deity}, Vimshottari Dasha ruler {nakshatra.dashaLord} (spanning {nakshatra.dashaYears} years in the traditional 120-year cycle), and emblem {nakshatra.symbol}.
            </p>
          </div>
        </section>

        {/* Featured Names in this Nakshatra */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-extrabold text-[#9e3c00]">
              Curated {nakshatra.name} Baby Names
            </h2>
            <span className="text-xs font-bold bg-orange-100 text-[#9e3c00] px-3 py-1 rounded-full">
              {matchingNames.length} Curated Names
            </span>
          </div>

          {matchingNames.length === 0 ? (
            <div className="bg-orange-50/50 border border-orange-100 rounded-2xl p-6 text-center text-gray-700 text-sm">
              Names mapped to {nakshatra.name} are currently being reviewed against Wave 1/2 citation criteria. Explore names via the{' '}
              {overlappingRashis.map((r, idx) => (
                <span key={r.key}>
                  {idx > 0 ? ' or ' : ''}
                  <Link href={`/en/rashi/${r.key}`} className="font-bold text-[#9e3c00] underline">
                    {r.sanskrit} Rashi directory
                  </Link>
                </span>
              ))}
              {' '}or browse the{' '}
              <Link href="/en/names" className="font-bold text-[#9e3c00] underline">A–Z Hindu Baby Names directory</Link>.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {matchingNames.map((name: NameRecord) => {
                const rashi = RASHI_DATA[name.rashi as RashiKey];
                return (
                  <div
                    key={name.id}
                    className="bg-white border border-orange-100 rounded-2xl p-5 hover:border-orange-300 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <Link
                          href={`/en/name/${name.id}`}
                          className="text-xl font-extrabold text-[#9e3c00] hover:text-[#b34200] no-underline transition-colors"
                        >
                          {name.name_latin}
                        </Link>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            name.gender === 'Boy'
                              ? 'bg-blue-50 text-blue-700 border border-blue-100'
                              : name.gender === 'Girl'
                              ? 'bg-rose-50 text-rose-700 border border-rose-100'
                              : 'bg-amber-50 text-amber-800 border border-amber-100'
                          }`}
                        >
                          {name.gender}
                        </span>
                      </div>
                      <p className="text-lg font-bold text-[#b34200] mb-1">{name.name_native}</p>
                      <p className="text-sm text-[#4a2600] leading-relaxed mb-3 line-clamp-2">
                        {name.meaning}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-orange-50 flex items-center justify-between text-xs">
                      {rashi && (
                        <Link
                          href={`/en/rashi/${name.rashi}`}
                          className="text-gray-600 hover:text-[#9e3c00] font-semibold no-underline flex items-center gap-1"
                        >
                          <span>{rashi.emoji}</span>
                          <span>{rashi.sanskrit}</span>
                        </Link>
                      )}
                      <Link
                        href={`/en/name/${name.id}`}
                        className="font-bold text-[#9e3c00] hover:underline no-underline"
                      >
                        Details →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Frequently Asked Questions (h3 headings, derived strictly from NAKSHATRA_DATA) */}
        <section className="mb-10">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-4">
            {nakshatra.name} Nakshatra — Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {[
              {
                q: `What are the starting syllables (Namaaksharas) for ${nakshatra.name} Nakshatra?`,
                a: `In traditional Vedic naming, the four quarters (Padas) of ${nakshatra.name} correspond to syllables ${nakshatra.padas.join(', ')}.`,
              },
              {
                q: `Who is the Dasha lord and deity of ${nakshatra.name}?`,
                a: `${nakshatra.name} is ruled by ${nakshatra.dashaLord} in the Vimshottari Dasha system (${nakshatra.dashaYears} years), with presiding deity ${nakshatra.deity} and symbol ${nakshatra.symbol}.`,
              },
              {
                q: `Which Rashi (Moon Sign) corresponds to ${nakshatra.name}?`,
                a: `Spanning ${nakshatra.startDeg.toFixed(1)}° to ${nakshatra.endDeg.toFixed(1)}° in the sidereal zodiac, ${nakshatra.name} falls within ${overlappingRashiText}.`,
              },
            ].map((item) => (
              <details key={item.q} className="bg-orange-50/50 border border-orange-100 rounded-xl p-4" open>
                <summary className="cursor-pointer list-none font-bold text-[#5a2200]">
                  <h3 className="text-base font-bold text-[#5a2200] inline m-0">{item.q}</h3>
                </summary>
                <p className="text-sm text-[#4a2600] mt-2 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Previous and Next Navigation */}
        <div className="flex items-center justify-between pt-6 border-t border-orange-100">
          <Link
            href={`/en/nakshatra/${nakshatraToSlug(prevNakshatra.name)}`}
            className="inline-flex items-center gap-2 font-bold text-sm text-[#9e3c00] hover:underline no-underline bg-orange-50 px-4 py-2 rounded-full"
          >
            ← {prevNakshatra.name} ({prevNakshatra.sanskrit})
          </Link>

          <Link
            href="/en/nakshatra"
            className="text-xs font-bold text-gray-600 hover:text-[#9e3c00] no-underline"
          >
            All 27 Nakshatras
          </Link>

          <Link
            href={`/en/nakshatra/${nakshatraToSlug(nextNakshatra.name)}`}
            className="inline-flex items-center gap-2 font-bold text-sm text-[#9e3c00] hover:underline no-underline bg-orange-50 px-4 py-2 rounded-full"
          >
            {nextNakshatra.name} ({nextNakshatra.sanskrit}) →
          </Link>
        </div>
      </main>
    </>
  );
}
