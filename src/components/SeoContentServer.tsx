/**
 * SeoContentServer — server-rendered informational sections, FAQs, and directory footer.
 * Zero unsupported accuracy/outcome claims; consistent computed name count;
 * accessible heading hierarchy (h2 -> h3) and WCAG AA contrast.
 */

import Link from 'next/link';
import { RASHI_DATA, NAKSHATRA_DATA, nakshatraToSlug } from '@/lib/astro';
import { NAME_STATS, resolveIndexableNavHref, INDEXABLE_LOCALES_HOME, LANGUAGE_LABELS } from '@/lib/seo/indexing';

interface SeoLangContent {
  h2: string;
  faq: string;
  p1: string;
  p2: string;
  rashiByNameTitle: string;
  rashiByNameDesc: string;
  nameWithRashifalTitle: string;
  nameWithRashifalDesc: string;
  rashiAndNameTitle: string;
  rashiAndNameDesc: string;
  rashiNameTitle: string;
  rashiNameDesc: string;
  faqs: { q: string; a: string }[];
}

const TOTAL_NAMES = NAME_STATS.totalRecords;
const TOTAL_NAMES_FMT = TOTAL_NAMES.toLocaleString('en-US');

const SEO_LANGS: Record<string, SeoLangContent> = {
  en: {
    h2: 'What is Namkaran Sanskar & Rashi by Name?',
    faq: 'Frequently Asked Questions (Rashi by Name, Name with Rashifal & More)',
    p1: 'Traditionally, the Namkaran Sanskar (नामकरण संस्कार) is one of the sixteen Hindu sacraments (Shodasha Samskaras). Observed by many families after birth (commonly on the eleventh day or as advised by local custom), it is the ceremony in which a child formally receives a traditional Rashi name.',
    p2: 'According to Vedic Jyotish tradition, spoken sound (Shabda) carries cultural and meditative significance. Selecting a name associated with a birth Rashi honors ancestral naming conventions and lunar symbolism.',
    rashiByNameTitle: 'Find Rashi by Name (नाम से राशि जाने)',
    rashiByNameDesc: 'Searching for your Rashi by Name? In traditional Vedic astrology, a calling name is associated with one of the 12 Moon signs through its starting phonetic syllable (Namaakshara). Our calculator estimates the sidereal Moon sign and lists corresponding traditional starting letters.',
    nameWithRashifalTitle: 'Baby Name with Rashifal & Horoscope Tradition',
    nameWithRashifalDesc: 'Many families compare a candidate baby name alongside traditional Rashifal attributes—such as planetary lord, element, and Chaldean numerology value—as a cultural reference during naming ceremonies.',
    rashiAndNameTitle: 'Tradition Connection: Rashi and Name',
    rashiAndNameDesc: 'Understanding the link between Rashi and given names helps preserve traditional naming conventions. Each 30-degree Rashi contains three to four starting syllables, while the 13°20′ Nakshatra division narrows down specific quarter (Pada) sounds.',
    rashiNameTitle: 'Explore All 12 Rashi Names',
    rashiNameDesc: `Browse curated boy and girl names across all 12 Vedic Rashis — Mesha through Meena — with Sanskrit etymology notes, pronunciation guides, and Chaldean numerology numbers across our ${TOTAL_NAMES_FMT}-name repository.`,
    faqs: [
      {
        q: 'How do I find my Rashi by Name (नाम से राशि कैसे पता करें)?',
        a: 'To look up Rashi by Name under traditional conventions, match the opening syllable of the calling name to the twelve Rashi syllable tables (e.g., A, L, E, I for Mesha; B, V, U for Vrishabha). You can also enter a birth date in our Birth Chart Letters tool to compute the Moon position.',
      },
      {
        q: 'Why do families consider a baby name with rashifal traditions?',
        a: 'According to Vedic Jyotish tradition, aligning a baby name with the lunar sign syllable connects the child’s given name to classical planetary, elemental, and cultural attributes recognized across Hindu naming customs.',
      },
      {
        q: 'What is the difference between Rashi and Nakshatra for baby naming?',
        a: 'Rashi spans 30° across each of the 12 zodiac signs and offers a group of 3–4 starting syllables. Nakshatra divides the zodiac into 27 lunar mansions of 13°20′ (108 Padas of 3°20′), each traditionally linked to a narrower syllable.',
      },
      {
        q: 'How many Hindu baby names does Naamakaran list?',
        a: `The Naamakaran repository contains ${TOTAL_NAMES_FMT} curated names across all 12 Rashis and 27 Nakshatras, complete with Sanskrit meanings, IAST transliterations, regional script renderings, and Chaldean numerology values.`,
      },
    ],
  },
  hi: {
    h2: 'नामकरण संस्कार और नाम से राशि का पारंपरिक महत्व',
    faq: 'अक्सर पूछे जाने वाले प्रश्न (नाम से राशि, नाम के साथ राशिफल एवं राशि नाम)',
    p1: 'पारंपरिक हिंदू संस्कृति में नामकरण संस्कार (Namkaran Sanskar) सोलह संस्कारों में से एक है। कई परिवारों में जन्म के ग्यारहवें दिन या पारिवारिक परंपरा के अनुसार बच्चे को वैदिक राशि नाम दिया जाता है।',
    p2: 'वैदिक ज्योतिष परंपरा के अनुसार, नाम का प्रथम अक्षर (नामाक्षर) चंद्र राशि और नक्षत्र से जुड़ी सांस्कृतिक पहचान का प्रतीक माना जाता है।',
    rashiByNameTitle: 'नाम से राशि जानें (Rashi by Name)',
    rashiByNameDesc: 'वैदिक ज्योतिष परंपरा में व्यक्ति के प्रचलित नाम का पहला अक्षर 12 में से किसी एक चंद्र राशि से संबंधित माना जाता है।',
    nameWithRashifalTitle: 'नाम के साथ राशिफल और ज्योतिषीय संदर्भ',
    nameWithRashifalDesc: 'कई परिवार नाम चुनते समय चंद्र राशि, स्वामी ग्रह, तत्व और चाल्डियन अंक का पारंपरिक मिलान देखना पसंद करते हैं।',
    rashiAndNameTitle: 'राशि और नाम का पारंपरिक संबंध',
    rashiAndNameDesc: 'प्रत्येक 30° की राशि में सामान्य नामाक्षर होते हैं, जबकि 27 नक्षत्रों के 108 चरण जन्म समय के अनुसार विशिष्ट प्रारंभिक ध्वनि दर्शाते हैं।',
    rashiNameTitle: 'सभी 12 राशियों के नाम',
    rashiNameDesc: `मेष से मीन तक सभी 12 राशियों के लिए हमारे संग्रह में कुल ${TOTAL_NAMES_FMT} नाम, अर्थ और नक्षत्र विवरण उपलब्ध हैं।`,
    faqs: [
      {
        q: 'नाम से राशि कैसे पता करें (How to find Rashi by Name)?',
        a: 'पारंपरिक विधि में नाम के पहले अक्षर को 12 राशियों के नामाक्षर से मिलाया जाता है (जैसे अ, ल, ई मेष राशि में आते हैं)। जन्म तिथि से गणना के लिए हमारा DOB अक्षर टूल देखें।',
      },
      {
        q: 'राशि और नक्षत्र में क्या अंतर है?',
        a: 'राशि 12 भागों (30° प्रत्येक) में विभाजित होती है, जबकि नक्षत्र 27 भागों और 108 चरणों में बंटे होते हैं।',
      },
      {
        q: 'Naamakaran संग्रह में कितने नाम हैं?',
        a: `हमारे डेटाबेस में सभी 12 राशियों और 27 नक्षत्रों को कवर करते हुए कुल ${TOTAL_NAMES_FMT} नाम सूचीबद्ध हैं।`,
      },
    ],
  },
};

