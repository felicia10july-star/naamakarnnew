import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NAMES_DB } from '@/lib/names-db';
import { RASHI_DATA, RashiKey, nakshatraToSlug } from '@/lib/astro';
import { RASHI_ARTICLES } from '@/lib/rashi-content';
import type { Metadata } from 'next';
import JsonLdSchema from '@/components/seo/JsonLdSchema';
import RashiNamesDirectory from '@/components/rashi/RashiNamesDirectory';
import { isNameIndexable, INDEXABLE_LOCALES_RASHI_DETAIL, buildSeoRobotsAndAlternates, resolveIndexableNavHref } from '@/lib/seo/indexing';
import { AUTHORS, DEFAULT_AUTHOR_SLUG, REAL_CONTENT_DATES, formatReadableDate, getAuthorHref } from '@/lib/authors';

// ---- Static Rashi Descriptions ----
const RASHI_CONTENT: Record<RashiKey, {
  description: string;
  traits: string[];
  nakshatras: string[];
  luckyColor: string;
  luckyGem: string;
  rashifalSummary: string;
}> = {
  mesha: {
    description: 'Mesha (Aries) is the first Rashi in Vedic astrology, traditionally associated with Mars (Mangal) and the Fire element. Cultural naming treatises link Mesha motifs with initiative, forthrightness, and leadership imagery.',
    traits: ['Bold and energetic', 'Natural initiator symbolism', 'High vitality themes', 'Independent spirit', 'Action-oriented'],
    nakshatras: ['Ashwini', 'Bharani', 'Krittika (Pada 1)'],
    luckyColor: 'Red, Orange',
    luckyGem: 'Red Coral (Moonga)',
    rashifalSummary: 'In Vedic naming custom, Mesha associates symbolically with Mars and opening syllables (A, L, E, I) representing clarity and determination.',
  },
  vrishabha: {
    description: 'Vrishabha (Taurus) is traditionally governed by Venus (Shukra) as a fixed Earth sign. Jyotish primers pair Vrishabha themes with steadiness, music, art, and patient craftsmanship.',
    traits: ['Patient and steady', 'Appreciation of beauty', 'Loyal family bond', 'Grounded outlook', 'Creative sensibility'],
    nakshatras: ['Krittika (Padas 2,3,4)', 'Rohini', 'Mrigashira (Padas 1,2)'],
    luckyColor: 'Pink, White',
    luckyGem: 'Diamond (Heera)',
    rashifalSummary: 'In Vedic tradition, Venus rules Vrishabha and pairs culturally with names beginning with B, V, U, or W expressing grace and steadiness.',
  },
  mithuna: {
    description: 'Mithuna (Gemini) is traditionally linked with Mercury (Budha) and the Air element, symbolic in Hindu texts of dialogue, literacy, wit, and scholarly curiosity.',
    traits: ['Quick intellect motif', 'Expressive communication', 'Versatile outlook', 'Inquisitive mind', 'Social warmth'],
    nakshatras: ['Mrigashira (Padas 3,4)', 'Ardra', 'Punarvasu (Padas 1,2,3)'],
    luckyColor: 'Green, Yellow',
    luckyGem: 'Emerald (Panna)',
    rashifalSummary: 'Mercury governs Mithuna symbolism, traditionally connected with articulation and syllables K, Ch, or Gh.',
  },
  karka: {
    description: 'Karka (Cancer) is ruled by the Moon (Chandra) as a movable Water sign. Classical naming lore highlights compassion, memory, and familial nurturing.',
    traits: ['Empathetic spirit', 'Nurturing symbolism', 'Family-centered values', 'Reflective memory', 'Intuitive awareness'],
    nakshatras: ['Punarvasu (Pada 4)', 'Pushya', 'Ashlesha'],
    luckyColor: 'Silver, White',
    luckyGem: 'Pearl (Moti)',
    rashifalSummary: 'The Moon governs Karka in Jyotish custom, pairing culturally with soothing starting syllables D or H.',
  },
  simha: {
    description: 'Simha (Leo) is a fixed Fire sign overseen by the Sun (Surya), linked in classical Sanskrit tradition with regal poise, courage, generosity, and creative expression.',
    traits: ['Dignified bearing', 'Warm generosity', 'Natural confidence', 'Expressive artistry', 'Strong ideals'],
    nakshatras: ['Magha', 'Poorva Phalguni', 'Uttara Phalguni (Pada 1)'],
    luckyColor: 'Gold, Orange',
    luckyGem: 'Ruby (Manik)',
    rashifalSummary: 'Solar symbolism marks Simha tradition, commonly paired with bright, resonant M or T starting names.',
  },
  kanya: {
    description: 'Kanya (Virgo) is an Earth sign ruled by Mercury (Budha), traditionally associated in Vedic literature with careful analysis, craftsmanship, learning, and service.',
    traits: ['Thoughtful precision', 'Diligent study', 'Service mindset', 'Discernment', 'Graceful modesty'],
    nakshatras: ['Uttara Phalguni (Padas 2,3,4)', 'Hasta', 'Chitra (Padas 1,2)'],
    luckyColor: 'Green, Navy Blue',
    luckyGem: 'Emerald (Panna)',
    rashifalSummary: 'Mercury shapes Kanya naming tradition, associating names beginning with P or Th with clarity and scholarship.',
  },
  tula: {
    description: 'Tula (Libra) is governed by Venus (Shukra) as an Air sign symbolizing the balance scale, fairness, harmony, diplomacy, and fine arts in Vedic iconography.',
    traits: ['Fair-minded outlook', 'Diplomatic grace', 'Artistic harmony', 'Balanced temperament', 'Warm sociability'],
    nakshatras: ['Chitra (Padas 3,4)', 'Swati', 'Vishakha (Padas 1,2,3)'],
    luckyColor: 'Pink, Light Blue',
    luckyGem: 'Diamond (Heera)',
    rashifalSummary: 'Venus symbolizes harmony and proportion in Tula custom; families traditionally choose names starting with R or T reflecting balance and grace.',
  },
  vrishchika: {
    description: 'Vrishchika (Scorpio) is a fixed Water sign ruled by Mars (Mangal), connected in classical sources with resolve, deep inquiry, loyalty, and inner transformation.',
    traits: ['Steady determination', 'Deep curiosity', 'Focused willpower', 'Quiet loyalty', 'Reflective insight'],
    nakshatras: ['Vishakha (Pada 4)', 'Anuradha', 'Jyeshtha'],
    luckyColor: 'Red, Maroon',
    luckyGem: 'Red Coral (Moonga)',
    rashifalSummary: 'Mars infuses Vrishchika symbolism with resilience; traditional naming pairs this sign with grounding N or Y syllables.',
  },
  dhanu: {
    description: 'Dhanu (Sagittarius) is a dual Fire sign ruled by Jupiter (Brihaspati), symbolizing philosophy, mentorship, ethics, and aspirational purpose in Jyotish.',
    traits: ['Philosophical breadth', 'Optimistic outlook', 'Love of learning', 'Candid honesty', 'Higher ideals'],
    nakshatras: ['Moola', 'Purvashada', 'Uttarashada (Pada 1)'],
    luckyColor: 'Yellow, Purple',
    luckyGem: 'Yellow Sapphire (Pukhraj)',
    rashifalSummary: 'Jupiter represents wisdom in Dhanu tradition, where Bh, Dh, or Ph names honor classical Guru themes.',
  },
  makara: {
    description: 'Makara (Capricorn) is ruled by Saturn (Shani) as a movable Earth sign linked traditionally with discipline, patience, civic responsibility, and enduring craft.',
    traits: ['Disciplined effort', 'Patient steadiness', 'Practical wisdom', 'Dependable character', 'Long-term vision'],
    nakshatras: ['Uttarashada (Padas 2,3,4)', 'Shravana', 'Dhanishtha (Padas 1,2)'],
    luckyColor: 'Blue, Grey',
    luckyGem: 'Blue Sapphire (Neelam)',
    rashifalSummary: 'Saturn symbolizes perseverance in Makara lore, traditionally represented by classic Kh or J starting syllables.',
  },
  kumbha: {
    description: 'Kumbha (Aquarius) is an Air sign ruled by Saturn (Shani), symbolizing originality, community spirit, philosophical reflection, and humanitarian vision.',
    traits: ['Original thinking', 'Humanitarian ethos', 'Independent perspective', 'Idealistic curiosity', 'Community care'],
    nakshatras: ['Dhanishtha (Padas 3,4)', 'Shatabhisha', 'Purva Bhadrapada (Padas 1,2,3)'],
    luckyColor: 'Electric Blue, Violet',
    luckyGem: 'Blue Sapphire (Neelam)',
    rashifalSummary: 'Saturn guides Kumbha tradition toward thoughtful individuality, paired culturally with G, S, or Sh syllables.',
  },
  meena: {
    description: 'Meena (Pisces) is a dual Water sign overseen by Jupiter (Guru), associated in Hindu tradition with compassion, contemplative spirituality, poetry, and intuition.',
    traits: ['Compassionate heart', 'Spiritual depth', 'Imaginative mind', 'Artistic sensitivity', 'Gentle intuition'],
    nakshatras: ['Purva Bhadrapada (Pada 4)', 'Uttara Bhadrapada', 'Revati'],
    luckyColor: 'Sea Green, Lavender',
    luckyGem: 'Yellow Sapphire (Pukhraj)',
    rashifalSummary: 'Jupiter links Meena with kindness and creativity in Jyotish custom, assigning traditional starting sounds D, Ch, Z, and Th.',
  },
};

