import type { Metadata } from 'next';
import ShortlistClient from '@/components/ShortlistClient';
import { notFound } from 'next/navigation';

const locales = ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'bn', 'gu', 'pa', 'mr'];

export const dynamicParams = true;

export async function generateStaticParams() {
  return [{ lang: 'en' }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!locales.includes(lang)) {
    return {};
  }
  return {
    title: 'Saved Baby Names | Naamakaran',
    robots: 'noindex,follow',
    alternates: {
      canonical: `https://naamakaran.com/${lang}/shortlist`,
    },
  };
}

export default async function ShortlistPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!locales.includes(lang)) {
    notFound();
  }
  return <ShortlistClient />;
}
