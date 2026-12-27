import type { Metadata } from 'next';
import ChatInterface from '@/components/shilpa/ChatInterface';
import { CANONICAL_HOST } from '@/lib/seo/indexing';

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
  return {
    title: 'Shilpa Aunty — Relationship, Dating & Intimacy Confidante | Naamakaran',
    description:
      'A warm, anonymous, mobile-first AI confidante for candid relationship, dating, marriage, and intimacy conversations in English and Hinglish. 18+ only.',
    robots: {
      index: false,
      follow: false,
    },
    alternates: {
      canonical: `${CANONICAL_HOST}/${lang}/shilpa-aunty`,
    },
  };
}

export default function ShilpaAuntyPage() {
  return <ChatInterface />;
}
