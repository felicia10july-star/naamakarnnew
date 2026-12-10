import Navbar from '@/components/Navbar';
import Link from 'next/link';
import type { Metadata } from 'next';
import { buildSeoRobotsAndAlternates } from '@/lib/seo/indexing';
import { REAL_CONTENT_DATES, formatReadableDate } from '@/lib/authors';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const titles: Record<string, string> = {
    hi: 'नियम और शर्तें | Naamakaran',
    ta: 'விதிமுறைகள் மற்றும் நிபந்தனைகள் | Naamakaran',
    te: 'నిబంధనలు మరియు షరతులు | Naamakaran',
    en: 'Terms & Conditions | Naamakaran'
  };
  const descriptions: Record<string, string> = {
    hi: 'Naamakaran नियम और शर्तें।',
    ta: 'Naamakaran விதிமுறைகள் மற்றும் நிபந்தனைகள்.',
    te: 'Naamakaran నిబంధనలు మరియు షరతులు.',
    en: 'Terms & Conditions covering Naamakaran name directories, client-side Vedic tools, optional stateless AI assistant, and cultural-only scope.'
  };
  const seo = buildSeoRobotsAndAlternates('terms', lang, '/terms');
  return {
    title: titles[lang] || titles.en,
    description: descriptions[lang] || descriptions.en,
    robots: seo.robots,
    alternates: seo.alternates,
  };
}

