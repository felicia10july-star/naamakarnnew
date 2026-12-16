import Navbar from '@/components/Navbar';
import Link from 'next/link';
import type { Metadata } from 'next';
import JsonLdSchema, { buildBreadcrumbSchema } from '@/components/seo/JsonLdSchema';
import { CANONICAL_HOST, INDEXABLE_LOCALES_LEGAL, buildSeoRobotsAndAlternates, NAME_STATS } from '@/lib/seo/indexing';
import { AUTHORS, DEFAULT_AUTHOR_SLUG, REAL_CONTENT_DATES, formatReadableDate, getAuthorHref } from '@/lib/authors';

export const dynamicParams = true;

export async function generateStaticParams() {
  return INDEXABLE_LOCALES_LEGAL.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const seo = buildSeoRobotsAndAlternates('tools-hub', lang, '/tools');
  return {
    title: 'Free Vedic Baby Naming & Kundli Tools | Naamakaran',
    description:
      'Explore all Naamakaran interactive tools: Birth-Date Starting Letter Calculator, Free Janam Kundli Generator, Parent Name Combiner, and embeddable Rashi Finder widget.',
    robots: seo.robots,
    alternates: seo.alternates,
  };
}

const TOOL_CARDS = [
  {
    href: '/en/name-starting-letter-by-dob-time',
    icon: '🔤',
    title: 'Baby Name Letters by DOB & Time',
    badge: '6 Indian Languages',
    desc: 'Compute approximate sidereal Moon longitude, Janma Nakshatra Pada (108 quarters), traditional Namaakshara starting syllables, and matching baby names.',
    cta: 'Calculate Letters by DOB →',
  },
  {
    href: '/en/kundli',
    icon: '🕉️',
    title: 'Janam Kundli & Rashi Chart Calculator',
    badge: 'In-Memory Privacy',
    desc: 'Generate a South Indian whole-sign chart showing Moon Rashi, Nakshatra, Ascendant (Lagna), Vimshottari Dasha sequence, and planetary degrees without database storage.',
    cta: 'Generate Free Kundli →',
  },
  {
    href: '/en/combine-parents-names',
    icon: '💞',
    title: "Combine Parents' Names Generator",
    badge: `${NAME_STATS.totalRecords} Lexicon Entries`,
    desc: 'Blend father and mother names phonetically into baby boy, baby girl, unisex, or couple monikers with letter contribution breakdowns and Chaldean digit sums.',
    cta: 'Blend Parents Names →',
  },
  {
    href: '/en/milan',
    icon: '💍',
    title: 'Milan (Marriage & Compatibility)',
    badge: 'Separate Relationship Guide',
    desc: 'Independent Ank Shastra compatibility & marriage outlook tool computing both partners’ Moolank, Bhagyank, Chaldean Namank, and Personal Years privately in-browser.',
    cta: 'Open Milan Compatibility →',
  },
  {
    href: '/en/names',
    icon: '📖',
    title: 'A–Z Vedic Baby Name Explorer',
    badge: 'By Rashi & Nakshatra',
    desc: `Browse ${NAME_STATS.totalRecords} curated names organized across all ${NAME_STATS.rashiCount} Rashis, ${NAME_STATS.nakshatraCount} Nakshatras, and starting letters with cited classical roots.`,
    cta: 'Browse Names Directory →',
  },
];

