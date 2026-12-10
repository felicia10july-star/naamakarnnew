import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { AUTHORS, getAuthorBySlug } from '@/lib/authors';
import { CANONICAL_HOST, ALL_LOCALES } from '@/lib/seo/indexing';
import { NEW_POSTS } from '@/lib/blog-posts';

interface Props {
  params: Promise<{
    lang: string;
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const params: { lang: string; slug: string }[] = [];
  for (const lang of ALL_LOCALES) {
    for (const slug of Object.keys(AUTHORS)) {
      params.push({ lang, slug });
    }
  }
  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const author = getAuthorBySlug(slug);
  if (!author) return {};

  const url = `${CANONICAL_HOST}/${lang}/authors/${slug}`;
  // Per editorial rule: pages with TODO bio/credentials stay noindex until filled and bioReviewed === true
  const indexable = lang === 'en' && author.bioReviewed === true;

  return {
    title: `${author.name} — Author & Editorial Profile | Naamakaran`,
    description: `${author.name} (${author.role}) at Naamakaran. View editorial standards, focus areas, and Vedic baby naming guides.`,
    robots: indexable ? 'index,follow' : 'noindex,follow',
    alternates: indexable
      ? {
          canonical: url,
          languages: {
            'x-default': `${CANONICAL_HOST}/en/authors/${slug}`,
            en: `${CANONICAL_HOST}/en/authors/${slug}`,
          },
        }
      : {
          canonical: url,
        },
  };
}

export default async function AuthorProfilePage({ params }: Props) {
  const { lang, slug } = await params;
  const author = getAuthorBySlug(slug);
  if (!author) notFound();

  const selfUrl = `${CANONICAL_HOST}/${lang}/authors/${slug}`;
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: author.name,
    jobTitle: author.role,
    url: selfUrl,
    worksFor: {
      '@type': 'Organization',
      name: 'Naamakaran',
      url: CANONICAL_HOST,
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_HOST}/${lang}` },
      { '@type': 'ListItem', position: 2, name: 'About', item: `${CANONICAL_HOST}/${lang}/about` },
      { '@type': 'ListItem', position: 3, name: author.name, item: selfUrl },
    ],
  };

  const samplePosts = Object.entries(NEW_POSTS).slice(0, 6);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <nav className="text-sm text-gray-500 mb-6 flex items-center gap-2">
          <Link href={`/${lang}`} className="hover:text-[#ff9933] no-underline">Home</Link>
          <span>/</span>
          <Link href={`/${lang}/about`} className="hover:text-[#ff9933] no-underline">About</Link>
          <span>/</span>
          <span className="text-[#cc5200] font-bold">{author.name}</span>
        </nav>

        <div className="card p-8 mb-8 border-t-4 border-[#ff9933]">
          <h1 className="text-3xl font-extrabold text-[#cc5200] mb-1">{author.name}</h1>
          <p className="text-sm font-bold text-[#ff9933] mb-6">{author.role}</p>

          <div className="bg-orange-50/70 border border-orange-200 rounded-xl p-5 mb-6">
            <h2 className="text-lg font-extrabold text-[#5a2200] mb-2">Biography</h2>
            {author.bio ? (
              <p className="text-sm text-[#4a2600] leading-relaxed">{author.bio}</p>
            ) : (
              <p className="text-sm text-amber-800 italic">
                {/* TODO: Supply verified biography for author */}
                TODO: Add verified author biography and background details before setting <code>bioReviewed: true</code> in <code>src/lib/authors.ts</code>.
              </p>
            )}
          </div>

          <div className="bg-white border border-orange-100 rounded-xl p-5 mb-6">
            <h2 className="text-lg font-extrabold text-[#5a2200] mb-2">Credentials &amp; Qualifications</h2>
            {author.credentials ? (
              <p className="text-sm text-[#4a2600] leading-relaxed">{author.credentials}</p>
            ) : (
              <p className="text-sm text-amber-800 italic">
                {/* TODO: Supply verified credentials for author */}
                TODO: Add verified academic, Jyotish, or technical credentials before indexing this profile page.
              </p>
            )}
          </div>

          <div className="mb-6">
            <h2 className="text-lg font-extrabold text-[#5a2200] mb-2">Editorial Focus</h2>
            <ul className="space-y-1.5 text-sm text-[#4a2600] list-disc pl-5">
              {author.editorialFocus.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-orange-100 flex flex-wrap gap-4 text-sm font-bold">
            <Link href="/en/editorial-policy" className="text-[#ff9933] hover:underline no-underline">
              Editorial Policy
            </Link>
            <Link href="/en/about" className="text-[#ff9933] hover:underline no-underline">
              About Naamakaran
            </Link>
            <a href={`mailto:${author.contactEmail}`} className="text-[#cc5200] hover:underline no-underline">
              Report an Error ({author.contactEmail})
            </a>
          </div>
        </div>

        <section className="card p-6">
          <h2 className="text-xl font-extrabold text-[#cc5200] mb-4">Published Vedic Naming Guides</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {samplePosts.map(([postSlug, post]) => (
              <Link
                key={postSlug}
                href={`/en/blog/${postSlug}`}
                className="bg-orange-50/50 border border-orange-100 rounded-xl p-4 hover:border-orange-300 no-underline"
              >
                <span className="text-[11px] font-bold text-[#ff9933] uppercase block mb-1">{post.category}</span>
                <span className="font-bold text-sm text-[#5a2200] block">{post.title}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
