import { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import BirthDetailsNameFinder from '@/tools/birth-chart-name-letters/BirthDetailsNameFinder';
import { buildSeoRobotsAndAlternates, resolveIndexableNavHref, CANONICAL_HOST, INDEXABLE_LOCALES_DOB_LETTERS } from '@/lib/seo/indexing';

export const dynamicParams = true;

export async function generateStaticParams() {
  return INDEXABLE_LOCALES_DOB_LETTERS.map((lang) => ({ lang }));
}

interface PageProps {
  params: Promise<{
    lang: string;
  }>;
}

const LOCALIZED_SEO: Record<string, { title: string; desc: string }> = {
  en: {
    title: "Baby Name Starting Letters by DOB & Time | Naamakaran",
    desc: "Compute sidereal Janma Nakshatra, Charan (Pada), and traditional Vedic Namaakshara name letters from birth date and time. Free, private in-browser calculator.",
  },
  hi: {
    title: "जन्म तिथि से शुभ नामाक्षर व जन्म नक्षत्र | Naamakaran",
    desc: "जन्म तिथि और समय के अनुसार बच्चे का चंद्र राशि, नक्षत्र चरण और पारंपरिक नामाक्षर निकालें।",
  },
  bn: {
    title: "জন্ম তারিখ দিয়ে নামাক্ষর ও জন্ম নক্ষত্র | Naamakaran",
    desc: "জন্ম তারিখ ও সময় দিয়ে শিশুর চন্দ্র রাশি, নক্ষত্র চরণ ও ঐতিহ্যবাহী নামাক্ষর দেখুন।",
  },
  ta: {
    title: "பிறந்த தேதி குழந்தை பெயர் தொடங்கும் எழுத்து | Naamakaran",
    desc: "பிறந்த தேதி மற்றும் நேரத்தின் அடிப்படையில் நட்சத்திரம், பாதம் மற்றும் நாமாக்ஷர எழுத்துக்களை அறியுங்கள்.",
  },
  te: {
    title: "పుట్టిన తేదీతో పిల్లల పేరు మొదటి అక్షరం | Naamakaran",
    desc: "పుట్టిన తేదీ మరియు సమయం ఆధారంగా జన్మ నక్షత్రం, పాదం మరియు నామాక్షరాలను చూడండి.",
  },
  mr: {
    title: "जन्मतारखेवरून बाळाचे नाव व नामाक्षर | Naamakaran",
    desc: "जन्मतारीख आणि वेळेनुसार बाळाचे जन्म नक्षत्र, चरण आणि पारंपरिक नामाक्षर पहा.",
  },
  gu: {
    title: "જન્મ તારીખથી બાળકના નામનો પહેલો અક્ષર | Naamakaran",
    desc: "જન્મ તારીખ અને સમય પરથી જન્મ નક્ષત્ર, ચરણ અને પરંપરાગત નામાક્ષર જુઓ.",
  },
  kn: {
    title: "ಹುಟ್ಟಿದ ದಿನಾಂಕದಿಂದ ಮಗುವಿನ ಹೆಸರಿನ ಅಕ್ಷರ | Naamakaran",
    desc: "ಹುಟ್ಟಿದ ದಿನಾಂಕ ಮತ್ತು ಸಮಯದಿಂದ ಜನ್ಮ ನಕ್ಷತ್ರ, ಪಾದ ಮತ್ತು ರಾಶಿ ಅಕ್ಷರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
  },
  ml: {
    title: "ജനന തീയതി പ്രകാരം കുഞ്ഞിന്റെ ആദ്യ അക്ഷരം | Naamakaran",
    desc: "ജനന തീയതിയും സമയവും അനുസരിച്ച് ജന്മ നക്ഷത്രവും നാമാക്ഷരവും പരിശോധിക്കുക.",
  },
  pa: {
    title: "ਜਨਮ ਮਿਤੀ ਤੋਂ ਬੱਚੇ ਦੇ ਨਾਮ ਦਾ ਪਹਿਲਾ ਅੱਖਰ | Naamakaran",
    desc: "ਜਨਮ ਮਿਤੀ ਅਤੇ ਸਮੇਂ ਅਨੁਸਾਰ ਜਨਮ ਨਕਸ਼ਤਰ, ਰਾਸ਼ੀ ਅਤੇ ਨਾਮ ਦੇ ਸ਼ੁਰੂਆਤੀ ਅੱਖਰ ਦੇਖੋ।",
  },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  const content = LOCALIZED_SEO[lang] || LOCALIZED_SEO.en;
  const seo = buildSeoRobotsAndAlternates('letters-by-dob', lang, '/name-starting-letter-by-dob-time');

  return {
    title: content.title,
    description: content.desc,
    robots: seo.robots,
    alternates: seo.alternates,
    openGraph: {
      title: content.title,
      description: content.desc,
      url: `https://naamakaran.com/${lang}/name-starting-letter-by-dob-time`,
      siteName: 'Naamakaran',
      locale: lang === 'en' ? 'en_IN' : `${lang}_IN`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: content.title,
      description: content.desc,
    },
  };
}

export default async function NameStartingLetterByDobPage({ params }: PageProps) {
  const { lang } = await params;
  const content = LOCALIZED_SEO[lang] || LOCALIZED_SEO.en;

  // Schema: WebApplication
  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `Naamakaran - ${content.title}`,
    url: `https://naamakaran.com/${lang}/name-starting-letter-by-dob-time`,
    inLanguage: lang,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript. Works locally in-browser with lunar sidereal approximation.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    featureList: [
      'Moon Longitude approximation with Sidereal Lahiri Ayanamsha (Chitra Paksha)',
      '108 Vedic Namaakshara Syllable Matrix (27 Nakshatras × 4 Padas)',
      '12 Moon Sign (Rashi) Letter Compatibility',
      'Global City Coordinates & Timezone Resolution Database',
      'Vimshottari Dasha Sequence Calculator',
      'One-Click Baby Name Explorer',
      'WhatsApp Birth Card Template Sharing',
      'Audio Phonetic Pronunciation',
    ],
  };

  const homeUrl = `${CANONICAL_HOST}${resolveIndexableNavHref('', lang)}`;

  // Schema: BreadcrumbList
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: homeUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Name Letters by DOB & Time',
        item: `https://naamakaran.com/${lang}/name-starting-letter-by-dob-time`,
      },
    ],
  };

  const allowedLangs = new Set(['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml', 'pa']);
  const safeLang = allowedLangs.has(lang) ? lang : 'en';
  const initialDict = (await import(`@/tools/birth-chart-name-letters/locales/${safeLang}.json`)).default;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Navbar />

      <main className="w-full bg-[#fffaf5] min-h-[100dvh] pb-16">
        <BirthDetailsNameFinder initialLocale={safeLang} initialDict={initialDict} />
      </main>
    </>
  );
}
