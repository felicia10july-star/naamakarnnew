import Navbar from '@/components/Navbar';
import Link from 'next/link';
import type { Metadata } from 'next';
import { CANONICAL_HOST, buildSeoRobotsAndAlternates, resolveIndexableNavHref } from '@/lib/seo/indexing';
import { AUTHORS, DEFAULT_AUTHOR_SLUG, REAL_CONTENT_DATES, formatReadableDate, getAuthorHref } from '@/lib/authors';
import JsonLdSchema, { buildBreadcrumbSchema } from '@/components/seo/JsonLdSchema';

const locales = ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'bn', 'gu', 'pa', 'mr'];

const RASHIS = [
  { key: 'mesha',      emoji: '♈', name: 'Mesha',      hi: 'मेष',        bn: 'মেষ',       ta: 'மேஷம்',        te: 'మేషం',        mr: 'मेष',       gu: 'મેષ',        kn: 'ಮೇಷ',        ml: 'മേടം',       pa: 'ਮੇਖ',       western: 'Aries',       syllables: 'A, L, E, I',   lord: 'Mars',    element: 'Fire',  count: 10 },
  { key: 'vrishabha',  emoji: '♉', name: 'Vrishabha',  hi: 'वृषभ',       bn: 'বৃষ',       ta: 'ரிஷபம்',      te: 'వృషభం',      mr: 'वृषभ',      gu: 'વૃષભ',       kn: 'ವೃಷಭ',       ml: 'ഇടവം',       pa: 'ਬ੍ਰਿਖ',     western: 'Taurus',      syllables: 'B, V, U, W',   lord: 'Venus',   element: 'Earth', count: 7  },
  { key: 'mithuna',    emoji: '♊', name: 'Mithuna',    hi: 'मिथुन',      bn: 'মিথুন',     ta: 'மிதுனம்',      te: 'మిథునం',      mr: 'मिथुन',     gu: 'મિથુન',      kn: 'ಮಿಥುನ',      ml: 'മിഥുനം',     pa: 'ਮਿਥੁਨ',     western: 'Gemini',      syllables: 'K, Ch, Gh',    lord: 'Mercury', element: 'Air',   count: 6  },
  { key: 'karka',      emoji: '♋', name: 'Karka',      hi: 'कर्क',       bn: 'কর্কট',     ta: 'கடகம்',        te: 'కర్కాటకం',    mr: 'कर्क',      gu: 'કર્ક',       kn: 'ಕರ್ಕಾಟಕ',    ml: 'കർക്കിടകം',   pa: 'ਕਰਕ',       western: 'Cancer',      syllables: 'D, H',         lord: 'Moon',    element: 'Water', count: 6  },
  { key: 'simha',      emoji: '♌', name: 'Simha',      hi: 'सिंह',       bn: 'সিংহ',      ta: 'சிம்மம்',      te: 'సింహం',       mr: 'सिंह',      gu: 'સિંહ',       kn: 'ಸಿಂಹ',       ml: 'ചിങ്ങം',      pa: 'ਸਿੰਘ',      western: 'Leo',         syllables: 'M, T',         lord: 'Sun',     element: 'Fire',  count: 6  },
  { key: 'kanya',      emoji: '♍', name: 'Kanya',      hi: 'कन्या',      bn: 'কন্যা',     ta: 'கன்னி',        te: 'కన్య',        mr: 'कन्या',     gu: 'કન્યા',      kn: 'ಕನ್ಯಾ',       ml: 'കന്നി',       pa: 'ਕੰਨਿਆ',     western: 'Virgo',       syllables: 'P, Th',        lord: 'Mercury', element: 'Earth', count: 4  },
  { key: 'tula',       emoji: '♎', name: 'Tula',       hi: 'तुला',       bn: 'তুলা',      ta: 'துலாம்',       te: 'తుల',        mr: 'तूळ',       gu: 'તુલા',       kn: 'ತುಲಾ',       ml: 'തുലാം',      pa: 'ਤੁਲਾ',      western: 'Libra',       syllables: 'R, T',         lord: 'Venus',   element: 'Air',   count: 5  },
  { key: 'vrishchika', emoji: '♏', name: 'Vrishchika', hi: 'वृश्चिक',    bn: 'বৃশ্চিক',   ta: 'விருச்சிகம்',   te: 'వృశ్చికం',    mr: 'वृश्चिक',   gu: 'વૃશ્ચિક',    kn: 'ವೃಶ್ಚಿಕ',    ml: 'വൃശ്ചികം',   pa: 'ਬ੍ਰਿਸ਼ਚਕ',   western: 'Scorpio',     syllables: 'N, Y',         lord: 'Mars',    element: 'Water', count: 5  },
  { key: 'dhanu',      emoji: '♐', name: 'Dhanu',      hi: 'धनु',        bn: 'ধনু',       ta: 'தனுசு',        te: 'ధనుస్సు',      mr: 'धनु',       gu: 'ધન',        kn: 'ಧನು',        ml: 'ധനു',        pa: 'ਧਨੁ',       western: 'Sagittarius', syllables: 'Bh, Dh, Ph',   lord: 'Jupiter', element: 'Fire',  count: 4  },
  { key: 'makara',     emoji: '♑', name: 'Makara',     hi: 'मकर',        bn: 'মকর',       ta: 'மகரம்',        te: 'మకరం',        mr: 'मकर',       gu: 'મકર',        kn: 'ಮಕರ',        ml: 'മകരം',       pa: 'ਮਕਰ',       western: 'Capricorn',   syllables: 'Kh, J',        lord: 'Saturn',  element: 'Earth', count: 4  },
  { key: 'kumbha',     emoji: '♒', name: 'Kumbha',     hi: 'कुंभ',       bn: 'কুম্ভ',     ta: 'கும்பம்',       te: 'కుంభం',       mr: 'कुंभ',      gu: 'કુંભ',       kn: 'ಕುಂಭ',       ml: 'കുംഭം',       pa: 'ਕੁੰਭ',      western: 'Aquarius',    syllables: 'G, S, Sh',     lord: 'Saturn',  element: 'Air',   count: 6  },
  { key: 'meena',      emoji: '♓', name: 'Meena',      hi: 'मीन',        bn: 'মীন',       ta: 'மீனம்',        te: 'మీనం',        mr: 'मीन',       gu: 'મીન',        kn: 'ಮೀನ',        ml: 'മീനം',       pa: 'ਮੀਨ',       western: 'Pisces',      syllables: 'D, Ch, Z, Th', lord: 'Jupiter', element: 'Water', count: 5  },
];

