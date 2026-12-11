import Navbar from '@/components/Navbar';
import Link from 'next/link';
import type { Metadata } from 'next';
import JsonLdSchema, { buildBreadcrumbSchema } from '@/components/seo/JsonLdSchema';
import { AUTHORS, DEFAULT_AUTHOR_SLUG, REAL_CONTENT_DATES, formatReadableDate, getAuthorHref } from '@/lib/authors';
import { CANONICAL_HOST, INDEXABLE_LOCALES_LEGAL, buildSeoRobotsAndAlternates, NAME_STATS } from '@/lib/seo/indexing';

export const dynamicParams = true;

export async function generateStaticParams() {
  return INDEXABLE_LOCALES_LEGAL.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const seo = buildSeoRobotsAndAlternates('methodology', lang, '/methodology');
  return {
    title: 'Calculation Methodology & Formulas | Naamakaran',
    description:
      'Transparent mathematical specification of Naamakaran sidereal Moon calculations, Lahiri ayanamsha drift, Nakshatra Padas, Chaldean numerology, and known model limits.',
    robots: seo.robots,
    alternates: seo.alternates,
  };
}

export default async function MethodologyPage() {
  const author = AUTHORS[DEFAULT_AUTHOR_SLUG];

  const schemas = [
    buildBreadcrumbSchema([
      { name: 'Home', url: `${CANONICAL_HOST}/en` },
      { name: 'Methodology', url: `${CANONICAL_HOST}/en/methodology` },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: 'Naamakaran Sidereal Calculation Methodology & Mathematical Documentation',
      description: 'Exact astronomical approximations and naming dataset rules implemented in Naamakaran.',
      author: { '@type': 'Person', name: author.name, url: `${CANONICAL_HOST}/en/authors/${author.slug}` },
      publisher: { '@type': 'Organization', name: 'Naamakaran', logo: { '@type': 'ImageObject', url: `${CANONICAL_HOST}/logo.png` } },
      dateModified: REAL_CONTENT_DATES.hubs.methodology,
      url: `${CANONICAL_HOST}/en/methodology`,
    },
  ];

  return (
    <>
      <JsonLdSchema schema={schemas} />
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <nav className="text-xs text-gray-600 mb-6 flex items-center gap-2">
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">Home</Link>
          <span>/</span>
          <span className="font-bold text-[#9e3c00]">Methodology</span>
        </nav>

        <article className="card p-6 sm:p-10 space-y-8">
          <header>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#9e3c00] mb-3">
              Vedic Naming &amp; Astronomical Methodology
            </h1>
            <p className="text-sm text-[#4a2600] leading-relaxed bg-orange-50/70 border-l-4 border-[#9e3c00] p-4 rounded-xl mb-4">
              Naamakaran publishes open technical notes documenting every formula implemented in our sidereal calculators (`src/lib/astro.ts`), Chaldean letter tables, and citation-gated indexing criteria — including explicit disclosures where simplified models replace heavy server-side ephemerides.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
              <span>
                By{' '}
                <Link href={getAuthorHref(author)} className="font-bold text-[#9e3c00] hover:underline no-underline">
                  {author.name}
                </Link>
              </span>
              <span>•</span>
              <span>Last updated: {formatReadableDate(REAL_CONTENT_DATES.hubs.methodology)}</span>
            </div>
          </header>

          <section>
            <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-3">1. Sidereal Ayanamsha &amp; Lunar Longitude</h2>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
              Unlike Western tropical charts, Hindu naming custom maps planetary positions to the <strong>Nirayana (sidereal) zodiac</strong>. Our client-side library converts calendar birth date and time into Julian Day <code className="bg-orange-50 px-1 rounded">jd</code> measured from J2000.0 (<code className="bg-orange-50 px-1 rounded">2451545.0</code>) and Julian centuries <code className="bg-orange-50 px-1 rounded">T = (jd - 2451545.0) / 36525</code>.
            </p>
            <div className="bg-orange-50/60 border border-orange-200 rounded-2xl p-4 text-xs font-mono text-[#3d0c02] space-y-1.5 overflow-x-auto">
              <div>ayanamsaDeg = 23.85 + (T * 50.3) / 3600</div>
              <div>siderealMoonLon = (tropicalMoonLon_13TermSeries - ayanamsaDeg) mod 360</div>
              <div>rashiIndex = floor(siderealMoonLon / 30) mod 12</div>
              <div>nakshatraIndex = floor(siderealMoonLon / (360 / 27))</div>
              <div>padaIndex = floor((siderealMoonLon - nakshatra.startDeg) / (360 / 108)) + 1</div>
            </div>
            <p className="text-xs text-[#5a2200] mt-3 leading-relaxed">
              The tropical Moon longitude sums the 13 largest periodic lunar inequality terms (principal evection, variation, annual equation, and nodal terms). Dividing the 360° circle into {NAME_STATS.nakshatraCount} arcs of 13°20&apos; and 108 Padas of 3°20&apos; yields the child&apos;s Janma Nakshatra and Namaakshara syllable.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-3">2. Ascendant, Whole-Sign Houses &amp; Model Limitations</h2>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
              When birth coordinates are supplied, Local Mean Sidereal Time (LMST) and obliquity are combined with spherical trigonometry to estimate sidereal Lagna, and houses 1–12 are arranged using the whole-sign system.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-[#5a2200] space-y-2">
              <p className="font-bold text-[#9e3c00]">Known Simplifications &amp; Limitations (Transparent Disclosure):</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Linear Ayanamsha vs. Nutation:</strong> We use a smooth linear Chitrapaksha drift (<code className="bg-white px-1 rounded">23.85° + 50.3&quot;/cy</code>) rather than full IAU nutation tables.
                </li>
                <li>
                  <strong>Estimated Mars Offset for Manglik Check:</strong> In the quick Kundli view, Mars sidereal position is approximated relative to solar longitude (<code className="bg-white px-1 rounded">(sunLong + 45) mod 360</code>) rather than solving full Keplerian orbital elements.
                </li>
                <li>
                  <strong>Birth-Boundary Precision:</strong> For births occurring within minutes of a Rashi or Nakshatra boundary, consult an institutional Rashtriya Panchang or full Swiss Ephemeris chart.
                </li>
              </ul>
              {/* TODO: Add quantitative deviation table comparing astro.ts vs Swiss Ephemeris test dates */}
              <p className="italic pt-1">
                Editorial Roadmap: Empirical arc-minute comparison tables against published Swiss Ephemeris and Rashtriya Panchang reference dates are pending verification.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-3">3. Chaldean Numerology &amp; Lexicon Indexing</h2>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
              Each name card computes letter-by-letter Chaldean sums mapping Latin characters A–Z to digits 1–8 and reducing multi-digit totals to roots 1–9 (preserving 11, 22, and 33 where applicable before root reduction in filter buckets).
            </p>
            <p className="text-sm text-[#4a2600] leading-relaxed">
              Out of <strong>{NAME_STATS.totalRecords}</strong> curated name entries ({NAME_STATS.realCitationAndEtymologyCount} with concrete citations and etymology roots), search engine indexing in Wave 1 focuses cleanly on the <strong>{NAME_STATS.wave1IndexableCount}</strong> unique classical/scriptural entries while keeping incomplete or unreviewed translations marked <code className="bg-orange-50 px-1 rounded">noindex,follow</code>.
            </p>
          </section>

          <div className="flex flex-wrap gap-3 pt-6 border-t border-orange-100 text-xs font-bold">
            <Link href="/en/kundli" className="text-[#9e3c00] hover:underline no-underline">🕉️ Try Janam Kundli Tool</Link>
            <Link href="/en/name-starting-letter-by-dob-time" className="text-[#9e3c00] hover:underline no-underline">🔤 Starting Letters by DOB</Link>
            <Link href="/en/editorial-policy" className="text-[#9e3c00] hover:underline no-underline">📋 Editorial Policy</Link>
            <Link href="/en/about" className="text-[#9e3c00] hover:underline no-underline">ℹ️ About Naamakaran</Link>
          </div>
        </article>
      </main>
    </>
  );
}
