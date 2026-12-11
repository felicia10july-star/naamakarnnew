import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ALL_BLOG_POSTS } from '@/lib/blog-posts';
import ParentingResourcesSection from '@/components/ParentingResourcesSection';
import JsonLdSchema, { buildBreadcrumbSchema } from '@/components/seo/JsonLdSchema';
import { CANONICAL_HOST, INDEXABLE_LOCALES_BLOG, buildSeoRobotsAndAlternates, isNameIndexable } from '@/lib/seo/indexing';
import { getBlogDatesAndAuthor, formatReadableDate, getAuthorHref } from '@/lib/authors';
import { NAMES_DB, type NameRecord } from '@/lib/names-db';

const POSTS = ALL_BLOG_POSTS;
const locales = ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'bn', 'gu', 'pa', 'mr'];

export const dynamicParams = true;

export async function generateStaticParams() {
  const params: { lang: string; slug: string }[] = [];
  INDEXABLE_LOCALES_BLOG.forEach((lang) => {
    Object.keys(POSTS).forEach((slug) => {
      params.push({ lang, slug });
    });
  });
  return params;
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!locales.includes(lang)) return {};
  const post = POSTS[slug];
  if (!post) return {};

  // Blog posts are English-only. Non-en pages use noindex,follow + self canonical (no noindex+canonical conflict).
  const seo = buildSeoRobotsAndAlternates('blog-post', lang, `/blog/${slug}`);
  const selfUrl = `${CANONICAL_HOST}/${lang}/blog/${slug}`;
  const { published, modified, author } = getBlogDatesAndAuthor(slug);

  return {
    title: `${post.title} | Naamakaran Blog`,
    description: post.intro.slice(0, 160),
    robots: seo.robots,
    alternates: seo.alternates,
    openGraph: {
      title: post.title,
      description: post.intro.slice(0, 160),
      url: selfUrl,
      type: 'article',
      publishedTime: published,
      modifiedTime: modified,
      authors: [author.name],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.intro.slice(0, 160),
    }
  };
}

function getMatchedAndRelatedIndexableNames(
  post: { title: string; intro: string; sections: { heading: string; body: string }[] },
  limit = 6
): { matched: NameRecord[]; related: NameRecord[] } {
  const indexable = NAMES_DB.filter((n) => isNameIndexable(n.id));
  const corpus = `${post.title} ${post.intro} ${post.sections.map((s) => `${s.heading} ${s.body}`).join(' ')}`;

  const matched: NameRecord[] = [];
  const seenLatin = new Set<string>();

  for (const name of indexable) {
    const key = name.name_latin.toLowerCase();
    if (seenLatin.has(key)) continue;
    const escaped = name.name_latin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(corpus)) {
      matched.push(name);
      seenLatin.add(key);
    }
  }

  const related = [...matched];
  for (const name of indexable) {
    if (related.length >= limit) break;
    const key = name.name_latin.toLowerCase();
    if (seenLatin.has(key)) continue;
    related.push(name);
    seenLatin.add(key);
  }

  return { matched, related: related.slice(0, limit) };
}

