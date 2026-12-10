import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import Script from "next/script";
import "../globals.css";
import { AppProvider } from "@/context/AppContext";
import AstroChatDrawer from "@/components/chat/AstroChatDrawer";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const locales = ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'bn', 'gu', 'pa', 'mr'];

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

import { notFound } from "next/navigation";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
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

  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&family=Noto+Sans+Devanagari&family=Noto+Sans+Bengali&family=Noto+Sans+Telugu&family=Noto+Sans+Tamil&family=Noto+Sans+Gujarati&family=Noto+Sans+Kannada&family=Noto+Sans+Malayalam&family=Noto+Sans+Gurmukhi&family=Noto+Sans+Oriya&family=Tiro+Devanagari+Hindi&family=Outfit:wght@400;700;800&display=swap"
          rel="stylesheet"
        />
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
      <body className={`${outfit.variable} font-outfit antialiased`}>
        <AppProvider>
          {children}
          <AstroChatDrawer />
        </AppProvider>
      </body>
    </html>
  );
}
