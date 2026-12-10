import Navbar from '@/components/Navbar';
import Link from 'next/link';
import type { Metadata } from 'next';
import JsonLdSchema, { buildOrganizationSchema, buildBreadcrumbSchema } from '@/components/seo/JsonLdSchema';
import { AUTHORS, DEFAULT_AUTHOR_SLUG, REAL_CONTENT_DATES, formatReadableDate, getAuthorHref } from '@/lib/authors';
import { CANONICAL_HOST, buildSeoRobotsAndAlternates, NAME_STATS } from '@/lib/seo/indexing';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const titles: Record<string, string> = {
    hi: 'Naamakaran के बारे में | वैदिक नामकरण प्लेटफॉर्म',
    ta: 'Naamakaran பற்றி | வேத குழந்தை பெயரிடும் தளம்',
    te: 'Naamakaran గురించి | వేద శిశు నామకరణ వేదిక',
    kn: 'Naamakaran ಬಗ್ಗೆ | ವೇದ ಮಗು ಹೆಸರಿಡುವ ವೇದಿಕೆ',
    ml: 'Naamakaran കുറിച്ച് | വേദ ശിശു നാമകരണ വേദി',
    bn: 'Naamakaran সম্পর্কে | বৈদিক শিশু নামকরণ প্ল্যাটফর্ম',
    gu: 'Naamakaran વિશે | વૈદિક શિશુ નામકરણ પ્લેટફોર્મ',
    pa: 'Naamakaran ਬਾਰੇ | ਵੈਦਿਕ ਬੱਚੇ ਦਾ ਨਾਮਕਰਣ ਪਲੇਟਫਾਰਮ',
    mr: 'Naamakaran बद्दल | वैदिक बालक नामकरण व्यासपीठ',
    en: 'About Naamakaran | Vedic Naming Methodology & Team',
  };
  const descriptions: Record<string, string> = {
    hi: 'Naamakaran.com के बारे में जानें — वैदिक ज्योतिष पर आधारित हिंदू बच्चों का नामकरण।',
    ta: 'நாமகரன்.காம் பற்றி அறியுங்கள் — வேத ஜோதிடம் அடிப்படையிலான இந்து குழந்தை பெயரிடல்.',
    te: 'నామకరణ్.కామ్ గురించి తెలుసుకోండి — వేద జ్యోతిషశాస్త్రం ఆధారిత హిందూ శిశు నామకరణం.',
    en: `Learn how Naamakaran compiles ${NAME_STATS.totalRecords} Hindu baby names, computes approximate sidereal Nakshatra Padas in-browser, and enforces citation indexing rules.`,
  };
  const seo = buildSeoRobotsAndAlternates('about', lang, '/about');
  return {
    title: titles[lang] || titles.en,
    description: descriptions[lang] || descriptions.en,
    robots: seo.robots,
    alternates: seo.alternates,
  };
}

// ── Verified Contributor Roles (TODO: replace with verified reviewer bios once onboarded) ──
const MAINTAINER_ROLES = [
  {
    name: AUTHORS[DEFAULT_AUTHOR_SLUG].name,
    role: 'Editorial Compilation & Data Standards',
    details: 'Maintains name dictionary indexing gates, scriptural citation formatting, and error-correction triage.',
    status: 'Active',
    emoji: '✍️',
    color: 'from-orange-50 to-amber-50',
    border: 'border-orange-200',
  },
  {
    name: 'Rahul Jha',
    role: 'Site Engineering & Sidereal Math Implementation',
    details: 'Maintains the Next.js codebase, astronomical approximation utilities in astro.ts, and client-side naming tools.',
    status: 'Active',
    emoji: '💻',
    color: 'from-amber-50 to-yellow-50',
    border: 'border-amber-200',
  },
];

// ── Reference Literature Used for Categorization ─────────────────────────────────
const SOURCES = [
  { title: 'Brihat Parashara Hora Shastra', author: 'Traditional Jyotish Corpus', domain: 'Nakshatra mapping & whole-sign conventions' },
  { title: 'Surya Siddhanta', author: 'Classical Astronomical Treatise', domain: 'Sidereal lunar & seasonal frameworks' },
  { title: 'Grihya Sutras (Ashvalayana & Paraskara)', author: 'Vedic Kalpa Literature', domain: 'Namkaran Sanskar ceremonial conventions' },
  { title: 'Amarakosha', author: 'Amarasimha', domain: 'Sanskrit noun meanings & semantic roots' },
  { title: 'A Sanskrit-English Dictionary', author: 'Monier Monier-Williams', domain: 'Sanskrit transliteration & root reference' },
  { title: 'Astronomical Algorithms', author: 'Jean Meeus', domain: 'Solar/lunar longitude series foundation' },
];

