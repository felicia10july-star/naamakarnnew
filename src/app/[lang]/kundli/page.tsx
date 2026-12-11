import type { Metadata } from 'next';
import Link from 'next/link';
import KundliPageClient from './KundliPageClient';
import Navbar from '@/components/Navbar';
import { CANONICAL_HOST, INDEXABLE_LOCALES_KUNDLI, buildSeoRobotsAndAlternates, NAME_STATS } from '@/lib/seo/indexing';
import { AUTHORS, DEFAULT_AUTHOR_SLUG, REAL_CONTENT_DATES, formatReadableDate, getAuthorHref } from '@/lib/authors';

type Props = {
  params: Promise<{ lang: string }>;
};

export const dynamicParams = true;

export async function generateStaticParams() {
  return INDEXABLE_LOCALES_KUNDLI.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const seo = buildSeoRobotsAndAlternates('kundli', lang, '/kundli');

  const titles: Record<string, string> = {
    en: 'Free Janam Kundli & Rashi Chart Calculator | Naamakaran',
    hi: 'मुफ्त जन्म कुंडली जनरेटर | जन्म चक्र — Naamakaran',
    bn: 'ফ্রি জন্ম কুণ্ডলী জেনারেটর | জন্ম ছক — Naamakaran',
    ta: 'இலவச ஜாதக கட்டம் | வேத ஜாதகம் — Naamakaran',
    te: 'ఉచిత జన్మ కుండలి జెనరేటర్ — Naamakaran',
    mr: 'मोफत जन्म कुंडली जनरेटर — Naamakaran',
    gu: 'મફત જન્મ કુંડળી જનરેટર — Naamakaran',
    kn: 'ಉಚಿತ ಜನ್ಮ ಕುಂಡಲಿ — Naamakaran',
    ml: 'സൗജന്യ ജന്മ കുണ്ഡലി — Naamakaran',
    pa: 'ਮੁਫ਼ਤ ਜਨਮ ਕੁੰਡਲੀ — Naamakaran',
  };

  const descriptions: Record<string, string> = {
    en: 'Generate a free Vedic Janam Kundli (birth chart) view in-memory: inspect sidereal Moon Rashi, Nakshatra Pada syllables, Lagna, Vimshottari Dasha, and whole-sign chart.',
    hi: 'तुरंत वैदिक जन्म कुंडली बनाएं — चंद्र राशि, नक्षत्र, लग्न, विंशोत्तरी दशा और नामाक्षर विवरण बिना डेटा सेव किए देखें।',
    bn: 'বিনামূল্যে বৈদিক জন্ম কুণ্ডলী, চন্দ্র রাশি, নক্ষত্র ও লগ্ন বিশ্লেষণ দেখুন।',
    ta: 'சந்திர ராசி, நட்சத்திரம், லக்னம் மற்றும் தசா விவரங்களை இலவசமாகப் பாருங்கள்.',
    te: 'చంద్ర రాశి, నక్షత్రం, లగ్నం మరియు దశ వివరాలను ఉచితంగా చూడండి.',
    mr: 'चंद्र राशी, नक्षत्र, लग्न आणि दशा तपशील त्वरित पहा.',
    gu: 'ચંદ્ર રાશિ, નક્ષત્ર, લગ્ન અને દશા વિગતો તરત જુઓ.',
    kn: 'ಚಂದ್ರ ರಾಶಿ, ನಕ್ಷತ್ರ ಮತ್ತು ಲಗ್ನ ವಿವರಗಳನ್ನು ಉಚಿತವಾಗಿ ವೀಕ್ಷಿಸಿ.',
    ml: 'ചന്ദ്ര രാശി, നക്ഷത്രം, ലഗ്നം എന്നിവ സൗജന്യമായി കാണുക.',
    pa: 'ਚੰਦਰ ਰਾਸ਼ੀ, ਨਕਸ਼ਤਰ ਅਤੇ ਲਗਨ ਵੇਰਵੇ ਮੁਫ਼ਤ ਵੇਖੋ।',
  };

  const title = titles[lang] || titles.en;
  const description = descriptions[lang] || descriptions.en;
  const url = `${CANONICAL_HOST}/${lang}/kundli`;

  return {
    title,
    description,
    robots: seo.robots,
    alternates: seo.alternates,
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      images: [
        {
          url: `${CANONICAL_HOST}/api/og?title=Free%20Janam%20Kundli&subtitle=Sidereal%20Vedic%20Birth%20Chart%20Calculator`,
          width: 1200,
          height: 630,
          alt: title,
        }
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${CANONICAL_HOST}/api/og?title=Free%20Janam%20Kundli&subtitle=Sidereal%20Vedic%20Birth%20Chart%20Calculator`],
    }
  };
}

export default async function KundliPage({ params }: Props) {
  await params;

  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Naamakaran Free Janam Kundli Calculator',
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'All',
    url: `${CANONICAL_HOST}/en/kundli`,
    description: 'In-memory Vedic Janam Kundli summary displaying Moon Rashi, Nakshatra Pada syllables, whole-sign houses, and Vimshottari Dasha periods.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD'
    }
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_HOST}/en` },
      { '@type': 'ListItem', position: 2, name: 'Janam Kundli', item: `${CANONICAL_HOST}/en/kundli` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-6">
        <nav className="text-xs text-gray-600 mb-4 flex items-center gap-2">
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">Home</Link>
          <span>/</span>
          <span className="font-bold text-[#9e3c00]">Janam Kundli</span>
        </nav>

        <KundliPageClient />

        {/* Server-Rendered Educational Documentation & FAQs (>250 words in en) */}
        <section className="mt-10 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-orange-100 shadow-xs">
            <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-3">
              How Our Vedic Birth Chart Calculations Work
            </h2>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
              Traditional Hindu astrology (Jyotish) organizes birth parameters using the <strong>Nirayana (sidereal) zodiac</strong> rather than the Western tropical ecliptic. When you submit a birth date, local time, and city name above, our calculator computes Julian Day numbers in-memory, applies a linear Chitrapaksha / Lahiri Ayanamsha correction, and maps planetary longitudes into the {NAME_STATS.rashiCount} Rashis and {NAME_STATS.nakshatraCount} Nakshatras.
            </p>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
              From Moon longitude, we derive the baby&apos;s Janma Nakshatra, quarter (Pada), traditional <strong>Namaakshara</strong> starting syllable, and starting balance of the 120-year <strong>Vimshottari Dasha</strong> sequence. Houses are charted using the whole-sign system measured from the calculated Ascendant (Lagna). Birth details are never stored on our database servers.
            </p>
            <p className="text-xs text-[#5a2200] bg-amber-50 border border-amber-200 rounded-xl p-3.5 leading-relaxed">
              <strong>Calculation scope &amp; transparency:</strong> Planetary positions (such as our Mars house check for traditional Manglik lookup) use simplified analytical approximations designed for educational and naming exploration rather than clinical or high-precision observatories. Read exact formulas on our{' '}
              <Link href="/en/methodology" className="font-bold text-[#9e3c00] underline">
                Calculation Methodology page
              </Link>
              .
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 mt-4 pt-3 border-t border-orange-100">
              <span>
                Reviewed by{' '}
                <Link href={getAuthorHref(AUTHORS[DEFAULT_AUTHOR_SLUG])} className="font-bold text-[#9e3c00] hover:underline no-underline">
                  {AUTHORS[DEFAULT_AUTHOR_SLUG].name}
                </Link>
              </span>
              <span>•</span>
              <span>Last updated: {formatReadableDate(REAL_CONTENT_DATES.hubs.tools)}</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-orange-100 shadow-xs space-y-3">
            <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">
              Janam Kundli — Frequently Asked Questions
            </h2>
            <details className="border border-orange-100 rounded-xl p-4 bg-orange-50/40 group cursor-pointer">
              <summary className="font-bold text-sm text-[#3d0c02] list-none flex justify-between items-center">
                <h3 className="m-0 text-sm font-bold text-[#3d0c02]">
                  What details do I need to generate a baby&apos;s Janam Kundli?
                </h3>
                <span className="text-[#9e3c00] font-bold group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-2.5 text-sm text-[#4a2600] leading-relaxed">
                Enter the birth date (required), plus exact or approximate time and birthplace city if known. Even if clock time is unknown, selecting unknown time estimates the approximate Moon sign and solar longitude for noon local time.
              </p>
            </details>

            <details className="border border-orange-100 rounded-xl p-4 bg-orange-50/40 group cursor-pointer">
              <summary className="font-bold text-sm text-[#3d0c02] list-none flex justify-between items-center">
                <h3 className="m-0 text-sm font-bold text-[#3d0c02]">
                  How does Kundli connect to baby naming (Namkaran)?
                </h3>
                <span className="text-[#9e3c00] font-bold group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-2.5 text-sm text-[#4a2600] leading-relaxed">
                Traditional Namkaran Sanskar derives the preferred opening syllable (Namaakshara) from the Moon&apos;s Nakshatra quarter (Pada). Once you view your Moon sign and Nakshatra, browse matching profiles in our{' '}
                <Link href="/en/rashi" className="font-bold text-[#9e3c00] underline">12 Rashi directory</Link> or{' '}
                <Link href="/en/nakshatra" className="font-bold text-[#9e3c00] underline">27 Nakshatra hubs</Link>.
              </p>
            </details>

            <details className="border border-orange-100 rounded-xl p-4 bg-orange-50/40 group cursor-pointer">
              <summary className="font-bold text-sm text-[#3d0c02] list-none flex justify-between items-center">
                <h3 className="m-0 text-sm font-bold text-[#3d0c02]">
                  Is my child&apos;s birth data saved on Naamakaran servers?
                </h3>
                <span className="text-[#9e3c00] font-bold group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-2.5 text-sm text-[#4a2600] leading-relaxed">
                No. Birth parameters submitted to our Kundli API route are evaluated ephemerally in memory and discarded after returning your response, with no personal birth-chart database stored. See our <Link href="/en/privacy" className="font-bold text-[#9e3c00] underline">Privacy Policy</Link>.
              </p>
            </details>
          </div>
        </section>
      </main>
    </>
  );
}
