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
  const titles: Record<string, string> = {
    hi: 'संपादकीय नीति | Naamakaran',
    ta: 'தலையங்கக் கொள்கை | Naamakaran',
    te: 'సంపాదకీయ విధానం | Naamakaran',
    en: 'Editorial Policy | Naamakaran',
  };
  const descriptions: Record<string, string> = {
    hi: 'Naamakaran संपादकीय नीति और मानक।',
    ta: 'Naamakaran தலையங்கக் கொள்கை மற்றும் தரநிலைகள்.',
    te: 'Naamakaran సంపాదకీయ విధానం మరియు ప్రమాణాలు.',
    en: 'Learn about Naamakaran.com curation standards, scriptural citation indexing rules, correction procedures, and calculation disclosures.'
  };
  const seo = buildSeoRobotsAndAlternates('editorial-policy', lang, '/editorial-policy');
  return {
    title: titles[lang] || titles.en,
    description: descriptions[lang] || descriptions.en,
    robots: seo.robots,
    alternates: seo.alternates,
  };
}

const SECTIONS_EN = [
  {
    title: 'Our Commitment to Transparency',
    body: `Naamakaran.com documents traditional Hindu baby naming concepts and ${NAME_STATS.totalRecords} curated entries so parents can research Sanskrit meanings, starting syllables (Namaaksharas), and cultural associations clearly. Rather than claiming infallible accuracy or predicting life outcomes, we document the exact data sources and simplified calculation formulas used by our tools.`,
  },
  {
    title: 'Dataset Curation & Citation Indexing Gate',
    body: `Each record in our name directory stores Latin transliteration, native script representations, Rashi and Nakshatra associations, Chaldean numeric values, and source attribution. Under our indexing policy, only entries carrying concrete, non-placeholder scriptural citations and Sanskrit root etymologies (${NAME_STATS.wave1IndexableCount} entries in Wave 1) are submitted to search engines; placeholder or general-lexicon records remain marked noindex,follow until curated.`,
  },
  {
    title: 'Non-English Pages & Human Translation Policy',
    body: 'We do not automatically publish translated Hindi, Marathi, Tamil, Telugu, or regional name detail pages via unreviewed machine output. Regional name pages carry noindex,follow until native-language meanings and cultural notes pass human editorial review.',
  },
  {
    title: 'Calculation Model & Limitations',
    body: 'Our Rashi, Nakshatra Pada, and Janam Kundli calculators implement self-contained TypeScript astronomical approximations using an analytical lunar series, linear Chitrapaksha / Lahiri ayanamsha drift, and whole-sign house conventions. Certain positions (such as the Mars house estimate for Manglik checks) are coarse approximations intended for cultural orientation rather than observatory-grade ephemeris tables. Full math notes are published on our Methodology page.',
  },
  {
    title: 'Correction and Update Policy',
    body: 'If you identify an error in a name spelling, native script rendering, Sanskrit root, scriptural citation, or calculation behavior, please email contact@naamakaran.com with the page URL and reference note so our team can review and update the dataset in the next release.',
  },
  {
    title: 'Pending Independent Academic Review',
    body: 'External review benchmarks against published Rashtriya Panchang / Swiss Ephemeris reference tables and named Sanskrit academic sign-offs are currently tracked as open editorial milestones and will be noted transparently once completed.',
  },
];

const SECTIONS_HI = [
  {
    title: 'सटीकता और पारदर्शिता के प्रति हमारी प्रतिबद्धता',
    body: 'Naamakaran.com नामकरण परंपरा, संस्कृत अर्थों और पारंपरिक नामाक्षर सूचियों को पारदर्शी रूप से प्रस्तुत करता है।',
  },
  {
    title: 'इंडेक्सिंग मानक',
    body: 'केवल स्पष्ट शास्त्र संदर्भ और धातु-मूल वाले अंग्रेजी नाम पृष्ठ ही इंडेक्स किए जाते हैं; अन्य प्रविष्टियाँ समीक्षा होने तक noindex रहती हैं।',
  },
];

const SECTIONS_TA = [
  {
    title: 'வெளிப்படைத்தன்மை கொள்கை',
    body: 'நாமகரன்.காம் பெயர் அர்த்தங்கள் மற்றும் பாரம்பரிய நட்சத்திர எழுத்துக்களை தெளிவாக வழங்குகிறது.',
  },
];

const SECTIONS_TE = [
  {
    title: 'పారదర్శకత విధానం',
    body: 'నామకరణ్.కామ్ పేరు అర్థాలు మరియు సాంప్రదాయ నామాక్షర వివరాలను స్పష్టంగా అందిస్తుంది.',
  },
];

const EDITORIAL_FAQS = [
  {
    question: 'Why are some names in the database marked noindex?',
    answer: `Out of ${NAME_STATS.totalRecords} total records, only entries with concrete scriptural citations and verified etymology roots (${NAME_STATS.wave1IndexableCount} currently in Wave 1) are indexed so search results prioritize thoroughly attributed pages.`,
  },
  {
    question: 'Are Naamakaran Kundli calculations observatory-grade?',
    answer: 'No. Our client-side formulas use documented analytical approximations (linear Lahiri ayanamsha, 13-term Moon longitude, approximate Mars offset) suited for educational naming exploration. See /en/methodology for exact equations.',
  },
  {
    question: 'How do I report a factual error or translation fix?',
    answer: 'Email contact@naamakaran.com with the page link and supporting source reference.',
  },
];

