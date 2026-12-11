import type { Metadata } from 'next';
import EmbedRashiFinderClient from '@/components/embed/EmbedRashiFinderClient';
import { CANONICAL_HOST } from '@/lib/seo/indexing';

export const dynamicParams = true;

export async function generateStaticParams() {
  return [{ lang: 'en' }];
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: 'Embeddable Vedic Rashi Finder Widget | Naamakaran',
    description: 'Embeddable lookup widget mapping starting syllables and Moon signs (Rashis) with attribution to Naamakaran.',
    robots: 'noindex,follow',
    alternates: {
      canonical: `${CANONICAL_HOST}/${lang}/embed/rashi-finder`,
    },
  };
}

export default async function EmbedRashiFinderPage() {
  return (
    <main className="max-w-lg mx-auto p-4 bg-[#fffaf5]">
      <EmbedRashiFinderClient />
    </main>
  );
}
