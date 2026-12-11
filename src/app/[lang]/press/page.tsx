import Navbar from '@/components/Navbar';
import Link from 'next/link';
import type { Metadata } from 'next';
import JsonLdSchema, { buildBreadcrumbSchema } from '@/components/seo/JsonLdSchema';
import { CANONICAL_HOST, INDEXABLE_LOCALES_LEGAL, buildSeoRobotsAndAlternates, NAME_STATS } from '@/lib/seo/indexing';
import { NAMES_DB } from '@/lib/names-db';
import { REAL_CONTENT_DATES, formatReadableDate } from '@/lib/authors';

export const dynamicParams = true;

export async function generateStaticParams() {
  return INDEXABLE_LOCALES_LEGAL.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const seo = buildSeoRobotsAndAlternates('press', lang, '/press');
  return {
    title: 'Press, Citations & Dataset Facts | Naamakaran',
    description:
      'Reference facts, dataset coverage statistics, open methodology citations, and contact details for journalists and researchers citing Naamakaran.com.',
    robots: seo.robots,
    alternates: seo.alternates,
  };
}

export default async function PressPage() {
  const boyCount = NAMES_DB.filter((n) => n.gender === 'Boy').length;
  const girlCount = NAMES_DB.filter((n) => n.gender === 'Girl').length;
  const unisexCount = NAMES_DB.filter((n) => n.gender === 'Unisex').length;
  const mythCount = NAMES_DB.filter((n) => n.classification === 'Mythological').length;
  const tradCount = NAMES_DB.filter((n) => n.classification === 'Traditional').length;
  const modCount = NAMES_DB.filter((n) => n.classification === 'Modern').length;

  return (
    <>
      <JsonLdSchema schema={buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_HOST}/en` },
        { name: 'Press & Media', url: `${CANONICAL_HOST}/en/press` },
      ])} />
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <nav className="text-xs text-gray-600 mb-6 flex items-center gap-2">
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">Home</Link>
          <span>/</span>
          <span className="font-bold text-[#9e3c00]">Press &amp; Dataset Reference</span>
        </nav>

        <article className="card p-6 sm:p-10 space-y-8">
          <header>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#9e3c00] mb-3">
              Press, Citations &amp; Open Dataset Reference
            </h1>
            <p className="text-sm text-[#4a2600] leading-relaxed bg-orange-50/70 border-l-4 border-[#9e3c00] p-4 rounded-xl mb-3">
              Naamakaran.com provides verifiable cultural reference data and transparent Vedic calculation tools for journalists, researchers, and parenting writers covering Hindu baby naming traditions.
            </p>
            <div className="text-xs text-gray-600">
              Dataset statistics verified directly from build data as of {formatReadableDate(REAL_CONTENT_DATES.hubs.press)}
            </div>
          </header>

          <section>
            <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-4">Verified Platform Statistics</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center mb-4">
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
                <div className="text-2xl font-extrabold text-[#9e3c00]">{NAME_STATS.totalRecords}</div>
                <div className="text-xs font-bold text-[#5a2200] mt-1">Total Curated Names</div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <div className="text-2xl font-extrabold text-[#9e3c00]">{NAME_STATS.wave1IndexableCount}</div>
                <div className="text-xs font-bold text-[#5a2200] mt-1">Wave-1 Cited Profiles</div>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
                <div className="text-2xl font-extrabold text-[#9e3c00]">{NAME_STATS.rashiCount}</div>
                <div className="text-xs font-bold text-[#5a2200] mt-1">Vedic Moon Signs (Rashis)</div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <div className="text-2xl font-extrabold text-[#9e3c00]">{NAME_STATS.nakshatraCount}</div>
                <div className="text-xs font-bold text-[#5a2200] mt-1">Janma Nakshatras (108 Padas)</div>
              </div>
            </div>
            <p className="text-sm text-[#4a2600] leading-relaxed">
              The {NAME_STATS.totalRecords}-record lexicon comprises {boyCount} boy names, {girlCount} girl names, and {unisexCount} unisex entries distributed across {mythCount} scriptural/mythological entries, {tradCount} traditional records, and {modCount} contemporary Sanskrit adaptations. Out of these, {NAME_STATS.realCitationAndEtymologyCount} carry non-placeholder citations and etymology roots, with {NAME_STATS.wave1IndexableCount} canonical unique names published in Search Wave 1.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-3">Editorial Principles &amp; Independence</h2>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
              Naamakaran.com separates educational content and dataset gating rules cleanly from sponsored messaging. We do not sell placements inside Rashi or Nakshatra syllable rankings, and every analytical approximation implemented in our birth-chart calculators is documented transparently so writers and readers understand scope and caveats before quoting numbers.
            </p>
            <p className="text-sm text-[#4a2600] leading-relaxed">
              Every regional guide, scriptural reference, and tool output may be inspected without logins or paywalls, and reader-submitted factual corrections are triaged via our editorial desk.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-3">How to Cite Naamakaran</h2>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
              When referencing a name entry, Rashi syllable table, or methodology disclosure in articles or cultural studies, please link directly to the canonical English page and attribute Naamakaran.com:
            </p>
            <div className="bg-orange-50/70 border border-orange-200 rounded-xl p-4 text-xs text-[#3d0c02] font-mono">
              Naamakaran Editorial Team. &quot;Vedic Baby Name Syllable &amp; Nakshatra Directory.&quot; Naamakaran.com, updated {formatReadableDate(REAL_CONTENT_DATES.hubs.press)}, https://naamakaran.com/en/methodology.
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-3">Media Kit &amp; Assets</h2>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
              Our brand mark is hosted at <code className="bg-orange-50 px-1 rounded">https://naamakaran.com/logo.png</code>. Downloadable high-resolution vector brand kits and localized press releases will be published here when prepared.
            </p>
            {/* TODO: Add downloadable SVG press kit zip and confirmed media mentions once approved */}
            <p className="text-xs text-[#5a2200] bg-amber-50 border border-amber-200 rounded-xl p-3">
              <strong>Note:</strong> Naamakaran does not fabricate media endorsements or partner badges. For press inquiries, reach <a href="mailto:contact@naamakaran.com" className="font-bold text-[#9e3c00] underline">contact@naamakaran.com</a>.
            </p>
          </section>

          <div className="flex flex-wrap gap-4 pt-6 border-t border-orange-100 text-xs font-bold">
            <Link href="/en/methodology" className="text-[#9e3c00] underline">🧮 Methodology</Link>
            <Link href="/en/tools" className="text-[#9e3c00] underline">🛠️ Interactive Tools</Link>
            <Link href="/en/about" className="text-[#9e3c00] underline">ℹ️ About Us</Link>
            <Link href="/en/editorial-policy" className="text-[#9e3c00] underline">📋 Editorial Policy</Link>
            <Link href="/en/contact" className="text-[#9e3c00] underline">📧 Contact</Link>
          </div>
        </article>
      </main>
    </>
  );
}
