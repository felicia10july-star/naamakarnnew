import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { NAKSHATRA_DATA, nakshatraToSlug, slugToNakshatra, RASHI_DATA, RashiKey } from '@/lib/astro';
import { NAMES_DB, NameRecord } from '@/lib/names-db';
import {
  CANONICAL_HOST,
  ALL_LOCALES,
  isNameIndexable,
  isLongtailPadaIndexable,
  getNakshatraPadaDataMap,
  getPadaEntryKey,
} from '@/lib/seo/indexing';

interface Props {
  params: Promise<{
    lang: string;
    slug: string;
    pada: string;
  }>;
}

export const dynamicParams = true;

export async function generateStaticParams() {
  const params: { lang: string; slug: string; pada: string }[] = [];
  for (const nakshatra of NAKSHATRA_DATA) {
    const slug = nakshatraToSlug(nakshatra.name);
    for (const pada of ['1', '2', '3', '4']) {
      if (isLongtailPadaIndexable(slug, pada, 'en')) {
        params.push({ lang: 'en', slug, pada });
      }
    }
  }
  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug, pada } = await params;
  const nakshatra = slugToNakshatra(slug);
  if (!nakshatra || !['1', '2', '3', '4'].includes(pada)) return {};

  const padaNum = parseInt(pada, 10);
  const syllable = nakshatra.padas[padaNum - 1] || '';
  const url = `${CANONICAL_HOST}/${lang}/nakshatra/${slug}/${pada}`;
  const indexable = isLongtailPadaIndexable(slug, pada, lang);

  return {
    title: `${nakshatra.name} Pada ${pada} Baby Names (${syllable}) | Naamakaran`,
    description: `Vedic baby names for ${nakshatra.name} Nakshatra Pada ${pada} with starting syllable '${syllable}'.`,
    robots: indexable ? 'index,follow' : 'noindex,follow',
    alternates: indexable
      ? {
          canonical: url,
          languages: {
            'x-default': `${CANONICAL_HOST}/en/nakshatra/${slug}/${pada}`,
            en: `${CANONICAL_HOST}/en/nakshatra/${slug}/${pada}`,
          },
        }
      : {
          canonical: url,
        },
  };
}

