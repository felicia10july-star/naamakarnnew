import Navbar from '@/components/Navbar';
import Link from 'next/link';
import type { Metadata } from 'next';
import { buildSeoRobotsAndAlternates, CANONICAL_HOST } from '@/lib/seo/indexing';
import { REAL_CONTENT_DATES, formatReadableDate } from '@/lib/authors';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const titles: Record<string, string> = {
    hi: 'गोपनीयता नीति | Naamakaran',
    ta: 'தனியுரிமைக் கொள்கை | Naamakaran',
    te: 'గోప్యతా విధానం | Naamakaran',
    en: 'Privacy Policy | Naamakaran'
  };
  const descriptions: Record<string, string> = {
    hi: 'Naamakaran गोपनीयता नीति।',
    ta: 'Naamakaran தனியுரிமைக் கொள்கை.',
    te: 'Naamakaran గోప్యతా విధానం.',
    en: 'Privacy Policy detailing client-side birth calculations, optional stateless AI chat, cookies, analytics, and children privacy on Naamakaran.com.'
  };
  const seo = buildSeoRobotsAndAlternates('privacy', lang, '/privacy');
  return {
    title: titles[lang] || titles.en,
    description: descriptions[lang] || descriptions.en,
    robots: seo.robots,
    alternates: seo.alternates,
  };
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const isEn = lang === 'en';

  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-12">
        <nav className="text-xs text-gray-600 mb-6 flex items-center gap-2">
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">Home</Link>
          <span>/</span>
          <span className="font-bold text-[#9e3c00]">Privacy Policy</span>
        </nav>

        <div className="card p-8">
          <h1 className="text-3xl font-extrabold text-[#9e3c00] mb-2">
            {lang === 'hi' ? 'गोपनीयता नीति' : lang === 'ta' ? 'தனியுரிமைக் கொள்கை' : lang === 'te' ? 'గోప్యతా విధానం' : 'Privacy Policy'}
          </h1>
          <div className="text-xs text-gray-600 mb-6">
            Effective Date / Last Updated: {formatReadableDate(REAL_CONTENT_DATES.hubs.legal)}
          </div>

          <p className="text-[#4a2600] text-base leading-relaxed mb-6 p-5 bg-orange-50 rounded-xl border-l-4 border-[#9e3c00]">
            {lang === 'hi'
              ? 'Naamakaran.com पर आपकी गोपनीयता हमारी प्राथमिकता है। जन्म तिथि, समय और स्थान की गणना आपके ब्राउज़र में होती है और हम कोई जन्म विवरण या चैट इतिहास सर्वर पर संग्रहीत नहीं करते।'
              : lang === 'ta'
              ? 'Naamakaran.com-இல் உங்கள் தனியுரிமை எங்கள் முன்னுரிமை. பிறந்த விவரங்கள் உங்கள் உலாவியில் மட்டுமே கணக்கிடப்படுகின்றன; சேவையகத்தில் சேமிக்கப்படுவதில்லை.'
              : lang === 'te'
              ? 'Naamakaran.com లో మీ గోప్యత మా ప్రాధాన్యత. జనన వివరాల లెక్కింపు మీ బ్రౌజర్‌లోనే జరుగుతుంది; సర్వర్‌లో ఎలాంటి జనన డేటా నిల్వ చేయబడదు.'
              : 'Naamakaran.com processes Vedic birth-chart inputs directly in your browser and keeps baby name exploration private without storing raw birth PII or AI chat transcripts in any server database.'}
          </p>

          {isEn ? (
            <div className="space-y-6 text-sm text-[#4a2600] leading-relaxed">
              <section>
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2">1. Client-Side In-Memory Birth Calculations (No Server Storage)</h2>
                <p>
                  When you use our Rashi finder, Janam Kundli calculator, Starting-Letter (108-Syllable) tool, or Name Combiner, your date of birth, time of birth, and birth city remain strictly inside your browser and are computed in-memory using our client-side astronomical and numerological TypeScript engines. Naamakaran does not upload or persist family birth records, child names, or generated Kundli outputs in any user account database.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2">2. Optional Stateless AI Naming Assistant</h2>
                <p>
                  Using the interactive Astrological Suggestion Chatbot is strictly optional and requires explicit consent inside the chat drawer before your first message is sent. When you message the assistant, your browser sends <strong>only</strong> your question and a derived, non-identifying <code className="bg-orange-100 px-1 rounded">AstrologyContext</code> payload (such as sidereal Moon longitude, Rashi, Nakshatra, Pada syllable, and cusp flag &mdash; <strong>never</strong> raw DOB, exact birth time, or city) to stateless moderation and AI endpoints. Conversation messages remain ephemeral in browser memory or <code className="bg-orange-100 px-1 rounded">sessionStorage</code> and are never saved to a server database. Optional ceremony Muhurat lookups involving a date and city, where offered, require a separate explicit prompt before transmission.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2">3. Browser Local &amp; Session Storage</h2>
                <p>
                  Your selected UI language and bookmarked names in the Saved Shortlist are saved only inside your browser&apos;s own <code className="bg-orange-100 px-1 rounded">localStorage</code>, while temporary chatbot conversation state and consent state use in-memory state or <code className="bg-orange-100 px-1 rounded">sessionStorage</code>. All browser-side storage can be cleared at any time from your browser settings or tab closure.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2">4. Cookies, Analytics, Advertising &amp; Security Logs</h2>
                <p>
                  Our pages load external infrastructure for Google Fonts styling, Google AdSense advertising (<code className="bg-orange-100 px-1 rounded">pagead2.googlesyndication.com</code>), Razorpay payment checkout (<code className="bg-orange-100 px-1 rounded">checkout.razorpay.com</code>), Cloudflare Turnstile abuse verification (for chat session protection), and optional aggregate page-event analytics (<code className="bg-orange-100 px-1 rounded">gtag</code> / <code className="bg-orange-100 px-1 rounded">dataLayer</code> outbound click events). Third-party providers may use cookies or device signals governed by their respective privacy policies. Hosting servers and CDNs may temporarily process IP addresses and request headers in transient logs strictly for security and per-IP rate limiting.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2">5. Children&apos;s Data &amp; Contact Information</h2>
                <p>
                  Naamakaran.com is intended exclusively for parents, legal guardians, and adult researchers (13 years of age or older, or the applicable age of digital consent in your region) selecting a baby name. We do not knowingly collect accounts, contact details, or personal records directly from minors, nor do we build persistent profiles about infants or children. If you have privacy inquiries or requests, email{' '}
                  <a href="mailto:contact@naamakaran.com" className="text-[#9e3c00] font-bold underline">contact@naamakaran.com</a>{' '}
                  or write to: Palm Road, Shipra Suncity, Indirapuram, Ghaziabad, Uttar Pradesh 201014, India.
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-4 text-[#4a2600] text-sm leading-relaxed">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-900">
                Localized Notice ({lang.toUpperCase()}): This summary page is flagged pending full legal translation review (<code>noindex</code>). Please review the{' '}
                <Link href="/en/privacy" className="text-[#9e3c00] font-bold underline">full English Privacy Policy</Link>{' '}
                for complete disclosures on client-side chart processing, optional stateless AI chat, cookies, analytics, and children&apos;s data.
              </div>
              <h2 className="text-xl font-extrabold text-[#9e3c00] mt-4 mb-2">
                {lang === 'hi' ? 'डेटा और गोपनीयता सारांश' : lang === 'ta' ? 'தரவு மற்றும் தனியுரிமை சுருக்கம்' : lang === 'te' ? 'డేటా మరియు గోప్యత సారాంశం' : 'Privacy & Client-Compute Summary'}
              </h2>
              <p className="text-base leading-relaxed">
                {lang === 'hi'
                  ? 'जन्म तिथि, समय और शहर की सभी गणनाएँ आपके ब्राउज़र में अस्थायी मेमोरी में चलती हैं। यदि आप वैकल्पिक AI चैट चुनते हैं, तो केवल व्युत्पन्न ज्योतिष संदर्भ (बिना कच्ची जन्म तिथि/समय/शहर के) भेजा जाता है और सर्वर पर कोई चैट या कुंडली रिकॉर्ड सहेजा नहीं जाता।'
                  : lang === 'ta'
                  ? 'பிறந்த தேதி, நேரம் மற்றும் நகர கணக்கீடுகள் உங்கள் உலாவியில் மட்டுமே நடைபெறுகின்றன. விருப்ப AI உரையாடலுக்கு அடையாளம் இல்லாத ஜோதிட சுருக்கம் மட்டுமே அனுப்பப்படும்; எங்கள் சேவையகங்களில் தரவு சேமிக்கப்படாது.'
                  : lang === 'te'
                  ? 'పుట్టిన తేదీ, సమయం మరియు నగర లెక్కలు మీ బ్రౌజర్‌లో మాత్రమే జరుగుతాయి. ఐచ్ఛిక AI చాట్ ఉపయోగించినప్పుడు అసలు జనన వివరాలు కాకుండా కేవలం జ్యోతిష్య సందర్భం మాత్రమే పంపబడుతుంది మరియు సర్వర్‌లో ఏ రికార్డు నిల్వ చేయబడదు.'
                  : 'All birth date, time, and city calculations execute locally in-memory inside your browser. Optional stateless AI chat transmits only derived chart context (never raw PII) and stores zero records on servers. Cookies/analytics and children’s privacy terms apply as detailed in the authoritative English Privacy Policy.'}
              </p>
              <p className="text-sm text-[#4a2600] mb-4">
                Email: <a href="mailto:contact@naamakaran.com" className="text-[#9e3c00] font-bold hover:underline">contact@naamakaran.com</a>
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-6 mt-6 border-t border-orange-100">
            <Link href="/en/terms" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">
              📄 Terms &amp; Conditions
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
