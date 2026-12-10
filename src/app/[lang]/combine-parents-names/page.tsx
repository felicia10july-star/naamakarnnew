import { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import CombineParentsNames from '@/tools/combine-parents-names/CombineParentsNames';
import { NAME_STATS, CANONICAL_HOST, buildSeoRobotsAndAlternates } from '@/lib/seo/indexing';

interface PageProps {
  params: Promise<{
    lang: string;
  }>;
}

const LOCALIZED_TITLES: Record<string, { title: string; desc: string }> = {
  en: {
    title: "Combine Parents' Names for Baby | Naamakaran",
    desc: "Blend mother and father names to create meaningful Hindu, Indian, and modern baby boy or girl names with letter breakdown and Chaldean numerology.",
  },
  hi: {
    title: "माता-पिता के नाम से बच्चे का नाम बनाएं | Naamakaran",
    desc: `माता-पिता के नाम को मिलाकर अपने बच्चे के लिए सुंदर और अर्थपूर्ण नाम बनाएं। अक्षर योगदान दर्शक, ${NAME_STATS.totalRecords} नाम और अंकशास्त्र।`,
  },
  bn: {
    title: "পিতা-মাতার নাম মিলিয়ে শিশুর নাম তৈরি করুন — Naamakaran",
    desc: `মা ও বাবার নাম মিলিয়ে আপনার সন্তানের জন্য সুন্দর নাম তৈরি করুন। ${NAME_STATS.totalRecords} নামের তালিকা ও অর্থ।`,
  },
  ta: {
    title: "பெற்றோர் பெயர்களை இணைத்து குழந்தைக்கு பெயர் உருவாக்கவும் — Naamakaran",
    desc: "தாய் மற்றும் தந்தையின் பெயரை இணைத்து குழந்தைக்கு அழகான பெயர் உருவாக்குங்கள். தமிழ் மற்றும் சமஸ்கிருத அர்த்தங்களுடன்.",
  },
  te: {
    title: "తల్లిదండ్రుల పేర్లతో పిల్లల పేర్లను సృష్టించండి — Naamakaran",
    desc: "తల్లిదండ్రుల పేర్లను కలిపి మీ పాప/బాబు కోసం ప్రత్యేకమైన పేరును సృష్టించండి. సంఖ్యాశాస్త్రం మరియు వేద అర్థాలతో.",
  },
  mr: {
    title: "आई-वडिलांच्या नावावरून बाळाचे नाव शोधा — Naamakaran",
    desc: `आई-वडिलांच्या नावांचे मिश्रण करून बाळासाठी सुंदर नाव शोधा। ${NAME_STATS.totalRecords} अर्थपूर्ण आणि पारंपरिक नावे।`,
  },
  gu: {
    title: "માતા-પિતાના નામ પરથી બાળકના નામ શોધો — Naamakaran",
    desc: "માતા-પિતાના નામોનું મિશ્રણ કરીને બાળકના સુંદર નામ શોધો. વૈદિક અર્થ અને ભાગ્યાંક સાથે.",
  },
  kn: {
    title: "ತಂದೆ-ತಾಯಿಯ ಹೆಸರನ್ನು ಸೇರಿಸಿ ಮಗುವಿನ ಹೆಸರನ್ನು ರಚಿಸಿ — Naamakaran",
    desc: "ತಂದೆ ಮತ್ತು ತಾಯಿಯ ಹೆಸರನ್ನು ಸಂಯೋಜಿಸಿ ಸುಂದರವಾದ ಮಗುವಿನ ಹೆಸರನ್ನು ರಚಿಸಿ.",
  },
  ml: {
    title: "മാതാപിതാക്കളുടെ പേരുകൾ ചേർത്ത് കുഞ്ഞിന് പേര് കണ്ടെത്തുക — Naamakaran",
    desc: "അമ്മയുടെയും അച്ഛന്റെയും പേരുകൾ സംയോജിപ്പിച്ച് കുഞ്ഞിനായി മനോഹരമായ പേര് കണ്ടെത്തുക.",
  },
  pa: {
    title: "ਮਾਤਾ-ਪਿਤਾ ਦੇ ਨਾਮ ਨੂੰ ਮਿਲਾ ਕੇ ਬੱਚੇ ਦਾ ਨਾਮ ਬਣਾਓ — Naamakaran",
    desc: "ਮਾਤਾ-ਪਿਤਾ ਦੇ ਨਾਮ ਨੂੰ ਮਿਲਾ ਕੇ ਆਪਣੇ ਬੱਚੇ ਲਈ ਸੁੰਦਰ ਅਤੇ ਅਰਥਪੂਰਨ ਨਾਮ ਬਣਾਓ।",
  },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  const content = LOCALIZED_TITLES[lang] || LOCALIZED_TITLES.en;
  const seo = buildSeoRobotsAndAlternates('combine-names', lang, '/combine-parents-names');

  return {
    title: content.title,
    description: content.desc,
    robots: seo.robots,
    alternates: seo.alternates,
    openGraph: {
      title: content.title,
      description: content.desc,
      url: `https://naamakaran.com/${lang}/combine-parents-names`,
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

export default async function CombineParentsNamesPage({ params }: PageProps) {
  const { lang } = await params;

  // Unified Google-compliant JSON-LD Structured Data Schema
  const combinedSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `https://naamakaran.com/${lang}/combine-parents-names#webapp`,
        name: "Naamakaran - Baby Name Generator Using Parents' Names",
        url: `https://naamakaran.com/${lang}/combine-parents-names`,
        inLanguage: lang,
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript. Works 100% client-side with zero latency.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'INR',
        },
        featureList: [
          'Portmanteau Syllable Combiner Engine',
          'Gender-Specific Filters for Baby Boy, Baby Girl, and Couple Names',
          'Vedic Sanskrit & Regional Indian Dictionary Verification',
          'Chaldean Numerology Calculation',
          'Real-Time Parent Contribution Percentage Meter',
          'Instant Devanagari and Regional Script Display',
          'One-Click WhatsApp Sharing',
          'Text-to-Speech Phonetic Pronunciation',
        ],
        publisher: {
          '@type': 'Organization',
          name: 'Naamakaran',
          url: 'https://naamakaran.com',
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${CANONICAL_HOST}/en/combine-parents-names#breadcrumbs`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${CANONICAL_HOST}/en`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: "Combine Parents' Names",
            item: `${CANONICAL_HOST}/en/combine-parents-names`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(combinedSchema) }}
      />

      <Navbar />

      <main className="w-full bg-[#fffaf5] min-h-screen pb-16">
        <CombineParentsNames initialLocale={lang} />
      </main>
    </>
  );
}
