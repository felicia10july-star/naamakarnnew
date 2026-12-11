import Navbar from '@/components/Navbar';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NEW_POSTS } from '@/lib/blog-posts';
import { CANONICAL_HOST, ALL_LOCALES, INDEXABLE_LOCALES_BLOG, buildSeoRobotsAndAlternates } from '@/lib/seo/indexing';
import { AUTHORS, DEFAULT_AUTHOR_SLUG, REAL_CONTENT_DATES, formatReadableDate, getAuthorHref } from '@/lib/authors';

export const dynamicParams = true;

export async function generateStaticParams() {
  return INDEXABLE_LOCALES_BLOG.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  // Blog content is English-only. Non-en pages use noindex,follow + self canonical (no conflict).
  const seo = buildSeoRobotsAndAlternates('blog-index', lang, '/blog');
  return {
    title: 'Hindu Baby Name Blog | Vedic Naming Guides | Naamakaran',
    description:
      'Explore expert guides on Hindu baby naming, Nakshatra meanings, Namkaran Sanskar rituals, and Vedic astrology naming traditions.',
    robots: seo.robots,
    alternates: seo.alternates,
  };
}

const OLD_BLOG_POSTS = [
  { slug: 'namkaran-sanskar-guide', title: 'The Complete Guide to Namkaran Sanskar', excerpt: 'Understand the ancient Hindu naming ceremony — its rituals, timing, and cultural significance in modern families.', category: 'Culture' },
  { slug: 'nakshatras-namkaran', title: 'How Nakshatras Determine Your Baby\'s Name', excerpt: 'A deep dive into the 27 lunar mansions and how each Nakshatra Pada prescribes specific auspicious syllables.', category: 'Astrology' },
  { slug: 'numerology-baby-naming', title: 'Chaldean Numerology and Baby Names', excerpt: 'Learn how ancient Babylonian-Vedic numerology assigns vibrational energies to letters and why it matters for naming.', category: 'Numerology' },
  { slug: 'short-sanskrit-names-trend', title: 'Short Sanskrit Names: Why Modern Parents Love Them', excerpt: 'Names like Aarav, Veer, and Tara are trending globally. Discover why brevity and meaning go hand in hand.', category: 'Trends' },
  { slug: 'nature-inspired-names', title: 'Nature-Inspired Hindu Baby Names', excerpt: 'From rivers to celestial bodies, Hindu tradition offers a rich vocabulary of nature-connected names.', category: 'Inspiration' },
  { slug: 'nri-baby-names', title: 'Hindu Baby Names That Work Globally', excerpt: 'NRI families face a unique challenge: names that honour tradition but work in English-speaking environments.', category: 'Diaspora' },
];

const NEW_BLOG_POSTS_ARR = Object.entries(NEW_POSTS).map(([slug, post]) => ({
  slug,
  title: post.title,
  excerpt: post.intro.slice(0, 120) + '...',
  category: post.category
}));

const BLOG_POSTS = [...OLD_BLOG_POSTS, ...NEW_BLOG_POSTS_ARR];

export default async function BlogPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!(ALL_LOCALES as readonly string[]).includes(lang)) {
    notFound();
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `https://naamakaran.com/${lang}` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `https://naamakaran.com/${lang}/blog` }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-extrabold text-[#9e3c00] mb-3">Vedic Naming Blog</h1>
        <p className="text-[#5a2200] mb-3 text-base">Guides on Hindu baby naming, Nakshatras, Namkaran Sanskar, and cultural traditions.</p>
        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 mb-8">
          <span>
            By{' '}
            <Link href={getAuthorHref(AUTHORS[DEFAULT_AUTHOR_SLUG])} className="font-bold text-[#9e3c00] hover:underline no-underline">
              {AUTHORS[DEFAULT_AUTHOR_SLUG].name}
            </Link>
          </span>
          <span>•</span>
          <span>Last updated: {formatReadableDate(REAL_CONTENT_DATES.hubs.blogIndex)}</span>
          <span>•</span>
          <Link href="/en/editorial-policy" className="text-[#9e3c00] font-semibold hover:underline no-underline">
            Editorial Policy
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {BLOG_POSTS.map((post) => (
            <Link href={`/en/blog/${post.slug}`} key={post.slug} className="no-underline">
              <article className="card hover:shadow-xl transition-all duration-300 cursor-pointer h-full" style={{ animation: 'none' }}>
                <span className="inline-block bg-orange-100 text-[#9e3c00] text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3">
                  {post.category}
                </span>
                <h2 className="text-lg font-extrabold text-[#3d0c02] mb-2 leading-snug">{post.title}</h2>
                <p className="text-sm text-[#5a2200] leading-relaxed mb-4">{post.excerpt}</p>
                <span className="inline-block text-sm font-bold text-[#9e3c00] hover:underline no-underline">
                  Read More →
                </span>
              </article>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
