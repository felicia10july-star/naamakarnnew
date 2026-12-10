export interface AuthorProfile {
  slug: string;
  name: string;
  role: string;
  /** Set to true once human editor fills verified bio and credentials */
  bioReviewed: boolean;
  bio?: string;
  credentials?: string;
  editorialFocus: string[];
  contactEmail: string;
}

export const AUTHORS: Record<string, AuthorProfile> = {
  'naamakaran-editorial': {
    slug: 'naamakaran-editorial',
    name: 'Naamakaran Editorial Team',
    role: 'Vedic Naming & Sanskrit Reference Desk',
    bioReviewed: false,
    editorialFocus: [
      'Hindu baby name meanings & Sanskrit etymology cross-referencing',
      'Vedic Rashi (Moon Sign) and 27 Nakshatra syllable alignment',
      'Namkaran Sanskar cultural guides and terminology verification',
    ],
    contactEmail: 'contact@naamakaran.com',
  },
  'rahul-jha': {
    slug: 'rahul-jha',
    name: 'Rahul Jha',
    role: 'Founder & Computational Astronomy Lead',
    bioReviewed: false,
    editorialFocus: [
      'Sidereal Lahiri Ayanamsa & Meeus lunar longitude ephemeris',
      'Structured Sanskrit name dataset architecture and schema validation',
    ],
    contactEmail: 'contact@naamakaran.com',
  },
};

export const DEFAULT_AUTHOR_SLUG = 'naamakaran-editorial';

export function getAuthorBySlug(slug: string): AuthorProfile | undefined {
  return AUTHORS[slug];
}

export function getAuthorHref(author: AuthorProfile): string {
  return author.bioReviewed === true ? `/en/authors/${author.slug}` : '/en/about';
}

/**
 * Real static publication / modification dates (never build-time timestamps).
 */
export const REAL_CONTENT_DATES = {
  hubs: {
    home: '2026-12-05',
    rashiHub: '2026-12-05',
    rashiDetail: '2026-12-05',
    nakshatraHub: '2026-12-05',
    nakshatraDetail: '2026-12-05',
    namesHub: '2026-12-05',
    namesLetter: '2026-12-05',
    nameDetail: '2026-12-05',
    blogIndex: '2026-12-05',
    tools: '2026-12-05',
    methodology: '2026-12-05',
    press: '2026-12-05',
    about: '2026-12-05',
    editorialPolicy: '2026-12-05',
    legal: '2026-12-05',
  },
  blogPosts: {
    'namkaran-sanskar-guide': { published: '2025-01-01', modified: '2026-12-05', authorSlug: 'naamakaran-editorial' },
    'nakshatras-namkaran': { published: '2025-01-01', modified: '2026-09-01', authorSlug: 'naamakaran-editorial' },
    'numerology-baby-naming': { published: '2025-01-01', modified: '2026-09-01', authorSlug: 'naamakaran-editorial' },
    'short-sanskrit-names-trend': { published: '2025-01-01', modified: '2026-09-01', authorSlug: 'naamakaran-editorial' },
    'nature-inspired-names': { published: '2025-01-01', modified: '2026-09-01', authorSlug: 'naamakaran-editorial' },
    'nri-baby-names': { published: '2025-01-01', modified: '2026-12-05', authorSlug: 'naamakaran-editorial' },
  } as Record<string, { published: string; modified: string; authorSlug: string }>,
} as const;

export function getBlogDatesAndAuthor(slug: string) {
  const entry = REAL_CONTENT_DATES.blogPosts[slug] ?? {
    published: '2026-08-26',
    modified: '2026-09-01',
    authorSlug: DEFAULT_AUTHOR_SLUG,
  };
  const author = AUTHORS[entry.authorSlug] ?? AUTHORS[DEFAULT_AUTHOR_SLUG];
  return { ...entry, author };
}

export function formatReadableDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  if (!y || !m || !d || !months[m - 1]) return isoDate;
  return `${months[m - 1]} ${d}, ${y}`;
}
