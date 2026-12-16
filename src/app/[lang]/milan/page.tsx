import Link from 'next/link';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import MilanChatWidget from '@/components/chat/MilanChatWidget';
import JsonLdSchema, { buildBreadcrumbSchema } from '@/components/seo/JsonLdSchema';
import { CANONICAL_HOST, INDEXABLE_LOCALES_LEGAL } from '@/lib/seo/indexing';

export const dynamicParams = true;

export async function generateStaticParams() {
  return INDEXABLE_LOCALES_LEGAL.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isEn = lang === 'en';
  return {
    title: 'Milan — Marriage & Relationship Compatibility (Ank Shastra) | Naamakaran',
    description:
      'Explore Vedic relationship compatibility and traditional Indian numerology (Ank Shastra) with Milan. Compute Moolank, Bhagyank, Namank, and marriage outlook privately in your browser.',
    robots: isEn ? 'index,follow' : 'noindex,follow',
    alternates: {
      canonical: `${CANONICAL_HOST}/${lang}/milan`,
      ...(isEn
        ? {
            languages: {
              'x-default': `${CANONICAL_HOST}/en/milan`,
              en: `${CANONICAL_HOST}/en/milan`,
            },
          }
        : {}),
    },
  };
}

export default async function MilanPage() {
  return (
    <>
      <JsonLdSchema
        schema={buildBreadcrumbSchema([
          { name: 'Home', url: `${CANONICAL_HOST}/en` },
          { name: 'Milan — Marriage & Compatibility', url: `${CANONICAL_HOST}/en/milan` },
        ])}
      />
      <Navbar />
      <main className="min-h-screen bg-gradient-to-b from-[#fdf6f7] via-[#faf7fa] to-[#fffaf2] py-8 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <nav className="text-xs text-slate-600 flex items-center gap-2">
            <Link href="/en" className="hover:text-[#7b1e3a] no-underline">
              Home
            </Link>
            <span>/</span>
            <span className="font-bold text-[#7b1e3a]">Milan (Marriage &amp; Compatibility)</span>
          </nav>

          <header className="bg-gradient-to-r from-[#6d1933] via-[#4c2b4f] to-[#1f2f46] text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-center gap-6">
            <div className="shrink-0 rounded-full p-[3px] bg-gradient-to-tr from-[#d49a3a] to-[#f4d48c] shadow-lg">
              <img
                src="/images/milan-avatar.jpg"
                alt="Milan — Happy Indian wedding couple representing relationship and marriage compatibility"
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover object-[50%_26%] block bg-amber-50"
              />
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-200">
                <span>💞 Independent Relationship &amp; Marriage Guide</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold m-0 leading-tight">
                Milan — Relationship Compatibility &amp; Marriage Outlook
              </h1>
              <p className="text-sm text-rose-50/95 m-0 leading-relaxed">
                Traditional Indian Numerology (Ank Shastra) and Vedic relationship guidance focused
                exclusively on couple harmony, bond strength, communication, and marriage timing
                themes—computed privately inside your browser.
              </p>
            </div>
          </header>

          <MilanChatWidget mode="inline" />

          <section className="grid sm:grid-cols-3 gap-4 text-xs text-[#3d1724]">
            <div className="bg-white rounded-2xl border border-rose-100 p-5 space-y-1.5 shadow-2xs">
              <h2 className="text-sm font-extrabold text-[#7b1e3a] m-0">
                1. Ank Shastra Harmony
              </h2>
              <p className="m-0 text-slate-600 leading-relaxed">
                Moolank reflects day-of-birth temperament (1–9), Bhagyank captures the full birth
                date path (1–9), and Chaldean Namank summarizes the name vibration—including Master
                Numbers 11, 22, and 33.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-rose-100 p-5 space-y-1.5 shadow-2xs">
              <h2 className="text-sm font-extrabold text-[#7b1e3a] m-0">
                2. Privacy-First Design
              </h2>
              <p className="m-0 text-slate-600 leading-relaxed">
                Both partners&apos; dates of birth, optional birth times, and birth cities stay
                strictly inside your web browser. No server database stores personal relationship
                records or conversation logs.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-rose-100 p-5 space-y-1.5 shadow-2xs">
              <h2 className="text-sm font-extrabold text-[#7b1e3a] m-0">
                3. Balanced Guidance
              </h2>
              <p className="m-0 text-slate-600 leading-relaxed">
                Traditional compatibility percentages illuminate shared tendencies and supportive
                timing windows. Real love, honest communication, family respect, and steady effort
                shape every lasting marriage.
              </p>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-rose-100 p-6 sm:p-8 space-y-4 text-sm text-[#3d1724]">
            <h2 className="text-xl font-extrabold text-[#7b1e3a] m-0">
              How Milan Evaluates Couple Compatibility &amp; Marriage Outlook
            </h2>
            <p className="m-0 text-slate-700 leading-relaxed">
              Milan brings together classical Indian Ank Shastra pairing principles and practical
              relationship context so couples receive calm, constructive insight rather than vague
              predictions. Before presenting a marriage compatibility index, Milan reviews three
              pillars: each partner&apos;s core birth numbers, the phonetic Chaldean value of their
              full names, and how long the two partners have shared a bond.
            </p>
            <p className="m-0 text-slate-700 leading-relaxed">
              <strong>Relationship maturity matters:</strong> a new connection under one year is
              still discovering everyday rhythms and family values, a partnership of one to three
              years often transitions toward life-goal alignment, and long-term bonds of three or
              more years already reflect proven emotional endurance. Milan weights Moolank harmony,
              Bhagyank resonance, full-name Namank alignment, and relationship maturity into a
              bounded <strong>45–92% Traditional Compatibility Index</strong>—never fear-based
              extremes or unrealistic guarantees.
            </p>
            <h3 className="text-base font-extrabold text-[#1f2f46] m-0 pt-2">
              Frequently Asked Questions About Milan
            </h3>
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-bold text-[#7b1e3a] m-0 mb-1">
                  Does Milan replace a family Kundli or Pandit consultation?
                </h4>
                <p className="m-0 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  No. Milan offers educational Ank Shastra and traditional relationship reflection
                  using browser-computed numbers. Families wishing to perform full Ashta-Koota Guna
                  Milan or ceremony Muhurta checks should consult a qualified Vedic scholar with
                  verified birth charts.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#7b1e3a] m-0 mb-1">
                  What if one partner does not know their exact birth time?
                </h4>
                <p className="m-0 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Exact birth time is completely optional. Moolank, Bhagyank, Chaldean Namank, and
                  Personal Year cycles require only full names and dates of birth, all calculated
                  locally without transmitting raw birth dates to a server.
                </p>
              </div>
            </div>
          </section>

          <footer className="mt-10 pt-8 border-t border-rose-200/70">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#7b1e3a] mb-5">
              Naamakaran Site Directory
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm mb-6">
              <div>
                <h3 className="font-extrabold text-[#1f2f46] text-xs uppercase tracking-wide mb-2">
                  Explore
                </h3>
                <ul className="space-y-1 list-none p-0 m-0">
                  <li><Link href="/en" className="text-slate-700 hover:text-[#7b1e3a] no-underline">Home</Link></li>
                  <li><Link href="/en/milan" className="text-[#7b1e3a] font-bold hover:underline no-underline">💞 Milan (Compatibility)</Link></li>
                  <li><Link href="/en/tools" className="text-slate-700 hover:text-[#7b1e3a] no-underline">Free Tools Hub</Link></li>
                  <li><Link href="/en/combine-parents-names" className="text-slate-700 hover:text-[#7b1e3a] no-underline">Combine Names</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-extrabold text-[#1f2f46] text-xs uppercase tracking-wide mb-2">
                  Vedic Guides
                </h3>
                <ul className="space-y-1 list-none p-0 m-0">
                  <li><Link href="/en/rashi" className="text-slate-700 hover:text-[#7b1e3a] no-underline">12 Rashis</Link></li>
                  <li><Link href="/en/nakshatra" className="text-slate-700 hover:text-[#7b1e3a] no-underline">27 Nakshatras</Link></li>
                  <li><Link href="/en/names" className="text-slate-700 hover:text-[#7b1e3a] no-underline">Names Directory (A–Z)</Link></li>
                  <li><Link href="/en/kundli" className="text-slate-700 hover:text-[#7b1e3a] no-underline">Janam Kundli Tool</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-extrabold text-[#1f2f46] text-xs uppercase tracking-wide mb-2">
                  Editorial &amp; Policies
                </h3>
                <ul className="space-y-1 list-none p-0 m-0">
                  <li><Link href="/en/about" className="text-slate-700 hover:text-[#7b1e3a] no-underline">About</Link></li>
                  <li><Link href="/en/methodology" className="text-slate-700 hover:text-[#7b1e3a] no-underline">Methodology</Link></li>
                  <li><Link href="/en/privacy" className="text-slate-700 hover:text-[#7b1e3a] no-underline">Privacy Policy</Link></li>
                  <li><Link href="/en/terms" className="text-slate-700 hover:text-[#7b1e3a] no-underline">Terms &amp; Conditions</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-extrabold text-[#1f2f46] text-xs uppercase tracking-wide mb-2">
                  Reading &amp; Contact
                </h3>
                <ul className="space-y-1 list-none p-0 m-0">
                  <li><Link href="/en/blog" className="text-slate-700 hover:text-[#7b1e3a] no-underline">Vedic Blog</Link></li>
                  <li><Link href="/en/editorial-policy" className="text-slate-700 hover:text-[#7b1e3a] no-underline">Editorial Policy</Link></li>
                  <li><Link href="/en/contact" className="text-slate-700 hover:text-[#7b1e3a] no-underline">Contact</Link></li>
                </ul>
              </div>
            </div>
            <p className="text-center text-xs text-slate-500 m-0 pt-4 border-t border-rose-100">
              © {new Date().getFullYear()} Naamakaran.com — Traditional cultural &amp; educational guidance.
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
