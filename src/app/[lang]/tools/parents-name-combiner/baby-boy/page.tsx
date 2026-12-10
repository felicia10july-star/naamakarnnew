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
    title: 'Mix Mother and Father Names for Baby Boy | naamakaran.com',
    description: 'Combine mother and father names to generate strong, meaningful baby boy names with Sanskrit roots, Vedic Nakshatra alignment, and instant blend metrics.',
    robots: 'noindex,follow',
    alternates: {
      canonical: `https://naamakaran.com/${lang}/tools/parents-name-combiner/baby-boy`,
    },
    openGraph: {
      title: 'Mix Mother and Father Names for Baby Boy | naamakaran.com',
      description: 'Blend parents names into powerful Sanskrit and modern Hindu baby boy names with instant audio and numerology scores.',
      url: `https://naamakaran.com/${lang}/tools/parents-name-combiner/baby-boy`,
      siteName: 'Naamakaran',
      type: 'website',
    },
  };
}

export default async function BabyBoyNameCombinerPage({ params }: PageProps) {
  const { lang } = await params;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `https://naamakaran.com/${lang}/tools/parents-name-combiner/baby-boy#webapp`,
        name: 'Baby Boy Name Combiner Using Parents Names',
        url: `https://naamakaran.com/${lang}/tools/parents-name-combiner/baby-boy`,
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
          Mix Mother and Father Names for Baby Boy
        </h1>
        <p className="text-gray-600 text-center mb-6">
          Generate auspicious Hindu baby boy names blending parental syllables with Vedic astrology.
        </p>
        <CombineParentsNames initialLocale={lang} />
      </main>
    </>
  );
}
