import Navbar from '@/components/Navbar';
import Link from 'next/link';
import type { Metadata } from 'next';
import { buildSeoRobotsAndAlternates, CANONICAL_HOST } from '@/lib/seo/indexing';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const titles: Record<string, string> = {
    hi: 'संपर्क करें | Naamakaran',
    ta: 'தொடர்பு கொள்ள | Naamakaran',
    te: 'మమ్మల్ని సంప్రదించండి | Naamakaran',
    en: 'Contact Us | Naamakaran'
  };
  const descriptions: Record<string, string> = {
    hi: 'Naamakaran टीम से संपर्क करें।',
    ta: 'Naamakaran குழுவை தொடர்பு கொள்ளவும்.',
    te: 'Naamakaran బృందాన్ని సంప్రదించండి.',
    en: 'Contact the Naamakaran editorial team to report name corrections, citation updates, translation feedback, or privacy inquiries.'
  };
  const seo = buildSeoRobotsAndAlternates('contact', lang, '/contact');
  return {
    title: titles[lang] || titles.en,
    description: descriptions[lang] || descriptions.en,
    robots: seo.robots,
    alternates: seo.alternates,
  };
}

const FAQS_EN = [
  { q: 'How long does it take to get a response?', a: 'We typically respond within 24–48 business hours. For urgent matters, please mention "Urgent" in your subject line.' },
  { q: 'Can I request a specific Rashi or Nakshatra name?', a: 'Yes. Use our Rashi and Nakshatra directories or the birth-details letter finder tool to filter names by starting syllable and gender.' },
  { q: 'I found an error in a name meaning. How do I report it?', a: 'Email us at contact@naamakaran.com with the exact page URL, the entry ID or name, and your suggested correction with a reference note.' },
  { q: 'Do you offer private consultations with a Jyotishi?', a: 'Currently, Naamakaran.com operates strictly as a self-service educational reference platform and does not provide one-on-one astrology consultations.' },
  { q: 'Is my baby\'s birth data stored or shared?', a: 'No. Birth details entered into our Kundli and DOB calculators are processed in-memory and never persisted to a user database.' },
];

const FAQS_HI = [
  { q: 'प्रतिक्रिया मिलने में कितना समय लगता है?', a: 'हम आमतौर पर 24-48 व्यावसायिक घंटों के भीतर जवाब देते हैं। आवश्यक मामलों के लिए, कृपया "Urgent" का उल्लेख करें।' },
  { q: 'क्या मैं विशिष्ट राशि या नक्षत्र के नाम का अनुरोध कर सकता हूँ?', a: 'हाँ! हमारी वेबसाइट पर नाम जनरेटर टूल का उपयोग करें।' },
  { q: 'मुझे एक नाम के अर्थ में त्रुटि मिली है। मैं इसकी रिपोर्ट कैसे करूँ?', a: 'हमें contact@naamakaran.com पर नाम और सुधार के साथ ईमेल करें।' },
  { q: 'क्या आप ज्योतिषी के साथ नामकरण परामर्श प्रदान करते हैं?', a: 'वर्तमान में, Naamakaran.com एक स्वयं-सेवा मंच है।' },
  { q: 'क्या मेरे बच्चे का जन्म विवरण संग्रहीत किया जाता है?', a: 'नहीं, जन्म विवरण पूरी तरह से इन-मेमोरी संसाधित किया जाता है और कभी भी संग्रहीत नहीं किया जाता है।' },
];

const FAQS_TA = [
  { q: 'பதில் கிடைக்க எவ்வளவு நேரம் ஆகும்?', a: 'நாங்கள் வழக்கமாக 24-48 வேலை நேரத்திற்குள் பதிலளிப்போம்.' },
  { q: 'குறிப்பிட்ட ராசி அல்லது நட்சத்திர பெயர்களை நான் கேட்கலாமா?', a: 'ஆம்! எங்கள் பெயர் ஜெனரேட்டர் கருவியைப் பயன்படுத்தவும்.' },
  { q: 'பெயர் பொருளில் பிழையை எப்படி தெரிவிப்பது?', a: 'contact@naamakaran.com என்ற மின்னஞ்சல் முகவரிக்கு தொடர்பு கொள்ளவும்.' },
  { q: 'ஜோதிட ஆலோசனை வழங்குகிறீர்களா?', a: 'தற்போது இது சுயமாகப் பயன்படுத்தும் தளம் மட்டுமே.' },
  { q: 'என் குழந்தையின் பிறந்த தரவுகள் சேமிக்கப்படுமா?', a: 'இல்லை, எந்த தரவும் சேமிக்கப்படுவதில்லை.' },
];

