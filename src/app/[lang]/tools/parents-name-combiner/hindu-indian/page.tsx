import { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import CombineParentsNames from '@/tools/combine-parents-names/CombineParentsNames';

interface PageProps {
  params: Promise<{
    lang: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: 'Mix Mother and Father Names for Baby Indian | naamakaran.com',
    description: 'Create Vedic and Hindu baby names combining father and mother names. Complete with Nakshatra starting sounds, Devanagari script, and Chaldean numerology.',
    robots: 'noindex,follow',
    alternates: {
      canonical: `https://naamakaran.com/${lang}/tools/parents-name-combiner/hindu-indian`,
    },
    openGraph: {
      title: 'Mix Mother and Father Names for Baby Indian (Hindu & Vedic) | naamakaran.com',
      description: 'Discover authentic Hindu baby names generated from mother and father names, backed by Vedic dictionary verification.',
      url: `https://naamakaran.com/${lang}/tools/parents-name-combiner/hindu-indian`,
      siteName: 'Naamakaran',
      type: 'website',
    },
  };
}

export default async function HinduIndianNameCombinerPage({ params }: PageProps) {
  const { lang } = await params;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `https://naamakaran.com/${lang}/tools/parents-name-combiner/hindu-indian#webapp`,
        name: 'Hindu & Vedic Indian Baby Name Combiner',
        url: `https://naamakaran.com/${lang}/tools/parents-name-combiner/hindu-indian`,
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'All',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'INR',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-extrabold text-[#cc5200] mb-2 text-center">
          Mix Mother and Father Names for Baby (Hindu &amp; Indian)
        </h1>
        <p className="text-gray-600 text-center mb-6">
          Vedic and traditional Indian baby name generator using parents names.
        </p>
        <CombineParentsNames initialLocale={lang} />
      </main>
    </>
  );
}
