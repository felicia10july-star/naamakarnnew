import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { RASHI_DATA, RashiKey } from '@/lib/astro';
import { NAMES_DB, NameRecord } from '@/lib/names-db';
import {
  CANONICAL_HOST,
  ALL_LOCALES,
  isNameIndexable,
  isLongtailRashiGenderIndexable,
} from '@/lib/seo/indexing';

interface Props {
  params: Promise<{
    lang: string;
    slug: string;
    gender: string;
  }>;
}

export const dynamicParams = true;

export async function generateStaticParams() {
  const params: { lang: string; slug: string; gender: string }[] = [];
  for (const slug of Object.keys(RASHI_DATA)) {
    for (const gender of ['baby-boy', 'baby-girl']) {
      if (isLongtailRashiGenderIndexable(slug, gender, 'en')) {
        params.push({ lang: 'en', slug, gender });
      }
    }
  }
  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug, gender } = await params;
  const rashi = RASHI_DATA[slug as RashiKey];
  if (!rashi || !['baby-boy', 'baby-girl'].includes(gender)) return {};

  const genderLabel = gender === 'baby-boy' ? 'Boy' : 'Girl';
  const url = `${CANONICAL_HOST}/${lang}/rashi/${slug}/${gender}`;
  const indexable = isLongtailRashiGenderIndexable(slug, gender, lang);

  return {
    title: `${rashi.sanskrit} (${rashi.western}) ${genderLabel} Names | Naamakaran`,
    description: `Hindu baby ${genderLabel.toLowerCase()} names for ${rashi.sanskrit} Rashi with starting syllables ${rashi.syllables.join(', ')}.`,
    robots: indexable ? 'index,follow' : 'noindex,follow',
    alternates: indexable
      ? {
          canonical: url,
          languages: {
            'x-default': `${CANONICAL_HOST}/en/rashi/${slug}/${gender}`,
            en: `${CANONICAL_HOST}/en/rashi/${slug}/${gender}`,
          },
        }
      : {
          canonical: url,
        },
  };
}

export default async function RashiGenderScaffoldPage({ params }: Props) {
  const { lang, slug, gender } = await params;
  const rashi = RASHI_DATA[slug as RashiKey];

  if (!rashi || !['baby-boy', 'baby-girl'].includes(gender)) {
    notFound();
  }

  const genderFilter = gender === 'baby-boy' ? 'Boy' : 'Girl';
  const matchingNames = NAMES_DB.filter(
    (n) => n.rashi === slug && (n.gender === genderFilter || n.gender === 'Unisex') && isNameIndexable(n.id)
  );

  return (
    <>
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-10">
        <nav className="text-sm text-gray-600 mb-6 flex items-center gap-2">
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">
            Home
          </Link>
          <span>/</span>
          <Link href="/en/rashi" className="hover:text-[#9e3c00] no-underline">
            Rashi
          </Link>
          <span>/</span>
          <Link href={`/en/rashi/${slug}`} className="hover:text-[#9e3c00] no-underline">
            {rashi.sanskrit}
          </Link>
          <span>/</span>
          <span className="text-[#9e3c00] font-bold">{genderFilter} Names</span>
        </nav>

        <div className="card p-8 mb-8 text-center bg-gradient-to-br from-orange-50/60 to-amber-50/60 border border-orange-100 rounded-2xl">
          <span className="text-4xl block mb-2">{rashi.emoji}</span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#9e3c00] mb-2">
            {rashi.sanskrit} Rashi Baby {genderFilter} Names
          </h1>
          <p className="text-[#4a2600] max-w-xl mx-auto text-sm mb-4">
            Curated {genderFilter.toLowerCase()} names for {rashi.sanskrit} ({rashi.western}) Moon sign in language preview ({lang}).
          </p>
          <div className="flex justify-center gap-2 flex-wrap">
            {rashi.syllables.map((s) => (
              <span key={s} className="bg-orange-100 text-[#9e3c00] font-bold text-xs px-3 py-1 rounded-full">
                Syllable: {s}
              </span>
            ))}
          </div>
        </div>

        {/* Editorial TODO placeholder — keeps page noindex,follow until human introduction supplied */}
        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-6 mb-8 text-[#5a2200]">
          <h2 className="text-lg font-bold mb-2 flex items-center gap-2 text-[#9e3c00]">
            <span>📝</span>
            <span>Editorial Introduction (Pending Review)</span>
          </h2>
          <p className="text-sm leading-relaxed mb-3">
            Names filtered here match {rashi.sanskrit} ({rashi.western}) — ruled traditionally by {rashi.lord} ({rashi.element} element) — and the {genderFilter} / Unisex categories.
          </p>
          {/* TODO: Add verified editorial introduction for ${rashi.sanskrit} ${genderFilter} names in src/lib/seo/indexing.ts before flipping RASHI_GENDER_EDITORIAL_REVIEWED */}
          <div className="text-xs text-[#5a2200] font-semibold bg-white/80 p-3 rounded-xl border border-amber-200">
            <strong>Status:</strong> Editorial introduction pending (<code className="bg-amber-100 px-1 rounded">RASHI_GENDER_EDITORIAL_REVIEWED = false</code>). This page stays <code>noindex,follow</code> with a self-referencing canonical.
          </div>
        </div>

        {/* Names list */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {matchingNames.map((name: NameRecord) => (
            <div
              key={name.id}
              className="bg-white border border-orange-100 rounded-2xl p-5 hover:border-orange-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <Link
                  href={`/en/name/${name.id}`}
                  className="text-xl font-extrabold text-[#9e3c00] hover:underline no-underline block mb-1"
                >
                  {name.name_latin}
                </Link>
                <p className="text-base font-bold text-[#5a2200] mb-2">{name.name_native}</p>
                <p className="text-sm text-[#4a2600] line-clamp-2 mb-3">{name.meaning}</p>
              </div>
              <Link
                href={`/en/name/${name.id}`}
                className="text-xs font-bold text-[#9e3c00] hover:underline no-underline text-right block"
              >
                View Name →
              </Link>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link
            href={`/en/rashi/${slug}`}
            className="inline-block bg-white border border-orange-300 text-[#9e3c00] font-bold px-6 py-2.5 rounded-full hover:bg-orange-50 no-underline text-sm"
          >
            ← Back to all {rashi.sanskrit} Names
          </Link>
        </div>
      </main>
    </>
  );
}