export default async function ToolsHubPage() {
  const embedSnippet = `<iframe src="https://naamakaran.com/en/embed/rashi-finder" width="100%" height="360" style="border:1px solid #fed7aa;border-radius:16px;" loading="lazy" title="Naamakaran Rashi Finder Widget"></iframe>`;

  return (
    <>
      <JsonLdSchema schema={buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_HOST}/en` },
        { name: 'Tools', url: `${CANONICAL_HOST}/en/tools` },
      ])} />
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <nav className="text-xs text-gray-600 mb-6 flex items-center gap-2">
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">Home</Link>
          <span>/</span>
          <span className="font-bold text-[#9e3c00]">Naming Tools</span>
        </nav>

        <header className="card p-8 text-center mb-10 bg-gradient-to-br from-orange-50/60 to-amber-50/50 border border-orange-100 rounded-2xl">
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#9e3c00] mb-3">
            Free Vedic Baby Naming &amp; Astrology Tools
          </h1>
          <p className="text-sm md:text-base text-[#4a2600] max-w-2xl mx-auto leading-relaxed mb-4">
            Every Naamakaran utility runs transparently without login walls or stored birth records. Look up Nakshatra starting letters from birth time, build a Janam Kundli overview, or blend both parents&apos; names alongside classical Sanskrit meanings.
          </p>
          <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-gray-600">
            <span>
              Maintained by{' '}
              <Link href={getAuthorHref(AUTHORS[DEFAULT_AUTHOR_SLUG])} className="font-bold text-[#9e3c00] hover:underline no-underline">
                {AUTHORS[DEFAULT_AUTHOR_SLUG].name}
              </Link>
            </span>
            <span>•</span>
            <span>Last updated: {formatReadableDate(REAL_CONTENT_DATES.hubs.tools)}</span>
            <span>•</span>
            <Link href="/en/methodology" className="font-bold text-[#9e3c00] hover:underline no-underline">
              See Calculation Methodology
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {TOOL_CARDS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="card p-6 bg-white border border-orange-200 hover:border-[#9e3c00] hover:shadow-md transition-all no-underline flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-3xl">{tool.icon}</span>
                  <span className="text-[11px] font-bold bg-orange-100 text-[#9e3c00] px-2.5 py-0.5 rounded-full">
                    {tool.badge}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2 group-hover:underline">
                  {tool.title}
                </h2>
                <p className="text-sm text-[#4a2600] leading-relaxed mb-4">
                  {tool.desc}
                </p>
              </div>
              <span className="text-sm font-extrabold text-[#9e3c00]">{tool.cta}</span>
            </Link>
          ))}
        </section>

        <section className="card p-6 sm:p-8 bg-orange-50/40 border border-orange-200 rounded-2xl mb-10">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-3">
            Which Naming Tool Should You Start With?
          </h2>
          <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
            Expectant parents preparing before delivery often start with our <strong>A–Z Directory</strong> or <strong>Combine Parents&apos; Names Generator</strong> to shortlist meanings and family combinations across Sanskrit, Vedic, and global naming traditions.
          </p>
          <p className="text-sm text-[#4a2600] leading-relaxed mb-4">
            Once your baby is born and you have the birth date, clock time, and birthplace, use the <strong>Starting Letters by DOB &amp; Time</strong> calculator or <strong>Janam Kundli Calculator</strong> to identify the calculated Chandra Rashi (Moon sign) and Janma Nakshatra Pada syllable before finalizing names for the Namkaran ceremony.
          </p>

          <h3 className="text-base font-extrabold text-[#5a2200] mb-2">Do these calculators store private birth records?</h3>
          <p className="text-xs sm:text-sm text-[#4a2600] leading-relaxed mb-4">
            No. Birth dates, cities, and parental inputs run ephemerally in-memory and any saved shortlist stays locally inside your own web browser. Review our transparent formula limitations on the{' '}
            <Link href="/en/methodology" className="font-bold text-[#9e3c00] underline">Methodology documentation</Link>.
          </p>
        </section>

        <section className="card p-6 sm:p-8 bg-orange-50/40 border border-orange-200 rounded-2xl">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-2">
            Embeddable Rashi Finder Widget for Parenting Blogs
          </h2>
          <p className="text-sm text-[#4a2600] leading-relaxed mb-4">
            Run a parenting site, community newsletter, or Hindu cultural blog? Copy the lightweight <code className="bg-white px-1 rounded">iframe</code> snippet below to embed a Rashi-by-starting-letter lookup card for your readers with proper attribution to Naamakaran.com.
          </p>
          <pre className="bg-white border border-orange-200 rounded-xl p-4 text-xs text-[#3d0c02] overflow-x-auto select-all">
            <code>{embedSnippet}</code>
          </pre>
          <div className="flex flex-wrap gap-4 mt-4 text-xs font-bold">
            <Link href="/en/rashi" className="text-[#9e3c00] underline">Browse All 12 Rashis</Link>
            <Link href="/en/nakshatra" className="text-[#9e3c00] underline">Explore 27 Nakshatras</Link>
            <Link href="/en/press" className="text-[#9e3c00] underline">Press &amp; Data Citations</Link>
          </div>
        </section>
      </main>
    </>
  );
}