const ALL_RASHIS = Object.values(RASHI_DATA);

interface Props {
  lang: string;
}

export default function SeoContentServer({ lang }: Props) {
  const content = SEO_LANGS[lang] ?? SEO_LANGS.en;
  const isHi = lang === 'hi';

  return (
    <section className="bg-gradient-to-b from-orange-50/60 to-white px-4 py-10 mt-6">
      <div className="max-w-6xl mx-auto">

        {/* Traditional Overview */}
        <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-4">{content.h2}</h2>
        <p className="text-[#4a2600] mb-3 leading-relaxed">{content.p1}</p>
        <p className="text-[#4a2600] mb-8 leading-relaxed">{content.p2}</p>

        {/* Reference Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white border border-orange-100 rounded-xl p-5">
            <h3 className="font-extrabold text-[#9e3c00] text-base mb-2">{content.rashiByNameTitle}</h3>
            <p className="text-sm text-[#5a2200] leading-relaxed">{content.rashiByNameDesc}</p>
          </div>
          <div className="bg-white border border-orange-100 rounded-xl p-5">
            <h3 className="font-extrabold text-[#9e3c00] text-base mb-2">{content.nameWithRashifalTitle}</h3>
            <p className="text-sm text-[#5a2200] leading-relaxed">{content.nameWithRashifalDesc}</p>
          </div>
          <div className="bg-white border border-orange-100 rounded-xl p-5">
            <h3 className="font-extrabold text-[#9e3c00] text-base mb-2">{content.rashiAndNameTitle}</h3>
            <p className="text-sm text-[#5a2200] leading-relaxed">{content.rashiAndNameDesc}</p>
          </div>
          <div className="bg-white border border-orange-100 rounded-xl p-5">
            <h3 className="font-extrabold text-[#9e3c00] text-base mb-2">{content.rashiNameTitle}</h3>
            <p className="text-sm text-[#5a2200] leading-relaxed">{content.rashiNameDesc}</p>
          </div>
        </div>

        {/* FAQ (Questions as h3 headings, visible direct answers) */}
        <h2 className="text-xl font-extrabold text-[#9e3c00] mb-4">{content.faq}</h2>
        <div className="space-y-3 mb-10">
          {content.faqs.map((item) => (
            <details key={item.q} className="group border border-orange-100 rounded-xl bg-white overflow-hidden" open>
              <summary className="font-bold text-[#3d0c02] text-base flex justify-between items-center px-5 py-4 cursor-pointer list-none">
                <h3 className="font-bold text-[#3d0c02] text-sm sm:text-base m-0">{item.q}</h3>
                <span className="text-[#9e3c00] text-lg ml-4 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-[#4a2600] text-sm leading-relaxed px-5 pb-4">{item.a}</p>
            </details>
          ))}
        </div>

        {/* Full Footer Nav — server-rendered, links ONLY indexable canonical routes */}
        <footer className="mt-10 pt-8 pb-24 sm:pb-10 border-t border-gray-200">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#9e3c00] mb-6">
            {isHi ? 'साइट निर्देशिका और स्रोत' : 'Site Directory & Naming Guides'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 mb-8">
            <div>
              <h3 className="font-extrabold text-[#9e3c00] text-sm uppercase tracking-wide mb-3">
                {isHi ? 'मुख्य पृष्ठ' : 'Explore'}
              </h3>
              <ul className="space-y-1 text-sm">
                <li><Link href={resolveIndexableNavHref('/', lang)} className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Home</Link></li>
                <li><Link href="/en/names" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Browse Names (A–Z)</Link></li>
                <li><Link href={resolveIndexableNavHref('/rashi', lang)} className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Browse 12 Rashis</Link></li>
                <li><Link href="/en/nakshatra" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Browse 27 Nakshatras</Link></li>
                <li><Link href="/en/tools" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Free Tools Hub</Link></li>
                <li><Link href={resolveIndexableNavHref('/name-starting-letter-by-dob-time', lang)} className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Letters by DOB</Link></li>
                <li><Link href="/en/kundli" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Janam Kundli Tool</Link></li>
                <li><Link href="/en/combine-parents-names" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Combine Parents Names</Link></li>
                <li><Link href="/en/milan" className="text-[#7b1e3a] font-bold hover:text-[#5e162b] py-1 inline-block no-underline">💞 Milan (Marriage &amp; Compatibility)</Link></li>
                <li><Link href="/en/blog" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Vedic Blog</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-extrabold text-[#9e3c00] text-sm uppercase tracking-wide mb-3">
                {isHi ? 'जानकारी' : 'Editorial & Legal'}
              </h3>
              <ul className="space-y-1 text-sm">
                <li><Link href="/en/about" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">About</Link></li>
                <li><Link href="/en/methodology" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Calculation Methodology</Link></li>
                <li><Link href="/en/editorial-policy" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Editorial Policy</Link></li>
                <li><Link href="/en/press" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Press &amp; Data Facts</Link></li>
                <li><Link href="/en/contact" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Contact &amp; Error Reports</Link></li>
                <li><Link href="/en/privacy" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Privacy Policy</Link></li>
                <li><Link href="/en/terms" className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">Terms &amp; Conditions</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-extrabold text-[#9e3c00] text-sm uppercase tracking-wide mb-3">All 12 Rashis</h3>
              <ul className="space-y-1 text-xs">
                {ALL_RASHIS.map((r) => (
                  <li key={r.key}>
                    <Link href={`/en/rashi/${r.key}`} className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">
                      {r.emoji} {r.sanskrit} ({r.western}) Names
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-extrabold text-[#9e3c00] text-sm uppercase tracking-wide mb-3">Featured Nakshatras</h3>
              <ul className="space-y-1 text-xs">
                {NAKSHATRA_DATA.slice(0, 8).map((nak) => (
                  <li key={nak.name}>
                    <Link href={`/en/nakshatra/${nakshatraToSlug(nak.name)}`} className="text-[#5a2200] hover:text-[#9e3c00] py-1 inline-block no-underline">
                      ⭐ {nak.name} ({nak.sanskrit})
                    </Link>
                  </li>
                ))}
                <li className="pt-1">
                  <Link href="/en/nakshatra" className="text-[#9e3c00] font-bold hover:underline py-1 inline-block no-underline">
                    All 27 Nakshatras →
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-extrabold text-[#9e3c00] text-sm uppercase tracking-wide mb-3">Office Location</h3>
              <p className="text-xs text-[#5a2200] leading-relaxed mb-2">
                Palm Road, Shipra Suncity, Indirapuram, Ghaziabad, UP 201014, India
              </p>
              <a
                href="https://share.google/k0FKbGEEcQ2evO3dx"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#9e3c00] hover:underline inline-flex items-center gap-1 py-1"
              >
                <span>📍 View on Google Maps</span>
                <span>↗</span>
              </a>
            </div>
          </div>

          <div className="text-center text-xs text-gray-600 pt-4 border-t border-gray-100 space-y-2">
            <div className="flex justify-center items-center gap-3">
              <span className="font-semibold text-[#5a2200]">Home Languages:</span>
              {INDEXABLE_LOCALES_HOME.map((loc) => (
                <Link
                  key={loc}
                  href={`/${loc}`}
                  className="text-[#9e3c00] font-bold hover:underline py-1 px-2 no-underline"
                >
                  {LANGUAGE_LABELS[loc]}
                </Link>
              ))}
            </div>
            <p className="mb-1">
              <Link href={resolveIndexableNavHref('/', lang)} className="font-extrabold text-[#9e3c00] no-underline py-1 inline-block">Naamakaran.com</Link>
              {' '}— Rashi by Name, Name with Rashifal &amp; Vedic Baby Names
            </p>
            <p>© 2026 Naamakaran. All rights reserved.</p>
          </div>
        </footer>

      </div>
    </section>
  );
}
