import type { Metadata } from 'next';
import MilanChatWidget from '@/components/chat/MilanChatWidget';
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
    title: 'Milan — Relationship Compatibility & Marriage Outlook | Naamakaran',
    description:
      'Independent Vedic relationship astrology and Ank Shastra compatibility guidance exploring Moolank, Bhagyank, Namank, and marriage outlook.',
    robots: 'noindex,follow',
    alternates: {
      canonical: `${CANONICAL_HOST}/${lang}/milan`,
    },
  };
}

export default async function MilanPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f4f6fa] via-[#f8f9fc] to-[#fffaf2] py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="bg-gradient-to-r from-[#1f2f46] to-[#2e4668] text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-center gap-6">
          <div className="shrink-0 rounded-full p-[3px] bg-gradient-to-tr from-[#d49a3a] to-[#f4d48c] shadow-lg">
            <img
              src="/images/milan-avatar.jpg"
              alt="Milan — Relationship Astrologer & Numerologist"
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover object-top block bg-slate-100"
            />
          </div>
          <div className="space-y-2 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-200">
              <span>Independent Relationship Guide</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold m-0 leading-tight">
              Milan — Relationship &amp; Marriage Compatibility
            </h1>
            <p className="text-sm text-slate-100/95 m-0 leading-relaxed">
              Vedic Relationship Astrology &amp; Traditional Indian Numerology (Ank Shastra) focused
              exclusively on couple harmony, bond strength, and marriage outlook.
            </p>
          </div>
        </header>

        <MilanChatWidget mode="inline" />

        <section className="grid sm:grid-cols-3 gap-3 text-xs text-[#1f2f46]">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1 shadow-xs">
            <h2 className="text-sm font-extrabold m-0">Ank Shastra Harmony</h2>
            <p className="m-0 text-slate-600 leading-relaxed">
              Moolank, Bhagyank, and Chaldean Namank are computed locally in your browser to highlight
              natural warmth and growth lessons.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1 shadow-xs">
            <h2 className="text-sm font-extrabold m-0">Privacy-First Design</h2>
            <p className="m-0 text-slate-600 leading-relaxed">
              Both partners&apos; dates of birth, optional birth times, and cities stay strictly on your
              device and are never stored on a server.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1 shadow-xs">
            <h2 className="text-sm font-extrabold m-0">Balanced Guidance</h2>
            <p className="m-0 text-slate-600 leading-relaxed">
              Numbers and planetary themes illuminate tendencies and timing—love, respect, and steady
              effort shape your future together.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
