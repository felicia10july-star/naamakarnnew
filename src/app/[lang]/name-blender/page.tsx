import React from 'react';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import NameBlenderClient from '@/components/NameBlenderClient';
import AdUnit from '@/components/AdUnit';

const locales = ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'bn', 'gu', 'pa', 'mr'];

const META_TITLES: Record<string, string> = {
  en: 'Parent Name Combiner | Baby Name Blender — Blend Mom & Dad Names | Naamakaran',
  hi: 'माता-पिता के नाम से बच्चे का नाम बनाएं | Baby Name Blender | Naamakaran',
  ta: 'பெற்றோர் பெயர் இணைப்பான் | குழந்தை பெயர் ஜெனரேட்டர் | Naamakaran',
  te: 'తల్లిదండ్రుల పేర్లతో శిశువు పేరు జెనరేటర్ | Name Blender | Naamakaran',
  kn: 'ಪೋಷಕರ ಹೆಸರು ಸಂಯೋಜಕ | ಮಗುವಿನ ಹೆಸರು ಬ್ಲೆಂಡರ್ | Naamakaran',
  ml: 'മാതാപിതാക്കളുടെ പേര് ചേർത്തുള്ള കുഞ്ഞുപേരുകൾ | Name Blender | Naamakaran',
  bn: 'পিতা-মাতার নাম মিলিয়ে শিশুর নাম তৈরি করুন | Name Blender | Naamakaran',
  gu: 'માતા-પિતાના નામ પરથી બાળકના નામ બનાવો | Baby Name Blender | Naamakaran',
  pa: 'ਮਾਤਾ-ਪਿਤਾ ਦੇ ਨਾਮ ਤੋਂ ਬੱਚੇ ਦਾ ਨਾਮ ਬਣਾਓ | Baby Name Blender | Naamakaran',
  mr: 'आई-वडिलांच्या नावावरून बाळाचे नाव शोधा | Name Blender | Naamakaran',
};

const META_DESCS: Record<string, string> = {
  en: 'Combine mother and father names to generate unique, meaningful baby names. Features letter-by-letter contribution breakdown, 1,200+ authentic Sanskrit meanings, Chaldean numerology, and gender filters.',
  hi: 'माता और पिता के नामों को मिलाकर अपने बच्चे के लिए सुंदर, अर्थपूर्ण और आधुनिक नाम खोजें। 1200+ संस्कृत अर्थ, अक्षर विश्लेषण और अंकशास्त्र के साथ।',
  ta: 'தாய் மற்றும் தந்தை பெயர்களை இணைத்து உங்கள் குழந்தைக்கு அழகான, அர்த்தமுள்ள பெயர்களைக் கண்டறியுங்கள்.',
  te: 'తల్లి మరియు తండ్రి పేర్లను కలిపి మీ పాప లేదా బాబుకి ప్రత్యేకమైన, అర్థవంతమైన పేర్లను రూపొందించండి.',
  kn: 'ತಾಯಿ ಮತ್ತು ತಂದೆಯ ಹೆಸರುಗಳನ್ನು ಸಂಯೋಜಿಸಿ ನಿಮ್ಮ ಮಗುವಿಗೆ ಸುಂದರ ಮತ್ತು ಅರ್ಥಪೂರ್ಣ ಹೆಸರುಗಳನ್ನು ಹುಡುಕಿ.',
  ml: 'അച്ഛന്റെയും അമ്മയുടെയും പേരുകൾ സംയോജിപ്പിച്ച് കുഞ്ഞിന് അർത്ഥവത്തായ മനോഹരമായ പേരുകൾ കണ്ടെത്തൂ.',
  bn: 'বাবা ও মায়ের নাম মিলিয়ে শিশুর জন্য সুন্দর ও অর্থপূর্ণ নাম তৈরি করুন।',
  gu: 'માતા અને પિતાના નામોનું મિશ્રણ કરીને સુંદર અને અર્થપૂર્ણ બાળકના નામો શોધો.',
  pa: 'ਮਾਤਾ ਅਤੇ ਪਿਤਾ ਦੇ ਨਾਵਾਂ ਨੂੰ ਮਿਲਾ ਕੇ ਆਪਣੇ ਬੱਚੇ ਲਈ ਸੁੰਦਰ ਅਤੇ ਅਰਥਪੂਰਨ ਨਾਮ ਖੋਜੋ।',
  mr: 'आई आणि वडिलांच्या नावांचे संयोजन करून बाळासाठी सुंदर, अर्थपूर्ण आणि शुभ नाव शोधा.',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const currentLang = locales.includes(lang) ? lang : 'en';

  const languages: Record<string, string> = {
    'x-default': 'https://naamakaran.com/en/name-blender',
  };
  locales.forEach((l) => {
    languages[l] = `https://naamakaran.com/${l}/name-blender`;
  });

  const title = META_TITLES[currentLang] || META_TITLES.en;
  const description = META_DESCS[currentLang] || META_DESCS.en;

  return {
    title,
    description,
    robots: 'noindex,follow',
    openGraph: {
      title,
      description,
      type: 'website',
      url: `https://naamakaran.com/${lang}/name-blender`,
      siteName: 'Naamakaran',
      locale: lang === 'en' ? 'en_IN' : `${lang}_IN`,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    alternates: {
      canonical: `https://naamakaran.com/${lang}/name-blender`,
    },
  };
}

export default async function NameBlenderPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  // JSON-LD Schemas
  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Naamakaran Parent Name Combiner & Baby Name Blender',
    url: `https://naamakaran.com/${lang}/name-blender`,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript. Works 100% client-side with zero latency.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    featureList: [
      'Portmanteau Syllable Slicing',
      'Letter-by-Letter Contribution Visualizer',
      '1,200+ Curated Sanskrit and Global Name Meanings',
      'Chaldean Numerology Destiny Calculator',
      'WhatsApp One-Click Sharing',
      'Text-to-Speech Phonetic Pronunciation',
    ],
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `https://naamakaran.com/${lang}`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Name Blender',
        item: `https://naamakaran.com/${lang}/name-blender`,
      },
    ],
  };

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

      <main className="w-full bg-[#fffaf5] min-h-screen pb-16">
        <NameBlenderClient />
        <div className="max-w-6xl mx-auto px-4 mt-8">
          <AdUnit />
        </div>
      </main>
    </>
  );
}