export default async function NakshatraPadaPage({ params }: Props) {
  const { lang, slug, pada } = await params;
  const nakshatra = slugToNakshatra(slug);

  if (!nakshatra || !['1', '2', '3', '4'].includes(pada)) {
    notFound();
  }

  const padaNum = parseInt(pada, 10);
  const syllable = nakshatra.padas[padaNum - 1];
  const padaStartDeg = nakshatra.startDeg + (padaNum - 1) * (360 / 108);
  const padaEndDeg = nakshatra.startDeg + padaNum * (360 / 108);
  const midDeg = (padaStartDeg + padaEndDeg) / 2;
  const rashiKeys = Object.keys(RASHI_DATA) as RashiKey[];
  const rashiKey = rashiKeys[Math.floor(midDeg / 30) % 12];
  const rashi = RASHI_DATA[rashiKey];

  const dataMap = getNakshatraPadaDataMap();
  const dataEntry = dataMap[getPadaEntryKey(slug, pada)];
  const hasReviewedCommentary = Boolean(dataEntry?.reviewed === true && (dataEntry.commentary || '').trim().length >= 80);

  const sylPrefix = syllable.toLowerCase().slice(0, Math.min(2, syllable.length));
  const matchingNames = NAMES_DB.filter(
    (n) =>
      isNameIndexable(n.id) &&
      (n.syllable_root.toLowerCase().startsWith(sylPrefix) ||
        n.name_latin.toLowerCase().startsWith(sylPrefix))
  ).slice(0, 12);

  return (
    <>
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 py-10">
        <nav className="text-sm text-gray-600 mb-6 flex items-center gap-2">
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">
            Home
          </Link>
          <span>/</span>
          <Link href="/en/nakshatra" className="hover:text-[#9e3c00] no-underline">
            Nakshatras
          </Link>
          <span>/</span>
          <Link href={`/en/nakshatra/${slug}`} className="hover:text-[#9e3c00] no-underline">
            {nakshatra.name}
          </Link>
          <span>/</span>
          <span className="text-[#9e3c00] font-bold">Pada {pada}</span>
        </nav>

        <div className="card p-8 mb-8 text-center bg-gradient-to-br from-orange-50/60 to-amber-50/60 border border-orange-100 rounded-2xl">
          <span className="text-xs font-bold text-gray-600 uppercase tracking-widest block mb-1">
            {nakshatra.name} ({nakshatra.sanskrit}) • {rashi.western}
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#9e3c00] mb-3">
            {nakshatra.name} Nakshatra Pada {pada} Baby Names (&apos;{syllable}&apos;)
          </h1>
          <p className="text-[#4a2600] max-w-xl mx-auto text-sm mb-4">
            Sidereal Arc: {padaStartDeg.toFixed(2)}° – {padaEndDeg.toFixed(2)}° • Moon Sign:{' '}
            <Link href={`/en/rashi/${rashiKey}`} className="font-bold text-[#9e3c00] underline">
              {rashi.western}
            </Link>
          </p>

          <div className="inline-block bg-white border border-orange-200 px-6 py-3 rounded-full text-sm font-bold text-[#9e3c00] shadow-xs">
            Traditional Starting Sound: <span className="text-xl text-[#5a2200] ml-1">{syllable}</span>
          </div>
        </div>

        {/* Human-gated Pada commentary or visible TODO placeholder */}
        <section className="bg-amber-50/70 border border-amber-200 rounded-2xl p-6 mb-8 text-[#5a2200]">
          <h2 className="text-lg font-bold mb-2 flex items-center gap-2 text-[#9e3c00]">
            <span>📝</span>
            <span>Pada {pada} Naming Context &amp; Notes</span>
          </h2>
          {hasReviewedCommentary && dataEntry?.commentary ? (
            <p className="text-sm leading-relaxed">{dataEntry.commentary}</p>
          ) : (
            <>
              <p className="text-sm leading-relaxed mb-3">
                Under {nakshatra.name} Pada {pada} (ruled traditionally in the Navamsa division linked with deity {nakshatra.deity} and Dasha lord {nakshatra.dashaLord}), classical tables assign starting syllable &apos;{syllable}&apos;.
              </p>
              {/* TODO: Add verified commentary for ${slug}/${pada} in /data/nakshatra-padas.json */}
              <div className="text-xs text-[#5a2200] font-semibold bg-white/80 p-3 rounded-xl border border-amber-200">
                <strong>Editorial TODO:</strong> Human-reviewed Pada commentary has not yet been supplied in <code className="bg-amber-100 px-1 rounded">/data/nakshatra-padas.json</code> (see <code className="bg-amber-100 px-1 rounded">docs/nakshatra-pada-schema.md</code>). This page intentionally stays <code>noindex,follow</code> until reviewed.
              </div>
            </>
          )}
        </section>

        {matchingNames.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-extrabold text-[#9e3c00] mb-4">
              Sample Curated Names Matching &apos;{syllable}&apos;
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {matchingNames.map((n: NameRecord) => (
                <Link
                  key={n.id}
                  href={`/en/name/${n.id}`}
                  className="bg-white border border-orange-100 rounded-xl p-4 hover:border-orange-300 no-underline"
                >
                  <span className="font-extrabold text-base text-[#9e3c00] block">{n.name_latin}</span>
                  <span className="text-xs text-[#4a2600] line-clamp-2">{n.meaning}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="text-center">
          <Link
            href={`/en/nakshatra/${slug}`}
            className="inline-block bg-white border border-orange-300 text-[#9e3c00] font-bold px-6 py-2.5 rounded-full hover:bg-orange-50 no-underline text-sm"
          >
            ← Back to {nakshatra.name} Nakshatra &amp; Names
          </Link>
        </div>
      </main>
    </>
  );
}