export const dynamicParams = true;

export async function generateStaticParams() {
  const paths: { lang: string; slug: string }[] = [];
  INDEXABLE_LOCALES_RASHI_DETAIL.forEach((lang) => {
    Object.keys(RASHI_DATA).forEach((slug) => {
      paths.push({ lang, slug });
    });
  });
  return paths;
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const rashi = RASHI_DATA[slug as RashiKey];
  if (!rashi) return {};

  const title = lang === 'hi'
    ? `${rashi.sanskrit} राशि नाम | शुभ अक्षर व नाम | Naamakaran`
    : `${rashi.sanskrit} (${rashi.western}) Baby Names & Letters | Naamakaran`;

  const description = lang === 'hi'
    ? `${rashi.sanskrit} (${rashi.western}) राशि के बच्चों के नाम। पारंपरिक नामाक्षर (${rashi.syllables.join(', ')}) व अर्थ खोजें।`
    : `Explore Hindu baby names for ${rashi.sanskrit} (${rashi.western}) Rashi. Browse traditional starting syllables (${rashi.syllables.join(', ')}), Nakshatras, and curated meanings.`;

  const url = `https://naamakaran.com/${lang}/rashi/${slug}`;
  const seo = buildSeoRobotsAndAlternates('rashi-detail', lang, `/rashi/${slug}`);

  return {
    title,
    description,
    robots: seo.robots,
    alternates: seo.alternates,
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      siteName: 'Naamakaran',
      locale: lang === 'en' ? 'en_IN' : `${lang}_IN`,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    }
  };
}

