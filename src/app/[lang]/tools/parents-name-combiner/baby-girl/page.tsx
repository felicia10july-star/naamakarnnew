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
    title: 'Mix Mother and Father Names for Baby Girl | naamakaran.com',
    description: 'Combine mother and father names to discover graceful, melodious baby girl names with authentic Sanskrit roots, Devanagari script, and instant blends.',
    robots: 'noindex,follow',
    alternates: {
      canonical: `https://naamakaran.com/${lang}/tools/parents-name-combiner/baby-girl`,
    },
    openGraph: {
      title: 'Mix Mother and Father Names for Baby Girl | naamakaran.com',
      description: 'Blend parents names into melodious Sanskrit and modern Hindu baby girl names with instant audio and numerology scores.',
      url: `https://naamakaran.com/${lang}/tools/parents-name-combiner/baby-girl`,
      siteName: 'Naamakaran',
      type: 'website',
    },
  };
}

export default async function BabyGirlNameCombinerPage({ params }: PageProps) {
  const { lang } = await params;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `https://naamakaran.com/${lang}/tools/parents-name-combiner/baby-girl#webapp`,
        name: 'Baby Girl Name Combiner Using Parents Names',
        url: `https://naamakaran.com/${lang}/tools/parents-name-combiner/baby-girl`,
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
          Mix Mother and Father Names for Baby Girl
        </h1>
        <p className="text-gray-600 text-center mb-6">
          Generate graceful Hindu baby girl names blending parental syllables with Vedic meanings.
        </p>
        <CombineParentsNames initialLocale={lang} />
      </main>
    </>
  );
}