const ELEMENT_COLORS: Record<string, string> = {
  Fire: 'bg-red-50 text-red-700 border-red-100',
  Earth: 'bg-green-50 text-green-700 border-green-100',
  Air: 'bg-blue-50 text-blue-700 border-blue-100',
  Water: 'bg-cyan-50 text-cyan-700 border-cyan-100',
};

const LOCALIZED_PAGE_SEO: Record<string, { title: string; desc: string; h1: string; sub: string; guideTitle: string; guideP: string }> = {
  en: {
    title: 'Rashi Baby Names (Mesha–Meena) & Syllables | Naamakaran',
    desc: 'Find Hindu baby names by Rashi across all 12 Vedic Moon signs, with traditional Namaakshara syllables, planetary rulers, and Nakshatra guides.',
    h1: 'Rashi Name — Rashi by Name & Name with Rashifal Guide',
    sub: 'In Vedic Jyotish tradition, a Rashi name begins with a starting syllable linked to the Moon Sign (Rashi) and Janma Nakshatra. Browse all 12 Moon signs and syllable tables below.',
    guideTitle: 'How to Find Rashi by Name (Rashi and Name Guide)',
    guideP: 'Traditionally, Sanskrit phonetic syllables map to the 12 Vedic Rashis — known as finding Rashi by Name (Rashi aur Naam). For example, names starting with A, L, or E traditionally map to Mesha (Aries). To estimate the Moon sign from birth details, try our sidereal calculator.',
  },
  hi: {
    title: 'राशि नाम (मेष–मीन) व शुभ नामाक्षर | Naamakaran',
    desc: 'सभी 12 राशियों के अनुसार हिंदू बच्चों के नाम, नाम से राशि के अक्षर एवं मेष से मीन तक के सभी वैदिक राशि नाम खोजें।',
    h1: 'राशि नाम — नाम से राशि एवं नाम के साथ राशिफल मार्गदर्शिका',
    sub: 'वैदिक परंपरा में बच्चे का नाम उनकी चंद्र राशि और नक्षत्र पद के अक्षर से चुना जाता है। यहाँ अपनी राशि चुनकर सभी वैदिक नाम देखें।',
    guideTitle: 'नाम से राशि कैसे पता करें (Rashi by Name Guide)',
    guideP: 'नाम के पहले अक्षर (नामाक्षर) के आधार पर पारंपरिक रूप से व्यक्ति की राशि पहचानी जाती है। उदाहरण के लिए अ, ल, ई से शुरू होने वाले नाम मेष राशि और ब, व, उ वृषभ राशि में आते हैं।',
  },
  bn: {
    title: 'রাশি নাম | নাম অনুসারে রাশি, নাম দিয়ে রাশিফল ও ১২টি রাশির শুভ নাম',
    desc: 'সমস্ত ১২টি রাশির জন্য শুভ শিশুর নাম। নাম থেকে রাশি জানার নিয়ম ও নামের সাথে রাশিফল মিলিয়ে সুন্দর নাম নির্বাচন করুন।',
    h1: 'রাশি নাম — নাম অনুসারে রাশি ও নাম দিয়ে রাশিফল গাইড',
    sub: 'বৈদিক জ্যোতিষ মতে চন্দ্র রাশি ও নক্ষত্রের শুভ অক্ষর অনুযায়ী সুন্দর নাম খুঁজুন।',
    guideTitle: 'নাম অনুসারে রাশি কীভাবে জানবেন?',
    guideP: 'নামের প্রথম অক্ষরের ধ্বনি নির্দেশ করে রাশি। বৈদিক জ্যোতিষ অনুসারে ১২টি রাশির নিজস্ব শুভ অক্ষর রয়েছে।',
  },
  ta: {
    title: 'ராசி பெயர்கள் | பெயர் மூலம் ராசி, பெயருடன் ராசிபலன் வழிகாட்டி',
    desc: '12 ராசிகளுக்கான இந்து குழந்தை பெயர்கள். பெயர் மூலம் ராசி அறிய மற்றும் பெயருடன் ராசிபலன் தகவல்களைப் பெறுங்கள்.',
    h1: 'ராசி பெயர்கள் — பெயர் மூலம் ராசி & பெயருடன் ராசிபலன்',
    sub: 'சந்திர ராசி மற்றும் நட்சத்திர பாதத்தின் மங்களகரமான எழுத்துக்களின் அடிப்படையில் பெயர்களைத் தேர்ந்தெடுக்கவும்.',
    guideTitle: 'பெயர் மூலம் ராசி அறிவது எப்படி?',
    guideP: 'பெயரின் முதல் எழுத்தை வைத்து ராசியை எளிதாக கண்டறியலாம்.',
  },
  te: {
    title: 'రాశి పేర్లు | పేరు ద్వారా రాశి, పేరుతో రాశిఫలాలు & పిల్లల పేర్లు',
    desc: '12 రాశుల ప్రకారం పిల్లల శుభ పేర్లు. పేరు ద్వారా రాశి తెలుసుకోవడం మరియు పేరుతో రాశిఫలాలు సమన్వయం చేసుకోండి.',
    h1: 'రాశి పేర్లు — పేరు ద్వారా రాశి & పేరుతో రాశిఫలాలు',
    sub: 'చంద్ర రాశి మరియు నక్షత్ర పాదం ప్రకారం పవిత్రమైన అక్షరాలతో కూడిన పేర్లను కనుగొనండి.',
    guideTitle: 'పేరు ద్వారా రాశి తెలుసుకోవడం ఎలా?',
    guideP: 'పేరులోని మొదటి అక్షరం ఆధారంగా సంబంధిత రాశిని సులభంగా గుర్తించవచ్చు.',
  },
  mr: {
    title: 'राशीनुसार नावे | नावावरून राशी, नावासह राशीभविष्य व १२ राशींची नावे',
    desc: 'सर्व १२ राशींसाठी मुलांची आणि मुलींची नावे. नावावरून राशी शोधा आणि नावासह राशीभविष्य जाणून घ्या.',
    h1: 'राशीनुसार नावे — नावावरून राशी व नावासह राशीभविष्य',
    sub: 'बाळाच्या चंद्र राशीनुसार शुभ नामाक्षर निवडून अर्थपूर्ण वैदिक नाव शोधा.',
    guideTitle: 'नावावरून राशी कशी ओळखावी?',
    guideP: 'नावाच्या पहिल्या अक्षरावरून राशी निश्चित केली जाते. प्रत्येक राशीचे विशिष्ट आद्याक्षरे असतात.',
  },
  gu: {
    title: 'રાશિ મુજબ નામ | નામ પરથી રાશિ, નામ સાથે રાશિફળ અને બાળકના નામ',
    desc: 'બધી ૧૨ રાશિઓ માટે હિન્દુ બાળકના નામ. નામ પરથી રાશિ જાણો અને નામ સાથે રાશિફળ જુઓ.',
    h1: 'રાશિ મુજબ નામ — નામ પરથી રાશિ અને રાશિફળ',
    sub: 'ચંદ્ર રાશિ અને નક્ષત્રના શુભ અક્ષરો પરથી તમારા બાળક માટે સુંદર નામ શોધો.',
    guideTitle: 'નામ પરથી રાશિ કેવી રીતે જાણી શકાય?',
    guideP: 'નામના પ્રથમ અક્ષર પરથી રાશિ નક્કી થાય છે. જેમ કે અ, લ, ઈ અક્ષરો મેષ રાશિના છે.',
  },
  kn: {
    title: 'ರಾಶಿ ಹೆಸರುಗಳು | ಹೆಸರಿನಿಂದ ರಾಶಿ, ಹೆಸರಿನೊಂದಿಗೆ ರಾಶಿಫಲ ಮಾಹಿತಿ',
    desc: '12 ರಾಶಿಗಳ ಪ್ರಕಾರ ಹಿಂದೂ ಮಕ್ಕಳ ಹೆಸರುಗಳು. ಹೆಸರಿನಿಂದ ರಾಶಿ ತಿಳಿಯಿರಿ ಮತ್ತು ಹೆಸರಿನೊಂದಿಗೆ ರಾಶಿಫಲ ಹೊಂದಾಣಿಕೆ ನೋಡಿ.',
    h1: 'ರಾಶಿ ಹೆಸರುಗಳು — ಹೆಸರಿನಿಂದ ರಾಶಿ & ಹೆಸರಿನೊಂದಿಗೆ ರಾಶಿಫಲ',
    sub: 'ಮಗುವಿನ ಚಂದ್ರ ರಾಶಿಗೆ ಅನುಗುಣವಾದ ಶುಭ ಅಕ್ಷರಗಳ ಹೆಸರುಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.',
    guideTitle: 'ಹೆಸರಿನಿಂದ ರಾಶಿ ತಿಳಿಯುವುದು ಹೇಗೆ?',
    guideP: 'ಹೆಸರಿನ ಮೊದಲ ಅಕ್ಷರದಿಂದ ರಾಶಿಯನ್ನು ಸುಲಭವಾಗಿ ಗುರುತಿಸಬಹುದು.',
  },
  ml: {
    title: 'രാശി പേരുകൾ | പേര് പ്രകാരം രാശി, പേര് വെച്ച് രാശിഫലം',
    desc: '12 രാശികളിലെ കുഞ്ഞുങ്ങളുടെ പേരുകൾ. പേര് പ്രകാരം രാശി കണ്ടെത്താനും പേര് വെച്ച് രാശിഫലം അറിയാനും സാധിക്കും.',
    h1: 'രാശി പേരുകൾ — പേര് പ്രകാരം രാശി & രാശിഫലം',
    sub: 'ചന്ദ്ര രാശിയുടെയും നക്ഷത്രത്തിന്റെയും ശുഭ അക്ഷരങ്ങൾ അടിസ്ഥാനമാക്കിയുള്ള പേരുകൾ.',
    guideTitle: 'പേര് പ്രകാരം രാശി എങ്ങനെ അറിയാം?',
    guideP: 'പേരിന്റെ ആദ്യ അಕ್ಷരം നോക്കി അനുയോജ്യമായ രാശി കണ്ടെത്താം.',
  },
  pa: {
    title: 'ਰਾਸ਼ੀ ਨਾਮ | ਨਾਮ ਤੋਂ ਰਾਸ਼ੀ, ਨਾਮ ਦੇ ਨਾਲ ਰਾਸ਼ੀਫਲ ਅਤੇ ਬੱਚਿਆਂ ਦੇ ਨਾਮ',
    desc: 'ਸਾਰੀਆਂ 12 ਰਾਸ਼ੀਆਂ ਅਨੁਸਾਰ ਹਿੰਦੂ ਬੱਚਿਆਂ ਦੇ ਨਾਮ। ਨਾਮ ਤੋਂ ਰਾਸ਼ੀ ਜਾਣੋ ਅਤੇ ਨਾਮ ਦੇ ਨਾਲ ਰਾਸ਼ੀਫਲ ਵੇਖੋ।',
    h1: 'ਰਾਸ਼ੀ ਨਾਮ — ਨਾਮ ਤੋਂ ਰਾਸ਼ੀ ਅਤੇ ਨਾਮ ਦੇ ਨਾਲ ਰਾਸ਼ੀਫਲ',
    sub: 'ਚੰਦਰ ਰਾਸ਼ੀ ਅਤੇ ਨਕਸ਼ਤਰ ਦੇ ਸ਼ੁਭ ਅੱਖਰਾਂ ਨਾਲ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੇ ਸੁੰਦਰ ਨਾਮ ਖੋਜੋ।',
    guideTitle: 'ਨਾਮ ਤੋਂ ਰਾਸ਼ੀ ਕਿਵੇਂ ਜਾਣੀਏ?',
    guideP: 'ਨਾਮ ਦੇ ਪਹਿਲੇ ਅੱਖਰ ਤੋਂ ਰਾਸ਼ੀ ਦੀ ਪਛਾਣ ਕੀਤੀ ਜਾ ਸਕਦੀ ਹੈ।',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const content = LOCALIZED_PAGE_SEO[lang] || LOCALIZED_PAGE_SEO.en;
  const seo = buildSeoRobotsAndAlternates('rashi-hub', lang, '/rashi');

  return {
    title: content.title,
    description: content.desc,
    robots: seo.robots,
    alternates: seo.alternates,
    openGraph: {
      title: content.title,
      description: content.desc,
      url: `https://naamakaran.com/${lang}/rashi`,
      siteName: 'Naamakaran',
      locale: lang === 'en' ? 'en_IN' : `${lang}_IN`,
    },
  };
}

function getLocalizedRashiName(r: any, lang: string) {
  if (r[lang]) return r[lang];
  return r.name;
}

export default async function RashiIndexPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const content = LOCALIZED_PAGE_SEO[lang] || LOCALIZED_PAGE_SEO.en;
  const author = AUTHORS[DEFAULT_AUTHOR_SLUG];
  const lastUpdated = REAL_CONTENT_DATES.hubs.rashiHub;
  const canonicalLang = lang === 'hi' ? 'hi' : 'en';
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `${CANONICAL_HOST}/${canonicalLang}` },
    { name: 'Rashi Names', url: `${CANONICAL_HOST}/${canonicalLang}/rashi` },
  ]);

  return (
    <>
      <JsonLdSchema schema={breadcrumbSchema} />
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-600 mb-6">
          <Link href={resolveIndexableNavHref('', lang)} className="hover:text-[#9e3c00] no-underline">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-[#9e3c00] font-bold">Rashi Names</span>
        </nav>

        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#9e3c00] mb-3">
            {content.h1}
          </h1>
          <p className="text-[#5a2200] text-base md:text-lg max-w-3xl mx-auto mb-4">
            {content.sub}
          </p>
          {lang === 'hi' ? (
            <p className="text-sm text-[#4a2600] max-w-3xl mx-auto bg-orange-50/70 border border-orange-200 rounded-xl px-5 py-3 mb-4 leading-relaxed">
              वैदिक राशि नाम परंपरा में 12 चंद्र राशियों (मेष से मीन) के प्रत्येक नक्षत्र पद के लिए निर्धारित आद्याक्षर (नामाक्षर) दिए गए हैं। नीचे सभी 12 राशियों के स्वामी ग्रह, तत्व और शुभ अक्षर देखें।
            </p>
          ) : (
            <p className="text-sm text-[#4a2600] max-w-3xl mx-auto bg-orange-50/70 border border-orange-200 rounded-xl px-5 py-3 mb-4 leading-relaxed">
              A Vedic Rashi name aligns a child&apos;s given name with one of the 12 Moon Signs (Mesha through Meena) and its traditional Namaakshara starting syllables. Browse all 12 Rashis below along with ruling planets, elements, and Nakshatra syllable mappings.
            </p>
          )}
          <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-gray-600">
            <span>
              By{' '}
              <Link href={getAuthorHref(author)} className="font-bold text-[#9e3c00] hover:underline no-underline">
                {author.name}
              </Link>
            </span>
            <span>•</span>
            <span>Last updated: {formatReadableDate(lastUpdated)}</span>
            <span>•</span>
            <Link href="/en/editorial-policy" className="text-[#9e3c00] font-semibold hover:underline no-underline">
              Editorial Policy
            </Link>
          </div>
        </div>

        {/* 12 Rashi Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {RASHIS.map((r) => (
            <Link key={r.key} href={`/en/rashi/${r.key}`} className="card p-5 no-underline group hover:border-[#9e3c00] transition-all" style={{ animation: 'none' }}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-4xl" role="img" aria-label={r.western}>{r.emoji}</span>
                <div>
                  <h2 className="text-xl font-extrabold text-[#9e3c00] group-hover:text-[#5a2200] transition-colors">
                    {getLocalizedRashiName(r, lang)} ({r.name})
                  </h2>
                  <p className="text-sm text-gray-600">{r.western} • {r.syllables}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-orange-50 rounded-lg p-2">
                  <p className="text-xs text-gray-600 uppercase tracking-wide font-bold">
                    {lang === 'hi' ? 'शुभ अक्षर' : lang === 'ta' ? 'எழுத்துக்கள்' : lang === 'te' ? 'అక్షరాలు' : 'Syllables'}
                  </p>
                  <p className="text-sm font-bold text-[#9e3c00]">{r.syllables}</p>
                </div>
                <div className="bg-orange-50 rounded-lg p-2">
                  <p className="text-xs text-gray-600 uppercase tracking-wide font-bold">
                    {lang === 'hi' ? 'राशि स्वामी' : lang === 'ta' ? 'அதிபதி' : lang === 'te' ? 'అధిపతి' : 'Ruler'}
                  </p>
                  <p className="text-sm font-bold text-[#9e3c00]">
                    {lang === 'hi' && r.lord === 'Mars' ? 'मंगल' :
                     lang === 'hi' && r.lord === 'Venus' ? 'शुक्र' :
                     lang === 'hi' && r.lord === 'Mercury' ? 'बुध' :
                     lang === 'hi' && r.lord === 'Moon' ? 'चंद्र' :
                     lang === 'hi' && r.lord === 'Sun' ? 'सूर्य' :
                     lang === 'hi' && r.lord === 'Jupiter' ? 'गुरु' :
                     lang === 'hi' && r.lord === 'Saturn' ? 'शनि' : r.lord}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${ELEMENT_COLORS[r.element]}`}>
                  {lang === 'hi' && r.element === 'Fire' ? 'अग्नि तत्व' :
                   lang === 'hi' && r.element === 'Earth' ? 'पृथ्वी तत्व' :
                   lang === 'hi' && r.element === 'Air' ? 'वायु तत्व' :
                   lang === 'hi' && r.element === 'Water' ? 'जल तत्व' : `${r.element} Sign`}
                </span>
                <span className="text-sm font-bold text-[#9e3c00] group-hover:underline">
                  {r.count} {lang === 'hi' ? 'राशि नाम' : 'Names'} →
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Informational Guide: Rashi by Name & Name with Rashifal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="card p-6 bg-gradient-to-br from-orange-50/70 to-amber-50/70 border border-orange-200 rounded-2xl" style={{ animation: 'none' }}>
            <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">
              {content.guideTitle}
            </h2>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-4">
              {content.guideP}
            </p>
            <p className="text-xs text-gray-600 leading-relaxed mb-4">
              {lang === 'hi'
                ? 'वैदिक ज्योतिष में जन्म समय के आधार पर चंद्र राशि और नक्षत्र पद की गणना की जाती है। अनुमानित गणना के लिए हमारे जन्म नक्षत्र टूल का उपयोग करें।'
                : 'In Vedic Jyotish tradition, Rashi naming pairs Janma Nakshatra syllables with lunar Moon position. Use our birth-details calculator for traditional sidereal syllable mapping.'}
            </p>
            <Link
              href={resolveIndexableNavHref('/name-starting-letter-by-dob-time', lang)}
              className="inline-block bg-gradient-to-br from-[#c84300] to-[#9e3500] text-white font-extrabold text-xs px-4 py-2 rounded-full transition-colors no-underline"
            >
              ✨ {lang === 'hi' ? 'जन्म तिथि से राशि व नामाक्षर जानें' : 'Find Rashi & Letters by DOB'}
            </Link>
          </div>

          <div className="card p-6 bg-gradient-to-br from-orange-50/70 to-amber-50/70 border border-orange-200 rounded-2xl" style={{ animation: 'none' }}>
            <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">
              {lang === 'hi' ? 'नाम के साथ राशिफल और कुंडली (Name with Rashifal)' : 'Name with Rashifal & Kundli'}
            </h2>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-4">
              {lang === 'hi'
                ? 'अपनी चंद्र राशि के अनुसार नक्षत्र पद, विंशोत्तरी दशा और पारंपरिक कुंडली विवरण तुरंत निःशुल्क देखें।'
                : 'Explore your child\'s Moon sign alongside traditional Nakshatra Padas, Vimshottari Dasha periods, and Vedic chart positions at no cost.'}
            </p>
            <Link
              href={resolveIndexableNavHref('/kundli', lang)}
              className="inline-block bg-gradient-to-br from-[#c84300] to-[#9e3500] text-white font-extrabold text-xs px-4 py-2 rounded-full transition-colors no-underline"
            >
              🕉️ {lang === 'hi' ? 'मुफ्त जन्म कुंडली और राशिफल देखें' : 'Generate Free Janam Kundli'}
            </Link>
          </div>
        </div>

        {/* FAQ / Keyword-rich Info Section */}
        {lang === 'en' && (
          <div className="mb-12 space-y-4">
            <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-6">Rashi Name — Frequently Asked Questions</h2>

            <details className="border border-orange-100 rounded-xl p-5 bg-orange-50/40 group cursor-pointer">
              <summary className="font-bold text-[#9e3c00] text-base list-none flex justify-between items-center">
                <h3 className="m-0 font-bold text-[#9e3c00] text-base">
                  What is a Rashi Name and how is it chosen?
                </h3>
                <span className="text-lg group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-3 text-sm text-[#4a2600] leading-relaxed">
                A <strong>rashi name</strong> is a traditional Hindu baby name chosen from the Moon Sign (Rashi) at the time of birth. In Vedic astrology texts, the Janam Nakshatra (birth star) determines the prescribed starting syllable — known as the <em>namaakshara</em>.
              </p>
            </details>

            <details className="border border-orange-100 rounded-xl p-5 bg-orange-50/40 group cursor-pointer">
              <summary className="font-bold text-[#9e3c00] text-base list-none flex justify-between items-center">
                <h3 className="m-0 font-bold text-[#9e3c00] text-base">
                  How do I find Rashi by Name?
                </h3>
                <span className="text-lg group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-3 text-sm text-[#4a2600] leading-relaxed">
                To check <strong>rashi by name</strong>, look at the first phonetic sound of the given name. Each Sanskrit/Hindi consonant or vowel maps to a Moon sign: for instance, <em>A, L, E, I</em> correspond to <strong>Mesha (Aries)</strong>, while <em>B, V, U, W</em> map to <strong>Vrishabha (Taurus)</strong>. Click any Rashi card above or use our{' '}
                <Link href="/en/name-starting-letter-by-dob-time" className="text-[#9e3c00] font-bold underline">Nakshatra calculator</Link> to compare with birth details.
              </p>
            </details>

            <details className="border border-orange-100 rounded-xl p-5 bg-orange-50/40 group cursor-pointer">
              <summary className="font-bold text-[#9e3c00] text-base list-none flex justify-between items-center">
                <h3 className="m-0 font-bold text-[#9e3c00] text-base">
                  What does &quot;Name with Rashifal&quot; mean?
                </h3>
                <span className="text-lg group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-3 text-sm text-[#4a2600] leading-relaxed">
                <strong>Name with Rashifal</strong> refers to looking up a baby name together with the cultural attributes, ruling planet, and element of its corresponding Moon sign (Rashifal). Parents traditionally review this alongside Nakshatra syllables during the Namkaran ceremony.
              </p>
            </details>

            <details className="border border-orange-100 rounded-xl p-5 bg-orange-50/40 group cursor-pointer">
              <summary className="font-bold text-[#9e3c00] text-base list-none flex justify-between items-center">
                <h3 className="m-0 font-bold text-[#9e3c00] text-base">
                  What is the difference between Rashi and Name vs Rashi by Name?
                </h3>
                <span className="text-lg group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-3 text-sm text-[#4a2600] leading-relaxed">
                <strong>Rashi and Name</strong> (राशि और नाम) refers broadly to the Vedic relationship between a zodiac Moon sign and given names. <strong>Rashi by Name</strong> is reading the zodiac sign from an existing name&apos;s starting syllable during traditional naming practice.
              </p>
            </details>
          </div>
        )}
        
        {/* Bottom CTA */}
        <div className="text-center p-8 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-3">
            {lang === 'hi' ? 'अपनी चंद्र राशि नहीं जानते?' : 'Don\'t Know Your Moon Sign / Rashi?'}
          </h2>
          <p className="text-[#5a2200] mb-5 max-w-xl mx-auto text-sm">
            {lang === 'hi'
              ? 'जन्म तिथि और समय दर्ज करें और पारंपरिक चंद्र राशि, नक्षत्र और नामाक्षर की गणना देखें।'
              : 'Enter birth details in our calculator to estimate your sidereal Moon Sign, Nakshatra Pada, and traditional starting syllables.'}
          </p>
          <Link href={resolveIndexableNavHref('/name-starting-letter-by-dob-time', lang)} className="inline-block bg-gradient-to-br from-[#c84300] to-[#9e3500] text-white font-extrabold px-8 py-3 rounded-full hover:shadow-lg transition-all no-underline">
            ✨ {lang === 'hi' ? 'राशि और नामाक्षर की गणना करें' : 'Calculate Rashi & Letters'}
          </Link>
        </div>
      </main>
    </>
  );
}