// ── Actual Codebase Parameters ──────────────────────────────────────────────────
const TECH_GRID = [
  { label: 'Lunar & Solar Model', value: 'Analytical TypeScript series with linear Chitrapaksha / Lahiri ayanamsha', icon: '🌙' },
  { label: 'Nakshatra Matrix', value: '27 Nakshatras x 4 Padas = 108 traditional Namaakshara syllables', icon: '⭐' },
  { label: 'Numerology Table', value: 'Chaldean mapping (digits 1–8 per Latin letter, digit-sum root)', icon: '🔢' },
  { label: 'Data Privacy', value: 'Birth inputs evaluated in-memory (no birth-chart database stored)', icon: '🔒' },
  { label: 'Curated Lexicon', value: `${NAME_STATS.totalRecords} records (${NAME_STATS.wave1IndexableCount} Wave-1 cited profiles indexed)`, icon: '📚' },
  { label: 'House System', value: 'Whole-sign houses computed relative to Ascendant sign', icon: '🏠' },
];

// ── Three Core Pillars ──────────────────────────────────────────────────────────
const THREE_PILLARS = [
  {
    icon: '🔭',
    title: 'Transparent Sidereal Approximation',
    body: 'Our Rashi, Nakshatra Pada, and Kundli tools compute approximate sidereal Moon and Sun longitudes using documented formulas published openly on our Methodology page.',
  },
  {
    icon: '🔢',
    title: 'Chaldean & Phonetic Lookup',
    body: 'Each curated entry carries computed Chaldean letter sums alongside traditional Rashi and Nakshatra syllable tags.',
  },
  {
    icon: '📚',
    title: 'Citation-Gated Search Indexing',
    body: `Only names with non-placeholder scriptural citations and Sanskrit roots (${NAME_STATS.wave1IndexableCount} currently in Wave 1) are indexed while unverified entries remain noindex.`,
  },
];

