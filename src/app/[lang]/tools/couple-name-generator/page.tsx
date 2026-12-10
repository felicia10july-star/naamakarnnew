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
    title: 'Couple Name Generator | Mix Names for Couple — naamakaran.com',
    description: 'Mix husband and wife names to generate romantic couple nicknames, wedding hashtags (#VirUshka style), joint monograms, and blended baby names.',
    robots: 'noindex,follow',
    alternates: {
      canonical: `https://naamakaran.com/${lang}/tools/couple-name-generator`,
    },
    openGraph: {
      title: 'Couple Name Generator | Mix Names for Couple — naamakaran.com',
      description: 'Blend husband and wife names into memorable couple monikers, hashtags, and baby name ideas.',
      url: `https://naamakaran.com/${lang}/tools/couple-name-generator`,
      siteName: 'Naamakaran',
      type: 'website',
    },
  };
}

export default async function CoupleNameGeneratorPage({ params }: PageProps) {
  const { lang } = await params;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `https://naamakaran.com/${lang}/tools/couple-name-generator#webapp`,
        name: 'Couple Name Generator & Wedding Hashtag Blender',
        url: `https://naamakaran.com/${lang}/tools/couple-name-generator`,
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
          Couple Name Generator
        </h1>
        <p className="text-gray-600 text-center mb-6">
          Mix names together to create unique couple hashtags, joint monikers, and baby name blends.
        </p>
        <CombineParentsNames initialLocale={lang} />
      </main>
    </>
  );
}
