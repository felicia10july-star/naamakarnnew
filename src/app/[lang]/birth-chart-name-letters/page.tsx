import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { CANONICAL_HOST } from '@/lib/seo/indexing';

interface PageProps {
  params: Promise<{
    lang: string;
  }>;
}

export const dynamicParams = true;

export async function generateStaticParams() {
  return [{ lang: 'en' }];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: 'Redirecting to Starting Letters Calculator | Naamakaran',
    robots: 'noindex,follow',
    alternates: {
      canonical: `${CANONICAL_HOST}/${lang}/birth-chart-name-letters`,
    },
  };
}

export default async function BirthChartNameLettersRedirect({ params }: PageProps) {
  const { lang } = await params;
  redirect(`/${lang}/name-starting-letter-by-dob-time`);
}
