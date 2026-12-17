import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import "../globals.css";
import { AppProvider } from "@/context/AppContext";
import ChatWidgetRouter from "@/components/chat/ChatWidgetRouter";
import { INDEXABLE_LOCALES_HOME } from "@/lib/seo/locales";

const locales = ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'bn', 'gu', 'pa', 'mr'];

/** Active-locale-only Indic Google Font families to avoid downloading all 10 scripts upfront. */
const LOCALE_GOOGLE_FONT: Record<string, string | null> = {
  en: null,
  hi: 'Noto+Sans+Devanagari:wght@400;700',
  mr: 'Noto+Sans+Devanagari:wght@400;700',
  bn: 'Noto+Sans+Bengali:wght@400;700',
  ta: 'Noto+Sans+Tamil:wght@400;700',
  te: 'Noto+Sans+Telugu:wght@400;700',
  gu: 'Noto+Sans+Gujarati:wght@400;700',
  kn: 'Noto+Sans+Kannada:wght@400;700',
  ml: 'Noto+Sans+Malayalam:wght@400;700',
  pa: 'Noto+Sans+Gurmukhi:wght@400;700',
};

const LOCALIZED_LAYOUT_SEO: Record<string, { title: string; desc: string }> = {
  en: {
    title: "Hindu Baby Names by Rashi & Nakshatra | Naamakaran",
    desc: "Explore Hindu baby names based on Rashi, Nakshatra, and Sanskrit roots, with free birth chart and naming guides.",
  },
  hi: {
    title: "राशि और नक्षत्र से हिंदू बच्चों के नाम | Naamakaran",
    desc: "वैदिक ज्योतिष परंपरा के अनुसार बच्चे का नाम चुनें। नाम से राशि, नक्षत्र चरण और हिंदू नामों का संग्रह।",
  },
  bn: {
    title: "রাশি ও নক্ষত্র অনুসারে শিশুর শুভ নাম | Naamakaran",
    desc: "বৈদিক জ্যোতিষ মতে শিশুর সুন্দর নাম খুঁজুন। নাম থেকে রাশি ও নক্ষত্র ভিত্তিক নাম।",
  },
  ta: {
    title: "ராசி & நட்சத்திரம் படி குழந்தை பெயர்கள் | Naamakaran",
    desc: "வேத ஜோதிடப்படி பெயர் மூலம் ராசி மற்றும் நட்சத்திர பெயர்களைக் கண்டறியுங்கள்.",
  },
  te: {
    title: "రాశి & నక్షత్రం ప్రకారం పిల్లల పేర్లు | Naamakaran",
    desc: "వేద జ్యోతిష్యం ప్రకారం పేరు ద్వారా రాశి మరియు నక్షత్ర పాద పేర్లను కనుగొనండి.",
  },
  mr: {
    title: "राशी व नक्षत्रानुसार बालकांची नावे | Naamakaran",
    desc: "वैदिक ज्योतिषानुसार बाळाचे नाव निवडा. नावावरून राशी व नक्षत्रानुसार नावे.",
  },
  gu: {
    title: "રાશિ અને નક્ષત્ર મુજબ બાળકના શુભ નામ | Naamakaran",
    desc: "વૈદિક જ્યોતિષ મુજબ બાળકના નામ શોધો. નામ પરથી રાશિ અને નક્ષત્ર મુજબ નામ.",
  },
  kn: {
    title: "ರಾಶಿ & ನಕ್ಷತ್ರದ ಪ್ರಕಾರ ಮಗುವಿನ ಹೆಸರು | Naamakaran",
    desc: "ವೈದಿಕ ಜ್ಯೋತಿಷ್ಯದ ಪ್ರಕಾರ ಹೆಸರಿನಿಂದ ರಾಶಿ ಮತ್ತು ನಕ್ಷತ್ರ ಹೆಸರುಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  },
  ml: {
    title: "രാശി & നക്ഷത്രം അനുസരിച്ച് കുഞ്ഞുപേരുകൾ | Naamakaran",
    desc: "വേദ ജ്യോതിഷപ്രകാരം പേര് പ്രകാരം രാശിയും നക്ഷത്ര പേരുകളും കണ്ടെത്തുക.",
  },
  pa: {
    title: "ਰਾਸ਼ੀ ਅਤੇ ਨਕਸ਼ਤਰ ਅਨੁਸਾਰ ਬੱਚੇ ਦੇ ਨਾਮ | Naamakaran",
    desc: "ਵੈਦਿਕ ਜੋਤਿਸ਼ ਅਨੁਸਾਰ ਬੱਚੇ ਦਾ ਨਾਮ ਚੁਣੋ। ਨਾਮ ਤੋਂ ਰਾਸ਼ੀ ਅਤੇ ਨਕਸ਼ਤਰ ਨਾਮ ਵੇਖੋ।",
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#9e3c00',
};

export const dynamicParams = true;

export async function generateStaticParams() {
  return INDEXABLE_LOCALES_HOME.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!locales.includes(lang)) {
    notFound();
  }

  const seo = LOCALIZED_LAYOUT_SEO[lang] || LOCALIZED_LAYOUT_SEO.en;

  return {
    metadataBase: new URL("https://naamakaran.com"),
    title: seo.title,
    description: seo.desc,
    // keywords intentionally omitted — meta keywords are a keyword-stuffing signal
    openGraph: {
      title: seo.title,
      description: seo.desc,
      type: "website",
      url: `https://naamakaran.com/${lang}`,
      siteName: "Naamakaran",
      locale: lang === 'en' ? 'en_IN' : `${lang}_IN`,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.desc,
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;
  if (!locales.includes(lang)) {
    notFound();
  }

  const fontFamilies = [
    'family=Outfit:wght@400;700;800',
    'family=Noto+Sans:wght@400;700',
  ];
  const indicFont = LOCALE_GOOGLE_FONT[lang];
  if (indicFont) fontFamilies.push(`family=${indicFont}`);
  const googleFontsHref = `https://fonts.googleapis.com/css2?${fontFamilies.join('&')}&display=swap`;

  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={googleFontsHref} rel="stylesheet" />
        {/* Razorpay */}
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
        {/* Google AdSense */}
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2961875335231273"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </head>
      <body className="font-outfit antialiased">
        <AppProvider>
          {children}
          <ChatWidgetRouter />
        </AppProvider>
      </body>
    </html>
  );
}