export default async function EditorialPolicyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const sections = lang === 'hi' ? SECTIONS_HI : lang === 'ta' ? SECTIONS_TA : lang === 'te' ? SECTIONS_TE : SECTIONS_EN;

  return (
    <>
      <JsonLdSchema schema={buildBreadcrumbSchema([
        { name: 'Home', url: `${CANONICAL_HOST}/en` },
        { name: 'Editorial Policy', url: `${CANONICAL_HOST}/en/editorial-policy` },
      ])} />
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-12">
        <nav className="text-xs text-gray-600 mb-6 flex items-center gap-2">
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">Home</Link>
          <span>/</span>
          <span className="font-bold text-[#9e3c00]">Editorial Policy</span>
        </nav>

        <div className="card p-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#9e3c00] mb-4">
            {lang === 'hi' ? (
              <>संपादकीय <span className="text-[#5a2200]">नीति</span></>
            ) : lang === 'ta' ? (
              <>தலையங்கக் <span className="text-[#5a2200]">கொள்கை</span></>
            ) : lang === 'te' ? (
              <>సంపాదకీయ <span className="text-[#5a2200]">విధానం</span></>
            ) : (
              <>Editorial <span className="text-[#5a2200]">Policy</span></>
            )}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 mb-6">
            <span>
              By{' '}
              <Link href={getAuthorHref(AUTHORS[DEFAULT_AUTHOR_SLUG])} className="font-bold text-[#9e3c00] hover:underline no-underline">
                {AUTHORS[DEFAULT_AUTHOR_SLUG].name}
              </Link>
            </span>
            <span>•</span>
            <span>Last updated: {formatReadableDate(REAL_CONTENT_DATES.hubs.editorialPolicy)}</span>
            <span>•</span>
            <Link href="/en/methodology" className="text-[#9e3c00] font-semibold hover:underline no-underline">
              Methodology
            </Link>
            <span>•</span>
            <Link href="/en/contact" className="text-[#9e3c00] font-semibold hover:underline no-underline">
              Report an Error
            </Link>
          </div>

          <p className="text-[#4a2600] text-base leading-relaxed mb-8 p-5 bg-orange-50 rounded-xl border-l-4 border-[#9e3c00]">
            {lang === 'hi'
              ? 'यह नीति Naamakaran.com के संपादकीय मानकों, डेटा स्रोत नियम और इंडेक्सिंग दिशानिर्देशों को स्पष्ट करती है।'
              : lang === 'ta'
              ? 'இந்த கொள்கை நாமகரன்.காமின் உள்ளடக்க மற்றும் தரவுத் தரநிலைகளை விளக்குகிறது.'
              : lang === 'te'
              ? 'ఈ విధానం నామకరణ్.కామ్ యొక్క కంటెంట్ మరియు డేటా ప్రమాణాలను వివరిస్తుంది.'
              : 'This editorial policy documents how Naamakaran.com compiles Hindu baby name records, gates search indexing by citation quality, discloses calculator approximations, and handles user corrections.'}
          </p>

          {sections.map((s) => (
            <div key={s.title} className="mb-8">
              <h2 className="text-xl font-extrabold text-[#5a1a00] mb-3">{s.title}</h2>
              <p className="text-[#4a2600] text-base leading-relaxed">{s.body}</p>
            </div>
          ))}

          {/* TODO: publish external scholar & Panchang review schedule when completed */}
          <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-[#5a2200]">
            <strong>Review Status Note:</strong> External Sanskrit and Panchang validation benchmarks are scheduled for future publication; no unverified third-party certifications are claimed on this site.
          </div>

          {/* Inline FAQ */}
          <div className="mt-10 pt-8 border-t border-orange-100">
            <h2 className="text-xl font-extrabold text-[#9e3c00] mb-6">
              {lang === 'hi' ? 'सामान्य प्रश्न' : lang === 'ta' ? 'அடிக்கடி கேட்கப்படும் கேள்விகள்' : lang === 'te' ? 'తరచుగా అడిగే ప్రశ్నలు' : 'Frequently Asked Questions'}
            </h2>
            <div className="space-y-4">
              {EDITORIAL_FAQS.map((faq) => (
                <details key={faq.question} className="group p-4 bg-orange-50 rounded-xl border border-orange-100 cursor-pointer">
                  <summary className="font-bold text-[#5a1a00] text-sm list-none flex justify-between items-center">
                    <h3 className="m-0 font-bold text-[#5a1a00] text-sm">{faq.question}</h3>
                    <span className="text-[#9e3c00] text-lg group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="text-[#4a2600] text-sm leading-relaxed mt-3">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>

          {/* Single Contact Box */}
          <div className="mt-8 p-5 bg-orange-50 rounded-xl border border-orange-100">
            <p className="text-sm text-[#5a2200] font-bold mb-1">📬 Questions About Our Editorial Standards?</p>
            <p className="text-sm text-[#4a2600]">
              Contact us at{' '}
              <a href="mailto:contact@naamakaran.com" className="text-[#9e3c00] font-bold hover:underline">contact@naamakaran.com</a>{' '}
              with any name correction, citation question, or feedback.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-6 mt-6 border-t border-orange-100">
            <Link href="/en/about" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">👥 About Our Team</Link>
            <Link href="/en/methodology" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">🧮 Methodology</Link>
            <Link href="/en/contact" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">📧 Report an Error / Contact</Link>
            <Link href="/en/privacy" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">🔒 Privacy Policy</Link>
            <Link href="/en/terms" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">📄 Terms &amp; Conditions</Link>
          </div>
        </div>
      </main>
    </>
  );
}