const FAQS_TE = [
  { q: 'స్పందన రావడానికి ఎంత సమయం పడుతుంది?', a: 'మేము సాధారణంగా 24-48 పని గంటలలోపు స్పందిస్తాము.' },
  { q: 'నేను నిర్దిష్ట రాశి లేదా నక్షత్రం పేరు అడగవచ్చా?', a: 'అవును! మా పేరు జెనరేటర్ సాధనాన్ని ఉపయోగించండి.' },
  { q: 'పేరు అర్థంలో పొరపాటు ఎలా నివేదించాలి?', a: 'contact@naamakaran.com కి ఇమెయిల్ చేయండి.' },
  { q: 'మీరు జ్యోతిష్యుడితో సంప్రదింపులు అందిస్తారా?', a: 'ప్రస్తుతం, ఇది స్వయం-సేవ వేదిక మాత్రమే.' },
  { q: 'నా బిడ్డ జనన వివరాలు భద్రపరచబడతాయా?', a: 'లేదు, ఏ డేటా నిల్వ చేయబడదు.' },
];

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;

  const faqs = lang === 'hi' ? FAQS_HI : lang === 'ta' ? FAQS_TA : lang === 'te' ? FAQS_TE : FAQS_EN;

  const locationUrl = 'https://share.google/k0FKbGEEcQ2evO3dx';
  const addressText = 'Palm Road, Shipra Suncity, Indirapuram, Ghaziabad, Uttar Pradesh 201014, India';

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Naamakaran',
    url: `${CANONICAL_HOST}/en/contact`,
    email: 'contact@naamakaran.com',
    hasMap: locationUrl,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Palm Road, Shipra Suncity, Indirapuram',
      addressLocality: 'Ghaziabad',
      addressRegion: 'Uttar Pradesh',
      postalCode: '201014',
      addressCountry: 'IN',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 py-12">
        <nav className="text-xs text-gray-600 mb-6 flex items-center gap-2">
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">Home</Link>
          <span>/</span>
          <span className="font-bold text-[#9e3c00]">Contact Us</span>
        </nav>

        <h1 className="text-3xl font-extrabold text-[#9e3c00] mb-3">
          {lang === 'hi' ? 'संपर्क करें' : lang === 'ta' ? 'தொடர்பு கொள்ள' : lang === 'te' ? 'సంప్రదించండి' : 'Contact Naamakaran'}
        </h1>
        <p className="text-sm text-[#4a2600] leading-relaxed mb-8">
          {lang === 'en'
            ? 'Reach out to the Naamakaran editorial and engineering team for Sanskrit name correction requests, regional script fixes, press or data attribution inquiries, or privacy questions.'
            : 'नाम सुधार, अनुवाद सुझाव या सामान्य सहायता के लिए हमारी टीम से ईमेल द्वारा संपर्क करें।'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="flex flex-col gap-6">
            {/* Contact Details Card */}
            <div className="card p-6" style={{ animation: 'none' }}>
              <h2 className="text-xl font-extrabold text-[#9e3c00] mb-4">
                {lang === 'hi' ? 'संपर्क जानकारी' : lang === 'ta' ? 'தொடர்பு விவரங்கள்' : lang === 'te' ? 'సంప్రదింపు వివరాలు' : 'Contact Information'}
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">📧</span>
                  <div>
                    <span className="block text-xs font-bold text-stone-600 uppercase tracking-wider">Email</span>
                    <a href="mailto:contact@naamakaran.com" className="text-[#9e3c00] font-bold hover:underline">
                      contact@naamakaran.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-orange-100">
                  <span className="text-2xl">📍</span>
                  <div>
                    <span className="block text-xs font-bold text-stone-600 uppercase tracking-wider">
                      {lang === 'hi' ? 'कार्यालय का पता' : lang === 'ta' ? 'அலுவலக முகவரி' : lang === 'te' ? 'కార్యాలయ చిరునామా' : 'Office Location'}
                    </span>
                    <p className="text-sm font-semibold text-[#4a2600] mt-0.5 leading-relaxed">
                      {addressText}
                    </p>
                    <a
                      href={locationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#c84300] to-[#9e3500] hover:from-[#a83800] hover:to-[#7a2800] px-3.5 py-1.5 rounded-full shadow-xs transition-all no-underline"
                    >
                      <span>🗺️</span>
                      <span>{lang === 'hi' ? 'गूगल मैप्स पर देखें' : 'View on Google Maps'}</span>
                      <span>↗</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Embedded Google Map */}
            <div className="card p-4 overflow-hidden rounded-2xl border border-orange-200" style={{ animation: 'none' }}>
              <div className="flex items-center justify-between mb-2 px-2">
                <span className="text-xs font-bold text-[#9e3c00] flex items-center gap-1">
                  <span>📍</span> {lang === 'hi' ? 'नक्शा' : 'Interactive Map'}
                </span>
                <a
                  href={locationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-[#9e3c00] hover:underline"
                >
                  {lang === 'hi' ? 'बड़ा नक्शा खोलें' : 'Open Full Map ↗'}
                </a>
              </div>
              <div className="w-full h-56 rounded-xl overflow-hidden border border-orange-100 bg-stone-100">
                <iframe
                  title="Naamakaran Office Location"
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  style={{ border: 0 }}
                  src="https://maps.google.com/maps?q=Palm+Road,+Shipra+Suncity,+Indirapuram,+Ghaziabad,+Uttar+Pradesh+201014&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  loading="lazy"
                  allowFullScreen
                />
              </div>
            </div>
          </div>

          <div className="card p-6" style={{ animation: 'none' }}>
            <h2 className="text-xl font-extrabold text-[#9e3c00] mb-4">
              {lang === 'hi' ? 'सामान्य प्रश्न' : lang === 'ta' ? 'அடிக்கடி கேட்கப்படும் கேள்விகள்' : lang === 'te' ? 'తరచుగా అడిగే ప్రశ్నలు' : 'Frequently Asked Questions'}
            </h2>
            <div className="space-y-1">
              {faqs.map((item, i) => (
                <details key={i} className="border-b border-orange-100 py-4 cursor-pointer group">
                  <summary className="font-bold text-[#3d0c02] text-sm flex justify-between items-center list-none">
                    <h3 className="m-0 font-bold text-[#3d0c02] text-sm">{item.q}</h3>
                    <span className="text-[#9e3c00] text-lg ml-4 group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="text-[#4a2600] text-sm leading-relaxed mt-3">{item.a}</p>
                </details>
              ))}
            </div>
            
            <div className="flex flex-wrap gap-3 pt-4 mt-4 border-t border-orange-100">
              <Link href="/en/editorial-policy" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">
                📋 {lang === 'hi' ? 'संपादकीय नीति' : lang === 'ta' ? 'தலையங்கக் கொள்கை' : lang === 'te' ? 'సంపాదకీయ విధానం' : 'Editorial Policy'}
              </Link>
              <Link href="/en/privacy" className="text-sm text-[#9e3c00] font-bold hover:underline no-underline">
                🔒 {lang === 'hi' ? 'गोपनीयता नीति' : lang === 'ta' ? 'தனியுரிமைக் கொள்கை' : lang === 'te' ? 'గోప్యతా విధానం' : 'Privacy Policy'}
              </Link>
            </div>
          </div>
        </div>

        <section className="card p-6 bg-orange-50/40 border border-orange-100">
          <h2 className="text-lg font-extrabold text-[#9e3c00] mb-2">What to Include When Reporting a Correction</h2>
          <p className="text-sm text-[#4a2600] leading-relaxed">
            To help our maintainers verify updates quickly, please include the exact page URL (such as a name detail URL or Rashi guide), the regional script spelling or Sanskrit root you are referencing, and the published dictionary or Panchang convention you suggest checking.
          </p>
        </section>
      </main>
    </>
  );
}