export default async function TermsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const isEn = lang === 'en';

  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-12">
        <nav className="text-xs text-gray-600 mb-6 flex items-center gap-2">
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">Home</Link>
          <span>/</span>
          <span className="font-bold text-[#9e3c00]">Terms &amp; Conditions</span>
        </nav>

        <div className="card p-8">
          <h1 className="text-3xl font-extrabold text-[#9e3c00] mb-2">
            {lang === 'hi' ? 'नियम और शर्तें' : lang === 'ta' ? 'விதிமுறைகள் மற்றும் நிபந்தனைகள்' : lang === 'te' ? 'నిబంధనలు మరియు షరతులు' : 'Terms & Conditions'}
          </h1>
          <div className="text-xs text-gray-600 mb-6">
            Effective Date / Last Updated: {formatReadableDate(REAL_CONTENT_DATES.hubs.legal)}
          </div>

          <p className="text-[#4a2600] text-base leading-relaxed mb-6 p-5 bg-orange-50 rounded-xl border-l-4 border-[#9e3c00]">
            {lang === 'hi'
              ? 'Naamakaran.com की सेवाओं, नामकरण निर्देशिकाओं, कैलकुलेटर और वैकल्पिक AI नामकरण सहायक का उपयोग इन शर्तों के अधीन है।'
              : lang === 'ta'
              ? 'Naamakaran.com சேவைகள், கணிப்பாளர்கள் மற்றும் விருப்ப AI பெயரிடல் உதவியாளரின் பயன்பாடு இந்த விதிமுறைகளுக்கு உட்பட்டது.'
              : lang === 'te'
              ? 'Naamakaran.com సేవలు, క్యాలిక్యులేటర్లు మరియు ఐచ్ఛిక AI నామకరణ సహాయకుడి ఉపయోగం ఈ నిబంధనలకు లోబడి ఉంటుంది.'
              : 'These Terms and Conditions govern your access to Naamakaran.com directories, Sanskrit naming guides, client-side Vedic calculators, and optional stateless AI naming assistant features.'}
          </p>

          {isEn ? (
            <div className="space-y-6 text-sm text-[#4a2600] leading-relaxed">
              <section>
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2">1. Acceptance of Terms &amp; Intended Users</h2>
                <p>
                  By accessing or using Naamakaran.com &mdash; including our baby name directories, Rashi and Nakshatra guides, Parent Name Combiner, Starting-Letter Calculator, Janam Kundli Generator, or optional AI Naming Assistant &mdash; you confirm that you are an adult parent, guardian, or user aged 13 or older (or legal digital consent age in your jurisdiction) and agree to comply with these Terms. If you do not agree with any provision below, please discontinue use of the website.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2">2. Cultural &amp; Educational Purpose Only (Strict Domain Guardrails)</h2>
                <p>
                  All name meanings, etymology notes, Rashi attributes, Nakshatra Padas, Chaldean numerology totals, simplified astronomical positions, and AI assistant explanations on Naamakaran.com are provided strictly for cultural, informational, and educational reference. Outputs are analytical approximations documented on our{' '}
                  <Link href="/en/methodology" className="text-[#9e3c00] font-bold underline">Methodology page</Link>{' '}
                  and <strong>must never be treated as</strong> medical diagnoses, pregnancy or infant health prognoses, legal or civil advice, financial advice, or fatalistic predictions. Families making ceremonial or civil-registration choices remain responsible for verifying name spellings and cultural preferences with trusted texts or elders.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2">3. Optional AI Assistant &amp; Unverified User-Supplied Names</h2>
                <p>
                  Before submitting messages to the Astrological Suggestion Chatbot, you must review and accept the in-drawer privacy notice confirming that only derived chart metadata (never raw birth PII) is processed statelessly. Our AI assistant retrieves curated facts exclusively from Naamakaran&apos;s TypeScript tools and database; any custom or user-supplied name that is not present in our curated database will be explicitly marked as unverified, and Naamakaran makes no representation regarding its Sanskrit etymology. Automated abuse, scraping, prompt-injection attempts, or bypassing session rate limits and security checks is strictly prohibited.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2">4. Intellectual Property &amp; Acceptable Use</h2>
                <p>
                  Original editorial text, UI components, curated structured datasets, and generated OpenGraph graphics remain the property of Naamakaran.com. Visitors may bookmark, print, and share personal shortlists for family use or cite individual pages with attribution. Automated scraping or bulk redistribution of the curated dataset without written permission is prohibited.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2">5. Limitation of Liability, Cookies &amp; Governing Law</h2>
                <p>
                  Naamakaran.com provides tools on an &quot;as-is&quot; basis without express or implied warranties regarding uninterrupted availability or specific life outcomes. Pages may include third-party advertising, analytics, payment, or reference links governed by those providers&apos; own terms and cookie disclosures (see our{' '}
                  <Link href="/en/privacy" className="text-[#9e3c00] font-bold underline">Privacy Policy</Link>
                  ). These terms are governed by the laws of India, with primary correspondence handled via Ghaziabad, Uttar Pradesh. For legal or correction correspondence, write to{' '}
                  <a href="mailto:contact@naamakaran.com" className="text-[#9e3c00] font-bold underline">contact@naamakaran.com</a>.
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-4 text-[#4a2600] text-sm leading-relaxed">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-900">
                Localized Notice ({lang.toUpperCase()}): This summary page is flagged pending full legal translation review (<code>noindex</code>). Please consult the{' '}
                <Link href="/en/terms" className="text-[#9e3c00] font-bold underline">full English Terms &amp; Conditions</Link>{' '}
                for governing rules on cultural-only guidance, optional stateless AI chat, unverified custom names, and third-party services.
              </div>
              <h2 className="text-xl font-extrabold text-[#9e3c00] mt-4 mb-2">
                {lang === 'hi' ? 'सेवा के नियम सारांश' : lang === 'ta' ? 'சேவை விதிமுறை சுருக்கம்' : lang === 'te' ? 'సేవా నిబంధనల సారాంశం' : 'Terms & Cultural Purpose Summary'}
              </h2>
              <p className="text-base leading-relaxed">
                {lang === 'hi'
                  ? 'Naamakaran.com के सभी नाम सुझाव, ज्योतिषीय गणनाएँ और वैकल्पिक AI चैट उत्तर केवल सांस्कृतिक एवं शैक्षिक मार्गदर्शन के लिए हैं—ये चिकित्सा, वित्तीय या कानूनी सलाह नहीं हैं।'
                  : lang === 'ta'
                  ? 'Naamakaran.com பெயர் பரிந்துரைகள், ஜோதிடக் கணிப்புகள் மற்றும் விருப்ப AI உரையாடல் அனைத்தும் கலாச்சார மற்றும் கல்வி வழிகாட்டலுக்கு மட்டுமே; இவை மருத்துவ அல்லது நிதி ஆலோசனை அல்ல.'
                  : lang === 'te'
                  ? 'Naamakaran.com లోని పేరు సూచనలు, జ్యోతిష్య లెక్కలు మరియు ఐచ్ఛిక AI చాట్ సమాధానాలు కేవలం సాంస్కృతిక మరియు విద్యా సూచన కోసం మాత్రమే — ఇవి వైద్య లేదా ఆర్థిక సలహా కాదు.'
                  : 'All Naamakaran.com name guides, client-side Vedic calculations, and optional AI chat responses are provided strictly for cultural and educational reference only — never for medical, financial, or fatalistic predictions.'}
              </p>
              <p className="text-[#4a2600] text-sm mb-4">
                Email: <a href="mailto:contact@naamakaran.com" className="text-[#9e3c00] font-bold hover:underline">contact@naamakaran.com</a>
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-6 mt-6 border-t border-orange-100">
            <Link href="/en/privacy" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">
              🔒 Privacy Policy
            </Link>
            <Link href="/en/editorial-policy" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">
              📋 Editorial Policy
            </Link>
            <Link href="/en/contact" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">
              📧 Contact Us
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