export default async function RashiSlugPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const rashi = RASHI_DATA[slug as RashiKey];
  if (!rashi) notFound();

  const content = RASHI_CONTENT[slug as RashiKey];
  const article = RASHI_ARTICLES[slug as RashiKey];
  const ALL_RASHIS = Object.keys(RASHI_DATA) as RashiKey[];
  const currentIndex = ALL_RASHIS.indexOf(slug as RashiKey);
  const prevRashiKey = ALL_RASHIS[(currentIndex - 1 + ALL_RASHIS.length) % ALL_RASHIS.length];
  const nextRashiKey = ALL_RASHIS[(currentIndex + 1) % ALL_RASHIS.length];
  const prevRashi = RASHI_DATA[prevRashiKey];
  const nextRashi = RASHI_DATA[nextRashiKey];

  // Only link to indexable names to conserve crawl equity
  const allNames = NAMES_DB.filter((n) => n.rashi === slug && isNameIndexable(n.id));
  const boys = allNames.filter((n) => n.gender === 'Boy' || n.gender === 'Unisex');
  const girls = allNames.filter((n) => n.gender === 'Girl' || n.gender === 'Unisex');
  const author = AUTHORS[DEFAULT_AUTHOR_SLUG];
  const lastUpdated = REAL_CONTENT_DATES.hubs.rashiDetail;
  const rashiOpeningAnswer = `${rashi.sanskrit} (${rashi.western}) is a Vedic ${rashi.element} Moon sign traditionally associated with ${rashi.lord}, with traditional baby name starting syllables ${rashi.syllables.join(', ')}. It spans ${content.nakshatras.join(', ')}, and associates symbolically with ${rashi.luckyDay} and ${rashi.luckyColor}.`;
  const pageUrl = `https://naamakaran.com/en/rashi/${slug}`;
  const pinMedia = `https://naamakaran.com/api/og?title=${encodeURIComponent(`${rashi.sanskrit} (${rashi.western}) Baby Names`)}&subtitle=${encodeURIComponent(`Syllables: ${rashi.syllables.join(', ')} | Lord: ${rashi.lord}`)}&size=pinterest`;
  const pinterestHref = `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(pageUrl)}&media=${encodeURIComponent(pinMedia)}&description=${encodeURIComponent(`${rashi.sanskrit} (${rashi.western}) Hindu baby names & starting syllables ${rashi.syllables.join(', ')}`)}`;

  return (
    <>
      <JsonLdSchema schema={[
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://naamakaran.com/en' },
            { '@type': 'ListItem', position: 2, name: 'Rashi Names', item: 'https://naamakaran.com/en/rashi' },
            { '@type': 'ListItem', position: 3, name: `${rashi.sanskrit} (${rashi.western}) Names`, item: pageUrl },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${rashi.sanskrit} (${rashi.western}) Hindu Baby Names`,
          description: content.description,
          url: pageUrl,
          hasPart: allNames.slice(0, 50).map((n) => ({
            '@type': 'DefinedTerm',
            name: n.name_latin,
            description: n.meaning,
            termCode: n.syllable_root,
            inDefinedTermSet: pageUrl,
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: `${rashi.sanskrit} (${rashi.western}) Baby Names & Syllables Guide`,
          description: content.description,
          author: {
            '@type': 'Person',
            name: author.name,
            url: `https://naamakaran.com/en/authors/${author.slug}`,
          },
          publisher: {
            '@type': 'Organization',
            name: 'Naamakaran',
            logo: { '@type': 'ImageObject', url: 'https://naamakaran.com/logo.png' },
          },
          datePublished: '2026-08-26',
          dateModified: lastUpdated,
          url: pageUrl,
        },
      ]} />
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-600 mb-4">
          <Link href={resolveIndexableNavHref('', lang)} className="hover:text-[#9e3c00] no-underline">Home</Link>
          <span className="mx-2">/</span>
          <Link href={resolveIndexableNavHref('/rashi', lang)} className="hover:text-[#9e3c00] no-underline">Rashi Names</Link>
          <span className="mx-2">/</span>
          <span className="text-[#9e3c00] font-bold">{rashi.sanskrit} ({rashi.western})</span>
        </nav>

        {/* Prev / Hub / Next Navigation Bar */}
        <div className="flex items-center justify-between bg-orange-50/70 border border-orange-100 rounded-xl px-4 py-2.5 mb-6 text-xs font-bold">
          <Link href={`/en/rashi/${prevRashiKey}`} className="text-[#9e3c00] hover:text-[#5a2200] no-underline flex items-center gap-1">
            ← {prevRashi.emoji} {prevRashi.sanskrit} ({prevRashi.western})
          </Link>
          <Link href={resolveIndexableNavHref('/rashi', lang)} className="text-[#5a2200] hover:underline no-underline">
            All 12 Rashis
          </Link>
          <Link href={`/en/rashi/${nextRashiKey}`} className="text-[#9e3c00] hover:text-[#5a2200] no-underline flex items-center gap-1">
            {nextRashi.emoji} {nextRashi.sanskrit} ({nextRashi.western}) →
          </Link>
        </div>

        {/* Hero */}
        <div className="card p-8 mb-8 text-center" style={{ animation: 'none' }}>
          <span className="text-7xl block mb-3">{rashi.emoji}</span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#9e3c00] mb-3">
            {rashi.sanskrit} Rashi Names ({rashi.western})
          </h1>
          <p className="text-sm text-[#3d0c02] max-w-3xl mx-auto bg-amber-50/70 border border-amber-200 rounded-xl px-5 py-3 mb-4 leading-relaxed text-left">
            {rashiOpeningAnswer}
          </p>
          <ul className="flex flex-wrap justify-center gap-3 mb-5 list-none p-0">
            <li className="bg-orange-100 text-[#9e3c00] font-bold text-sm px-3 py-1 rounded-full">Lord: {rashi.lord}<span className="sr-only">, </span></li>
            <li className="bg-amber-100 text-[#5a2200] font-bold text-sm px-3 py-1 rounded-full">Element: {rashi.element}<span className="sr-only">, </span></li>
            <li className="bg-yellow-100 text-[#5a2200] font-bold text-sm px-3 py-1 rounded-full">Traditional Gem: {content.luckyGem}<span className="sr-only">, </span></li>
            <li className="bg-orange-50 text-[#9e3c00] font-bold text-sm px-3 py-1 rounded-full">Color: {content.luckyColor}</li>
          </ul>
          <div className="flex flex-wrap justify-center items-center gap-3 text-xs text-gray-600 mb-3">
            <span>
              By{' '}
              <Link href={getAuthorHref(author)} className="font-bold text-[#9e3c00] hover:underline no-underline">
                {author.name}
              </Link>
            </span>
            <span>•</span>
            <span>Last updated: {formatReadableDate(lastUpdated)}</span>
            <span>•</span>
            <Link href="/en/editorial-policy" className="text-[#9e3c00] font-semibold hover:underline no-underline">
              Editorial Policy
            </Link>
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs">
            <a
              href={pinterestHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-white border border-orange-200 hover:border-orange-400 text-[#9e3c00] font-bold px-3.5 py-1.5 rounded-full no-underline"
            >
              📌 Save {rashi.sanskrit} Syllables Pin (1000×1500)
            </a>
          </div>
        </div>

        {/* About & Rashifal Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Description */}
          <div className="md:col-span-2 card p-6" style={{ animation: 'none' }}>
            <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">
              About {rashi.sanskrit} Rashi (राशि और नाम)
            </h2>
            <p className="text-[#4a2600] text-sm leading-relaxed mb-4">{content.description}</p>

            <div className="bg-orange-50/80 border border-orange-200 rounded-xl p-4 mb-4">
              <h3 className="font-extrabold text-[#9e3c00] text-sm uppercase tracking-wide mb-1">
                ✨ Traditional {rashi.sanskrit} Symbolism
              </h3>
              <p className="text-xs text-[#5a2200] leading-relaxed">
                {content.rashifalSummary}
              </p>
            </div>

            <h3 className="font-extrabold text-[#5a2200] mb-2 text-sm uppercase tracking-wide">Key Nakshatras</h3>
            <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
              {content.nakshatras.map((n, idx) => {
                const rawName = n.replace(/\s*\(.*\)/, '').trim();
                return (
                  <li key={n} className="inline-flex items-center">
                    <Link
                      href={`/en/nakshatra/${nakshatraToSlug(rawName)}`}
                      className="bg-orange-50 text-[#9e3c00] text-xs font-bold px-2.5 py-1.5 rounded-full border border-orange-100 hover:border-orange-300 hover:bg-orange-100 transition-colors no-underline inline-flex items-center min-h-[36px]"
                    >
                      <span aria-hidden="true">⭐</span>{' '}{n}
                    </Link>
                    {idx < content.nakshatras.length - 1 && <span className="sr-only">, </span>}
                  </li>
                );
              })}
            </ul>
          </div>
          {/* Traits */}
          <div className="card p-6" style={{ animation: 'none' }}>
            <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">Traditional Sign Motifs</h2>
            <ul className="space-y-2">
              {content.traits.map((t) => (
                <li key={t} className="flex items-start gap-2 text-sm text-[#4a2600]">
                  <span className="text-[#9e3c00] mt-0.5">✦</span> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Auspicious Syllables & Rashi by Name */}
        <div className="card p-6 mb-8" style={{ animation: 'none' }}>
          <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2">
            Traditional Starting Syllables (Rashi by Name / नाम से राशि)
          </h2>
          <p className="text-sm text-[#5a2200] mb-4">
            According to Vedic Jyotish tradition, names for <strong>{rashi.sanskrit} ({rashi.western})</strong> Moon sign children begin with one of these starting syllables ({boys.length} boy/unisex &amp; {girls.length} girl/unisex profiles listed below):
          </p>
          <ul className="flex flex-wrap gap-3 list-none p-0 m-0" aria-label={`Starting syllables for ${rashi.sanskrit} Rashi`}>
            {rashi.syllables.map((s, idx) => (
              <li key={s} className="inline-flex items-center">
                <span className="bg-gradient-to-br from-[#c84300] to-[#9e3500] text-white font-extrabold text-lg px-5 py-2 rounded-full shadow-sm">
                  {s}
                </span>
                {idx < rashi.syllables.length - 1 && <span className="sr-only">, </span>}
              </li>
            ))}
          </ul>
        </div>

        {/* Deep Content Article */}
        <div className="card p-8 mb-8" style={{ animation: 'none' }}>
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-4">
            Vedic Naming Tradition for {rashi.sanskrit} Rashi
          </h2>
          <article className="prose prose-orange max-w-none text-[#4a2600]" dangerouslySetInnerHTML={{ __html: article.longFormHtml }} />
        </div>

        {/* Interactive Names Directory with Search, Filters, Sorting & Pagination */}
        <div className="mb-12">
          <RashiNamesDirectory names={allNames} rashi={rashi} lang={lang} />
        </div>

        {/* FAQs */}
        <div className="mb-8">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {article.faqs.map((faq, idx) => (
              <div key={idx} className="card p-6" style={{ animation: 'none' }}>
                <h3 className="text-lg font-bold text-[#5a2200] mb-2">{faq.question}</h3>
                <p className="text-[#4a2600] text-sm">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center p-8 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100 mb-8">
          <h2 className="text-2xl font-extrabold text-[#9e3c00] mb-3">
            {lang === 'hi' ? 'निःशुल्क जन्म कुंडली और नाम जनरेटर' : 'Get a Free Baby Kundli & Name Report'}
          </h2>
          <p className="text-[#5a2200] mb-5 max-w-xl mx-auto text-sm">
            {lang === 'hi'
              ? 'जन्म तिथि और समय के अनुसार नक्षत्र पद, चंद्र राशि और नामाक्षर से नाम खोजें।'
              : 'Generate personalised names for your baby based on calculated Nakshatra Pada syllables and explore a free Kundli summary — no signup required.'}
          </p>
          <Link href={resolveIndexableNavHref('/name-starting-letter-by-dob-time', lang)} className="inline-block bg-gradient-to-br from-[#c84300] to-[#9e3500] text-white font-extrabold px-8 py-3 rounded-full hover:shadow-lg transition-all no-underline mr-4 mb-2">
            ✨ {lang === 'hi' ? 'नाम से राशि व अक्षर निकालें' : 'Calculate Letters by DOB'}
          </Link>
          <Link href={resolveIndexableNavHref('/rashi', lang)} className="inline-block border-2 border-[#9e3c00] text-[#9e3c00] font-extrabold px-6 py-3 rounded-full hover:bg-orange-50 transition-all no-underline">
            ← {lang === 'hi' ? 'सभी 12 राशियां' : 'All Rashis'}
          </Link>
        </div>

        {/* Other Rashis nav */}
        <div>
          <h3 className="font-extrabold text-[#9e3c00] text-lg mb-4">
            {lang === 'hi' ? 'अन्य राशियां देखें' : 'Explore Other Rashi Names'}
          </h3>
          <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
            {ALL_RASHIS.filter((r) => r !== slug).map((r, idx, arr) => {
              const rd = RASHI_DATA[r];
              return (
                <li key={r} className="inline-flex items-center">
                  <Link href={`/en/rashi/${r}`} className="flex items-center gap-1.5 bg-white border border-orange-200 rounded-full px-3 py-1.5 min-h-[40px] text-sm font-bold text-[#5a2200] hover:border-orange-400 hover:text-[#9e3c00] transition-all no-underline">
                    <span aria-hidden="true">{rd.emoji}</span>{' '}{rd.sanskrit}
                  </Link>
                  {idx < arr.length - 1 && <span className="sr-only">, </span>}
                </li>
              );
            })}
          </ul>
        </div>
      </main>
    </>
  );
}