// ── Localised Content Map ─────────────────────────────────────────────────────
interface AboutContent { h1a: string; h1b: string; intro: string; missionH2: string; mission: string; differenceH2: string; expertH2: string; expertIntro: string; techH2: string; sourcesH2: string; contactH2: string; contactLabel: string; officeLabel: string; }
const CONTENT: Record<string, AboutContent> = {
  en: {
    h1a: 'About ',
    h1b: '',
    intro: `Naamakaran.com is an independent cultural and educational resource for Hindu baby naming (Namkaran Sanskar), cataloging ${NAME_STATS.totalRecords} curated names alongside sidereal calculation tools.`,
    missionH2: 'Our Mission',
    mission: 'To document Vedic naming conventions, starting-letter (Namaakshara) matrices, and Sanskrit name etymologies clearly and honestly — keeping private birth data out of permanent storage.',
    differenceH2: 'How Naamakaran Operates',
    expertH2: 'Maintainers & Review Transparency',
    expertIntro: 'Below are the active project roles maintaining Naamakaran. Independent Sanskrit scholar and Jyotish Acharya advisor profiles are pending confirmation before publication.',
    techH2: 'Actual Implementation & Tools',
    sourcesH2: 'Reference Literature Consulted',
    contactH2: 'Contact & Office',
    contactLabel: 'Email',
    officeLabel: 'Office',
  },
  hi: { h1a: '', h1b: ' के बारे में', intro: 'Naamakaran.com नामकरण संस्कार और पारंपरिक नामाक्षर संदर्भों के लिए एक शैक्षिक मंच है।', missionH2: 'हमारा उद्देश्य', mission: 'वैदिक नामकरण परंपराओं और संस्कृत नामों के अर्थों को स्पष्ट और पारदर्शी रूप से प्रस्तुत करना।', differenceH2: 'हमारी कार्यप्रणाली', expertH2: 'संपादकीय टीम और पारदर्शिता', expertIntro: 'नीचे Naamakaran का संचालन करने वाली सक्रिय भूमिकाएँ दी गई हैं।', techH2: 'तकनीकी विवरण', sourcesH2: 'संदर्भ ग्रंथ', contactH2: 'संपर्क एवं कार्यालय', contactLabel: 'ईमेल', officeLabel: 'कार्यालय' },
  ta: { h1a: '', h1b: ' பற்றி', intro: 'நாமகரன்.காம் இந்து குடும்பங்களுக்கு நாமகரண சம்ஸ்கார மரபை அறிய உதவும் தளமாகும்.', missionH2: 'எங்கள் நோக்கம்', mission: 'வேத பெயரிடும் மரபுகளையும் சமஸ்கிருத பெயர் பொருள்களையும் தெளிவாக வழங்குதல்.', differenceH2: 'செயல்முறை', expertH2: 'பங்களிப்பாளர்கள்', expertIntro: 'நாமகரன் தளத்தை பராமரிக்கும் குழு.', techH2: 'தொழில்நுட்பம்', sourcesH2: 'முதன்மை நூல்கள்', contactH2: 'தொடர்பு கொள்ள', contactLabel: 'மின்னஞ்சல்', officeLabel: 'அலுவலகம்' },
  te: { h1a: '', h1b: ' గురించి', intro: 'నామకరణ్.కామ్ హిందూ నామకరణ సంప్రదాయం మరియు పేరు అర్థాలను తెలుసుకోవడానికి రూపొందించిన వేదిక.', missionH2: 'మా లక్ష్యం', mission: 'వేద నామకరణ సంప్రదాయాలను మరియు సంస్కృత పేరు అర్థాలను స్పష్టంగా అందించడం.', differenceH2: 'మా విధానం', expertH2: 'నిర్వాహకులు', expertIntro: 'నామకరణ్.కామ్ నిర్వాహక బృంద వివరాలు.', techH2: 'సాంకేతికత', sourcesH2: 'ఆధార గ్రంథాలు', contactH2: 'సంప్రదించండి', contactLabel: 'ఈమెయిల్', officeLabel: 'కార్యాలయం' },
};
function getContent(lang: string): AboutContent { return CONTENT[lang] || CONTENT.en; }

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const c = getContent(lang);

  const schemas = [
    buildOrganizationSchema(),
    buildBreadcrumbSchema([
      { name: 'Home', url: `${CANONICAL_HOST}/en` },
      { name: 'About', url: `${CANONICAL_HOST}/en/about` },
    ]),
    {
      '@context': 'https://schema.org' as const,
      '@type': 'AboutPage' as const,
      name: 'About Naamakaran — Vedic Baby Naming Platform',
      description: `Documentation of Naamakaran's ${NAME_STATS.totalRecords}-name dataset, indexing rules, and sidereal calculator formulas.`,
      url: `${CANONICAL_HOST}/en/about`,
      inLanguage: 'en',
      author: { '@type': 'Organization' as const, name: 'Naamakaran' },
      dateModified: REAL_CONTENT_DATES.hubs.about,
    },
  ];

  return (
    <>
      <JsonLdSchema schema={schemas} />
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">

        {/* Hero */}
        <div className="card p-6 sm:p-10 mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#9e3c00] mb-2 leading-tight">
            {c.h1a}<span className="text-[#5a2200]">Naamakaran</span>{c.h1b}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 mb-4">
            <span>
              By{' '}
              <Link href={getAuthorHref(AUTHORS[DEFAULT_AUTHOR_SLUG])} className="font-bold text-[#9e3c00] hover:underline no-underline">
                {AUTHORS[DEFAULT_AUTHOR_SLUG].name}
              </Link>
            </span>
            <span>•</span>
            <span>Last updated: {formatReadableDate(REAL_CONTENT_DATES.hubs.about)}</span>
          </div>
          <p className="text-[#4a2600] text-base leading-relaxed p-5 bg-orange-50 rounded-xl border-l-4 border-[#9e3c00]">{c.intro}</p>
          <h2 className="text-xl font-extrabold text-[#9e3c00] mt-8 mb-3">{c.missionH2}</h2>
          <p className="text-[#4a2600] text-base leading-relaxed mb-6">{c.mission}</p>
          <h2 className="text-xl font-extrabold text-[#9e3c00] mt-8 mb-4">{c.differenceH2}</h2>
          <div className="grid sm:grid-cols-3 gap-4 mb-2">
            {THREE_PILLARS.map((p) => (
              <div key={p.title} className="p-4 bg-gradient-to-b from-orange-50 to-amber-50 rounded-xl border border-orange-100">
                <div className="text-2xl mb-2">{p.icon}</div>
                <h3 className="font-extrabold text-[#5a1a00] text-sm mb-2">{p.title}</h3>
                <p className="text-[#4a2600] text-xs leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Maintainers & Transparent Review Note */}
        <div className="card p-6 sm:p-10 mb-8">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-2">{c.expertH2}</h2>
          <p className="text-[#4a2600] text-sm leading-relaxed mb-6 border-l-4 border-[#9e3c00] pl-4">{c.expertIntro}</p>
          <div className="grid sm:grid-cols-2 gap-5 mb-4">
            {MAINTAINER_ROLES.map((member) => (
              <div key={member.name} className={`p-5 rounded-2xl bg-gradient-to-br ${member.color} border ${member.border}`}>
                <div className="flex items-start gap-3 mb-2">
                  <span className="text-3xl">{member.emoji}</span>
                  <div>
                    <p className="font-extrabold text-[#5a1a00] text-sm leading-tight">{member.name}</p>
                    <p className="text-[#9e3c00] text-xs font-bold mt-0.5">{member.role}</p>
                  </div>
                </div>
                <p className="text-[#4a2600] text-xs leading-relaxed">{member.details}</p>
              </div>
            ))}
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-[#5a2200]">
            {/* TODO: Replace with verified external Sanskrit & Jyotish reviewer bios and credentials */}
            <strong>Pending Editorial Milestone:</strong> Individual external Sanskrit lexicographer and Jyotish reviewer bios will be published here once independent academic sign-off is completed.
          </div>
        </div>

        {/* Technology */}
        <div className="card p-6 sm:p-10 mb-8">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-4">{c.techH2}</h2>
          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            {TECH_GRID.map((item) => (
              <div key={item.label} className="flex gap-3 p-3 bg-orange-50 rounded-xl border border-orange-100">
                <span className="text-xl mt-0.5">{item.icon}</span>
                <div>
                  <p className="font-bold text-[#5a1a00] text-xs">{item.label}</p>
                  <p className="text-[#4a2600] text-xs leading-relaxed">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#4a2600]">
            Full formula documentation is available on our{' '}
            <Link href="/en/methodology" className="font-bold text-[#9e3c00] underline">
              Methodology &amp; Math Reference
            </Link>
            .
          </p>
        </div>

        {/* Scholarly Sources */}
        <div className="card p-6 sm:p-10 mb-8">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-4">{c.sourcesH2}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-[#4a2600] border-collapse">
              <thead>
                <tr className="bg-orange-100">
                  <th className="text-left p-3 rounded-tl-xl font-bold text-[#5a1a00]">Scripture / Text</th>
                  <th className="text-left p-3 font-bold text-[#5a1a00]">Author / Tradition</th>
                  <th className="text-left p-3 rounded-tr-xl font-bold text-[#5a1a00]">Domain Used</th>
                </tr>
              </thead>
              <tbody>
                {SOURCES.map((src, i) => (
                  <tr key={src.title} className={i % 2 === 0 ? 'bg-white' : 'bg-orange-50'}>
                    <td className="p-3 font-semibold italic">{src.title}</td>
                    <td className="p-3">{src.author}</td>
                    <td className="p-3 text-[#5a2200]">{src.domain}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Contact */}
        <div className="card p-6 sm:p-10 mb-8">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-4">{c.contactH2}</h2>
          <div className="p-5 bg-orange-50 rounded-xl border border-orange-100 space-y-2 mb-4">
            <p className="text-[#4a2600] text-sm">
              <strong>{c.contactLabel}:</strong>{' '}
              <a href="mailto:contact@naamakaran.com" className="text-[#9e3c00] font-bold hover:underline">contact@naamakaran.com</a>
            </p>
            <p className="text-[#4a2600] text-sm">
              <strong>{c.officeLabel}:</strong> Palm Road, Shipra Suncity, Indirapuram, Ghaziabad, Uttar Pradesh 201014, India
            </p>
            <a href="https://share.google/k0FKbGEEcQ2evO3dx" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#9e3c00] hover:underline">
              📍 View on Google Maps ↗
            </a>
          </div>
          <div className="mt-6 pt-5 border-t border-orange-100">
            <h3 className="text-lg font-extrabold text-[#9e3c00] mb-2">How Names &amp; Scripture References Are Sourced</h3>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-3">
              Every name entry in our repository carries etymology, citation metadata, Chaldean value, and Rashi/Nakshatra mapping. Entries with generic or placeholder citation strings remain set to <code className="bg-orange-100 px-1 rounded">noindex,follow</code> and omitted from search sitemaps until verified.
            </p>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-4">
              Found a mistake in a name meaning, spelling, or citation? Please email{' '}
              <a href="mailto:contact@naamakaran.com" className="text-[#9e3c00] font-bold hover:underline">
                contact@naamakaran.com
              </a>{' '}
              with the name URL and suggested correction.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-orange-100">
            <Link href="/en/methodology" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">🧮 Methodology</Link>
            <Link href="/en/editorial-policy" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">📋 Editorial Policy</Link>
            <Link href="/en/contact" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">📧 Contact &amp; Error Reports</Link>
            <Link href="/en/privacy" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">🔒 Privacy Policy</Link>
            <Link href="/en/terms" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">📄 Terms &amp; Conditions</Link>
          </div>
        </div>

      </main>
    </>
  );
}