function TableOfContents({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav
      aria-label="Table of Contents"
      className="mb-8 rounded-2xl border border-orange-200 bg-orange-50/50 p-5"
    >
      <p className="text-xs font-extrabold uppercase tracking-wider text-[#9e3c00] mb-2">
        In This Guide
      </p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="text-[#4a2600] hover:text-[#9e3c00] font-semibold no-underline hover:underline"
            >
              → {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function TodoNotice({ text }: { text: string }) {
  return (
    <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
      <span className="uppercase tracking-wide font-extrabold mr-1.5">Editorial Note:</span>
      {text}
    </div>
  );
}

function HubLinksBar() {
  return (
    <div className="mt-5 flex flex-wrap gap-2.5">
      <Link
        href="/en/rashi"
        className="inline-block rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 text-xs font-bold text-[#9e3c00] hover:bg-orange-100 no-underline"
      >
        Explore All 12 Rashis →
      </Link>
      <Link
        href="/en/nakshatra"
        className="inline-block rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 text-xs font-bold text-[#9e3c00] hover:bg-orange-100 no-underline"
      >
        Explore All 27 Nakshatras →
      </Link>
      <Link
        href="/en/names"
        className="inline-block rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 text-xs font-bold text-[#9e3c00] hover:bg-orange-100 no-underline"
      >
        Browse A–Z Baby Names →
      </Link>
    </div>
  );
}

function CuratedGenderNamePills({ names, gender }: { names: NameRecord[]; gender: 'Boy' | 'Girl' }) {
  const filtered = names.filter((n) => n.gender === gender);
  if (filtered.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {filtered.map((n) => (
        <Link
          key={n.id}
          href={`/en/name/${n.id}`}
          className="inline-block rounded-full border border-orange-200 bg-white px-3.5 py-1 text-xs font-bold text-[#9e3c00] hover:border-orange-400 hover:bg-orange-50 no-underline"
        >
          {n.name_latin} →
        </Link>
      ))}
    </div>
  );
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string, lang: string }> }) {
  const { slug, lang } = await params;
  if (!locales.includes(lang)) notFound();
  const post = POSTS[slug];
  if (!post) notFound();

  const otherPosts = Object.entries(POSTS).filter(([s]) => s !== slug).slice(0, 3);
  const { matched: matchedIndexableNames, related: relatedNames } = getMatchedAndRelatedIndexableNames(post, 6);
  const nriReviewedPicks = slug === 'nri-baby-names'
    ? NAMES_DB.filter(
        (n) => isNameIndexable(n.id) && (n.nriFriendly === true || n.nri_friendliness === 'Excellent')
      ).slice(0, 6)
    : [];
  const url = `${CANONICAL_HOST}/${lang}/blog/${slug}`;
  const { published, modified, author } = getBlogDatesAndAuthor(slug);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.intro.slice(0, 160),
    image: `${CANONICAL_HOST}/favicon.ico`,
    author: {
      '@type': 'Person',
      name: author.name,
      url: `${CANONICAL_HOST}/en/authors/${author.slug}`
    },
    publisher: {
      '@type': 'Organization',
      name: 'Naamakaran',
      url: CANONICAL_HOST,
      logo: {
        '@type': 'ImageObject',
        url: `${CANONICAL_HOST}/favicon.ico`
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url
    },
    inLanguage: lang,
    datePublished: published,
    dateModified: modified
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: `${CANONICAL_HOST}/${lang}` },
    { name: 'Blog', url: `${CANONICAL_HOST}/${lang}/blog` },
    { name: post.title, url }
  ]);

  return (
    <>
      <JsonLdSchema schema={[breadcrumbSchema, articleSchema]} />
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-600 mb-6">
          <Link href="/en" className="hover:text-[#9e3c00] no-underline">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/en/blog" className="hover:text-[#9e3c00] no-underline">Blog</Link>
          <span className="mx-2">/</span>
          <span className="text-[#9e3c00] font-bold">{post.category}</span>
        </nav>

        {/* Article Header */}
        <header className="mb-8">
          <span className="inline-block bg-orange-100 text-[#9e3c00] text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-4">
            {post.category}
          </span>
          <h1 className="text-3xl font-extrabold text-[#3d0c02] leading-tight mb-4">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
            <span>🕐 {post.readTime}</span>
            <span>•</span>
            <span>
              By{' '}
              <Link href={getAuthorHref(author)} className="font-bold text-[#9e3c00] hover:underline no-underline">
                {author.name}
              </Link>
            </span>
            <span>•</span>
            <span>Last updated: {formatReadableDate(modified)}</span>
            <span>•</span>
            <Link href="/en/editorial-policy" className="text-[#9e3c00] font-semibold hover:underline no-underline">
              Editorial Policy
            </Link>
          </div>
        </header>

        {/* Intro */}
        <p className="text-lg text-[#4a2600] leading-relaxed mb-8 p-5 bg-orange-50 rounded-xl border-l-4 border-[#ff9933]">
          {post.intro}
        </p>

        {/* Sections */}
        {slug === 'namkaran-sanskar-guide' ? (
          <>
            <TableOfContents
              items={[
                { id: 'what-is-it', label: 'What is Namkaran Sanskar?' },
                { id: 'when-held', label: 'When is Namkaran Sanskar Held?' },
                { id: 'step-by-step-ritual', label: 'Step-by-Step Ritual' },
                { id: 'items-needed', label: 'Items Needed for the Ceremony' },
                { id: 'rashi-nakshatra-selection', label: 'Name Selection by Rashi and Nakshatra' },
                { id: 'faq', label: 'Frequently Asked Questions' },
              ]}
            />
            <article className="space-y-8">
              <section id="what-is-it" className="scroll-mt-20">
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">What is Namkaran Sanskar?</h2>
                <p className="text-[#4a2600] text-base leading-relaxed">{post.sections[0]?.body}</p>
              </section>

              <section id="when-held" className="scroll-mt-20">
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">When is Namkaran Sanskar Held?</h2>
                <p className="text-[#4a2600] text-base leading-relaxed">{post.sections[1]?.body}</p>
                {/* TODO: add muhurat/date guidance */}
                <TodoNotice text="TODO: add muhurat/date guidance" />
              </section>

              <section id="step-by-step-ritual" className="scroll-mt-20">
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">Step-by-Step Ritual</h2>
                <p className="text-[#4a2600] text-base leading-relaxed mb-3">{post.sections[2]?.body}</p>
                <p className="text-[#4a2600] text-base leading-relaxed">{post.sections[3]?.body}</p>
              </section>

              <section id="items-needed" className="scroll-mt-20">
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">Items Needed for the Ceremony</h2>
                <p className="text-[#4a2600] text-base leading-relaxed">
                  As outlined in the ceremony steps above, the ceremony begins by cleansing the home, preparing a sacred space (mandap), and performing a Havan (fire ritual).
                </p>
                {/* TODO: verify & add ceremony items (samagri) checklist */}
                <TodoNotice text="TODO: verify & add ceremony items (samagri) checklist" />
              </section>

              <section id="rashi-nakshatra-selection" className="scroll-mt-20">
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-3">Name Selection by Rashi and Nakshatra</h2>
                <p className="text-[#4a2600] text-base leading-relaxed mb-3">{post.sections[4]?.body}</p>
                <p className="text-[#4a2600] text-base leading-relaxed">{post.sections[5]?.body}</p>
                <HubLinksBar />
              </section>

              <section id="faq" className="scroll-mt-20">
                <h2 className="text-xl font-extrabold text-[#9e3c00] mb-4">Frequently Asked Questions</h2>
                <div className="space-y-3">
                  {[
                    { q: 'What does Namkaran Sanskar mean?', a: post.sections[0]?.body },
                    { q: 'When is Namkaran Sanskar traditionally performed?', a: post.sections[1]?.body },
                    { q: 'How does a Jyotishi determine the starting syllable?', a: post.sections[2]?.body },
                    { q: 'How does Namkaran vary across Indian regions?', a: post.sections[5]?.body },
                  ].map((item) => (
                    <details key={item.q} className="group bg-orange-50/60 border border-orange-100 rounded-xl overflow-hidden">
                      <summary className="flex justify-between items-center px-5 py-3.5 cursor-pointer font-semibold text-[#5a2200] list-none">
                        <h3 className="m-0 font-semibold text-sm text-[#5a2200]">{item.q}</h3>
                        <span className="text-[#9e3c00] text-lg">+</span>
                      </summary>
                      <div className="px-5 py-3.5 text-sm text-[#4a2600] leading-relaxed border-t border-orange-100">
                        {item.a}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            </article>
          </>
        ) : slug === 'nri-baby-names' ? (
          <>
            <TableOfContents
              items={[
                { id: 'nri-naming-dilemma', label: 'The NRI Naming Dilemma' },
                { id: 'three-rules-global-names', label: 'The Three Rules of Global Sanskrit Names' },
                { id: 'curated-boy-names', label: 'Top Globally Compatible Boy Names' },
                { id: 'curated-girl-names', label: 'Top Globally Compatible Girl Names' },
                { id: 'pronunciation-friendly-names', label: 'Pronunciation-Friendly Names & Balance' },
              ]}
            />
            <article className="space-y-8">
              <section id="nri-naming-dilemma" className="scroll-mt-20">
                <h2 className="text-xl font-extrabold text-[#cc5200] mb-3">{post.sections[0]?.heading}</h2>
                <p className="text-[#4a2600] text-base leading-relaxed">{post.sections[0]?.body}</p>
              </section>

              <section id="three-rules-global-names" className="scroll-mt-20">
                <h2 className="text-xl font-extrabold text-[#cc5200] mb-3">{post.sections[1]?.heading}</h2>
                <p className="text-[#4a2600] text-base leading-relaxed">{post.sections[1]?.body}</p>
              </section>

              <section id="curated-boy-names" className="scroll-mt-20">
                <h2 className="text-xl font-extrabold text-[#cc5200] mb-3">{post.sections[2]?.heading}</h2>
                <p className="text-[#4a2600] text-base leading-relaxed mb-3">{post.sections[2]?.body}</p>
                <CuratedGenderNamePills names={matchedIndexableNames} gender="Boy" />
              </section>

              <section id="curated-girl-names" className="scroll-mt-20">
                <h2 className="text-xl font-extrabold text-[#cc5200] mb-3">{post.sections[3]?.heading}</h2>
                <p className="text-[#4a2600] text-base leading-relaxed mb-3">{post.sections[3]?.body}</p>
                <CuratedGenderNamePills names={matchedIndexableNames} gender="Girl" />
              </section>

              <section id="pronunciation-friendly-names" className="scroll-mt-20">
                <h2 className="text-xl font-extrabold text-[#cc5200] mb-3">{post.sections[4]?.heading}</h2>
                <p className="text-[#4a2600] text-base leading-relaxed">{post.sections[4]?.body}</p>
                {nriReviewedPicks.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {nriReviewedPicks.map((n) => (
                      <Link
                        key={n.id}
                        href={`/en/name/${n.id}`}
                        className="rounded-xl border border-orange-200 bg-orange-50/50 hover:bg-orange-50 p-3.5 no-underline transition-colors block"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-extrabold text-sm text-[#9e3c00]">
                            {n.name_latin} ({n.name_native})
                          </span>
                          <span className="text-[11px] font-bold text-gray-600">{n.gender}</span>
                        </div>
                        {n.pronunciation && (
                          <p className="text-xs text-gray-600 mt-1 mb-0">
                            Pronunciation: <span className="font-semibold">{n.pronunciation}</span>
                          </p>
                        )}
                        <p className="text-xs text-[#4a2600] mt-1 mb-0 line-clamp-2">{n.meaning}</p>
                      </Link>
                    ))}
                  </div>
                )}
                <HubLinksBar />
              </section>
            </article>
          </>
        ) : (
          <article className="space-y-8">
            {post.sections.map((s) => (
              <section key={s.heading}>
                <h2 className="text-xl font-extrabold text-[#cc5200] mb-3">{s.heading}</h2>
                <p className="text-[#4a2600] text-base leading-relaxed">{s.body}</p>
              </section>
            ))}
          </article>
        )}

        {/* CTA */}
        <div className="mt-12 p-6 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-100 text-center">
          <h2 className="text-xl font-extrabold text-[#9e3c00] mb-2">Find the Perfect Name</h2>
          <p className="text-[#5a2200] text-sm mb-4">Use our free Vedic name generator to find names aligned to your baby&apos;s Rashi and Nakshatra.</p>
          <Link href="/en" className="inline-block bg-gradient-to-br from-[#c84300] to-[#9e3500] text-white font-extrabold px-8 py-3 rounded-full no-underline hover:shadow-lg transition-all">
            ✨ Generate Names Free
          </Link>
        </div>

        {/* Related Baby Names (Curated & Indexable) */}
        {relatedNames.length > 0 && (
          <section className="mt-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-xl font-extrabold text-[#9e3c00]">
                  Related Baby Names (Curated &amp; Indexable)
                </h2>
                <p className="text-xs text-gray-600">
                  Scripture-verified names from the Naamakaran database
                </p>
              </div>
              <Link href="/en/names" className="text-xs font-bold text-[#9e3c00] hover:underline no-underline">
                Browse All Names →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {relatedNames.map((n) => (
                <Link
                  key={n.id}
                  href={`/en/name/${n.id}`}
                  className="bg-white border border-orange-100 hover:border-orange-300 rounded-xl p-4 shadow-2xs hover:shadow-md transition-all no-underline flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 mb-1">
                      <span className="font-extrabold text-base text-[#9e3c00]">{n.name_latin}</span>
                      <span className="text-[11px] font-bold text-gray-600 uppercase">{n.gender}</span>
                    </div>
                    <p className="text-xs text-[#4a2600] line-clamp-2 mb-2">{n.meaning}</p>
                  </div>
                  <div className="text-[11px] font-semibold text-gray-600 pt-2 border-t border-orange-50 capitalize">
                    Rashi: {n.rashi}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Recommended Parenting Resources & Trusted Baby Brands */}
        <ParentingResourcesSection />

        {/* Related Posts */}
        {otherPosts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-extrabold text-[#9e3c00] mb-5">Related Articles</h2>
            <div className="grid grid-cols-1 gap-4">
              {otherPosts.map(([s, p]) => (
                <Link key={s} href={`/en/blog/${s}`} className="card p-4 no-underline flex items-start gap-4" style={{ animation: 'none' }}>
                  <span className="inline-block bg-orange-100 text-[#9e3c00] text-xs font-bold uppercase px-2 py-1 rounded-full whitespace-nowrap">{p.category}</span>
                  <div>
                    <p className="font-extrabold text-[#3d0c02] text-sm leading-snug">{p.title}</p>
                    <p className="text-xs text-gray-600 mt-1">{p.readTime}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 pt-5 border-t border-orange-100">
          <Link href="/en/blog" className="text-[#9e3c00] font-bold hover:underline no-underline text-sm">← Back to Blog</Link>
        </div>
      </main>
    </>
  );
}
