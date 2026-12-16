/**
 * Sitemap generation for naamakaran.com
 *
 * Splits into typed sitemaps via Next.js generateSitemaps():
 *   1. core       -> /sitemap/core.xml
 *   2. rashi      -> /sitemap/rashi.xml
 *   3. nakshatra  -> /sitemap/nakshatra.xml
 *   4. names      -> /sitemap/names.xml (English allowlisted names + hubs)
 *   5. names-hi   -> /sitemap/names-hi.xml (only emitted when >= 1 hi name has translationReviewed=true)
 *   6. names-mr   -> /sitemap/names-mr.xml (only emitted when >= 1 mr name has translationReviewed=true)
 *   7. blog       -> /sitemap/blog.xml
 *
 * Derived strictly from central indexability policy in src/lib/seo/indexing.ts.
 */

import { MetadataRoute } from 'next';
import { RASHI_DATA, NAKSHATRA_DATA, nakshatraToSlug } from '@/lib/astro';
import { NEW_POSTS } from '@/lib/blog-posts';
import { NAMES_DB } from '@/lib/names-db';
import {
  CANONICAL_HOST,
  isNameIndexable,
  isNameLocaleIndexable,
  isLetterIndexable,
  isLongtailPadaIndexable,
  isLongtailRashiGenderIndexable,
  getAllNakshatraPadaKeys,
  LASTMOD,
  INDEXABLE_LOCALES_HOME,
  INDEXABLE_LOCALES_DOB_LETTERS,
  INDEXABLE_LOCALES_COMBINE_NAMES,
  INDEXABLE_LOCALES_KUNDLI,
  INDEXABLE_LOCALES_LEGAL,
  INDEXABLE_LOCALES_RASHI_HUB,
  INDEXABLE_LOCALES_RASHI_DETAIL,
  INDEXABLE_LOCALES_NAKSHATRA,
  INDEXABLE_LOCALES_NAMES_HUB,
} from '@/lib/seo/indexing';

const OLD_BLOG_SLUGS = [
  'namkaran-sanskar-guide',
  'nakshatras-namkaran',
  'numerology-baby-naming',
  'short-sanskrit-names-trend',
  'nature-inspired-names',
  'nri-baby-names',
];

const VALID_LETTERS = [
  'a', 'b', 'c', 'd', 'e', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'r', 's', 't', 'u', 'v', 'y', 'z',
];

export type SitemapId = 'core' | 'rashi' | 'nakshatra' | 'names' | 'names-hi' | 'names-mr' | 'longtail' | 'blog';

export async function generateSitemaps(): Promise<{ id: SitemapId }[]> {
  const sitemaps: { id: SitemapId }[] = [
    { id: 'core' },
    { id: 'rashi' },
    { id: 'nakshatra' },
    { id: 'names' },
  ];

  if (NAMES_DB.some((n) => isNameLocaleIndexable(n.id, 'hi'))) {
    sitemaps.push({ id: 'names-hi' });
  }
  if (NAMES_DB.some((n) => isNameLocaleIndexable(n.id, 'mr'))) {
    sitemaps.push({ id: 'names-mr' });
  }

  const hasLongtailPadas = getAllNakshatraPadaKeys().some(({ slug, pada }) =>
    isLongtailPadaIndexable(slug, pada, 'en')
  );
  const hasLongtailGender = Object.keys(RASHI_DATA).some((slug) =>
    isLongtailRashiGenderIndexable(slug, 'baby-boy', 'en') ||
    isLongtailRashiGenderIndexable(slug, 'baby-girl', 'en')
  );
  if (hasLongtailPadas || hasLongtailGender) {
    sitemaps.push({ id: 'longtail' });
  }

  sitemaps.push({ id: 'blog' });
  return sitemaps;
}

function entry(
  path: string,
  lastmod: string,
  priority: number,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] = 'monthly',
): MetadataRoute.Sitemap[number] {
  const url = `${CANONICAL_HOST}${path.replace(/\/+$/, '')}`;
  return { url, lastModified: lastmod, changeFrequency, priority };
}

export default function sitemap({ id }: { id: SitemapId }): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  // ── CORE: homepage + translated tools + legal ─────────────────────────────
  if (id === 'core') {
    for (const locale of INDEXABLE_LOCALES_HOME) {
      entries.push(entry(`/${locale}`, LASTMOD.home, 1.0, 'weekly'));
    }

    for (const locale of INDEXABLE_LOCALES_DOB_LETTERS) {
      entries.push(entry(`/${locale}/name-starting-letter-by-dob-time`, LASTMOD.tools, 0.9, 'monthly'));
    }
    for (const locale of INDEXABLE_LOCALES_COMBINE_NAMES) {
      entries.push(entry(`/${locale}/combine-parents-names`, LASTMOD.tools, 0.9, 'monthly'));
    }
    for (const locale of INDEXABLE_LOCALES_KUNDLI) {
      entries.push(entry(`/${locale}/kundli`, LASTMOD.tools, 0.9, 'monthly'));
    }

    const legalPaths = ['/milan', '/tools', '/methodology', '/press', '/about', '/contact', '/editorial-policy', '/privacy', '/terms'];
    for (const path of legalPaths) {
      for (const locale of INDEXABLE_LOCALES_LEGAL) {
        entries.push(entry(`/${locale}${path}`, LASTMOD.legal, 0.5, 'yearly'));
      }
    }
  }

  // ── RASHI: hub (en, hi) + 12 rashi detail pages (en only) ─────────────────
  if (id === 'rashi') {
    for (const locale of INDEXABLE_LOCALES_RASHI_HUB) {
      entries.push(entry(`/${locale}/rashi`, LASTMOD.rashi, 0.9, 'monthly'));
    }
    for (const slug of Object.keys(RASHI_DATA)) {
      for (const locale of INDEXABLE_LOCALES_RASHI_DETAIL) {
        entries.push(entry(`/${locale}/rashi/${slug}`, LASTMOD.rashi, 0.85, 'monthly'));
      }
    }
  }

  // ── NAKSHATRA: hub + 27 nakshatra detail pages (en only) ──────────────────
  if (id === 'nakshatra') {
    for (const locale of INDEXABLE_LOCALES_NAKSHATRA) {
      entries.push(entry(`/${locale}/nakshatra`, LASTMOD.rashi, 0.9, 'monthly'));
    }
    for (const nak of NAKSHATRA_DATA) {
      const slug = nakshatraToSlug(nak.name);
      for (const locale of INDEXABLE_LOCALES_NAKSHATRA) {
        entries.push(entry(`/${locale}/nakshatra/${slug}`, LASTMOD.rashi, 0.85, 'monthly'));
      }
    }
  }

  // ── NAMES (English): A-Z hub + letter pages + allowlisted name details ────
  if (id === 'names') {
    for (const locale of INDEXABLE_LOCALES_NAMES_HUB) {
      entries.push(entry(`/${locale}/names`, LASTMOD.names, 0.85, 'weekly'));
    }
    for (const letter of VALID_LETTERS) {
      for (const locale of INDEXABLE_LOCALES_NAMES_HUB) {
        if (isLetterIndexable(letter, locale)) {
          entries.push(entry(`/${locale}/names/starting-with/${letter}`, LASTMOD.names, 0.8, 'monthly'));
        }
      }
    }
    for (const name of NAMES_DB) {
      if (isNameIndexable(name.id)) {
        entries.push(entry(`/en/name/${name.id}`, LASTMOD.names, 0.7, 'monthly'));
      }
    }
  }

  // ── NAMES-HI / NAMES-MR (Human-reviewed localized name details only) ──────
  if (id === 'names-hi' || id === 'names-mr') {
    const targetLocale = id === 'names-hi' ? 'hi' : 'mr';
    for (const name of NAMES_DB) {
      if (isNameLocaleIndexable(name.id, targetLocale)) {
        entries.push(entry(`/${targetLocale}/name/${name.id}`, LASTMOD.names, 0.7, 'monthly'));
      }
    }
  }

  // ── LONGTAIL: English-only Pada & Rashi-Gender once human/data reviewed ────
  if (id === 'longtail') {
    for (const { slug, pada } of getAllNakshatraPadaKeys()) {
      if (isLongtailPadaIndexable(slug, pada, 'en')) {
        entries.push(entry(`/en/nakshatra/${slug}/${pada}`, LASTMOD.rashi, 0.7, 'monthly'));
      }
    }
    for (const slug of Object.keys(RASHI_DATA)) {
      for (const gender of ['baby-boy', 'baby-girl']) {
        if (isLongtailRashiGenderIndexable(slug, gender, 'en')) {
          entries.push(entry(`/en/rashi/${slug}/${gender}`, LASTMOD.rashi, 0.75, 'monthly'));
        }
      }
    }
  }

  // ── BLOG: en-only ───────────────────────────────────────────────────────────
  if (id === 'blog') {
    entries.push(entry('/en/blog', LASTMOD.blog, 0.8, 'weekly'));
    const allSlugs = [...OLD_BLOG_SLUGS, ...Object.keys(NEW_POSTS)];
    for (const slug of allSlugs) {
      entries.push(entry(`/en/blog/${slug}`, LASTMOD.blog, 0.75, 'monthly'));
    }
  }

  // Invariant validation
  for (const e of entries) {
    if (e.url.endsWith('/') && e.url !== `${CANONICAL_HOST}/`) {
      throw new Error(`[sitemap] Trailing slash detected: ${e.url}`);
    }
    if (!e.url.startsWith('https://')) {
      throw new Error(`[sitemap] Non-https URL detected: ${e.url}`);
    }
  }

  return entries;
}
