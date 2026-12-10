/**
 * JsonLdSchema — Reusable JSON-LD structured data component for Next.js (Server Component).
 * Renders schema markup as an inline <script type="application/ld+json"> tag.
 */

export interface OrganizationSchema {
  '@context': 'https://schema.org';
  '@type': 'Organization';
  name: string;
  url: string;
  logo?: string;
  description?: string;
  contactPoint?: { '@type': 'ContactPoint'; email?: string; contactType?: string };
  sameAs?: string[];
}

export interface WebSiteSchema {
  '@context': 'https://schema.org';
  '@type': 'WebSite';
  name: string;
  url: string;
  description?: string;
  potentialAction?: { '@type': 'SearchAction'; target: string; 'query-input': string };
}

export interface FAQPageSchema {
  '@context': 'https://schema.org';
  '@type': 'FAQPage';
  mainEntity: Array<{
    '@type': 'Question';
    name: string;
    acceptedAnswer: { '@type': 'Answer'; text: string };
  }>;
}

export interface ArticleSchema {
  '@context': 'https://schema.org';
  '@type': 'Article' | 'TechArticle';
  headline: string;
  description?: string;
  author: { '@type': 'Person'; name: string; url?: string };
  publisher?: { '@type': 'Organization'; name: string; logo?: { '@type': 'ImageObject'; url: string } };
  datePublished?: string;
  dateModified?: string;
  image?: string;
  url?: string;
  citation?: string[];
}

export interface DefinedTermSchema {
  '@context': 'https://schema.org';
  '@type': 'DefinedTerm';
  name: string;
  description?: string;
  inDefinedTermSet?: string;
  termCode?: string;
}

export interface CollectionPageSchema {
  '@context': 'https://schema.org';
  '@type': 'CollectionPage';
  name: string;
  description?: string;
  url?: string;
  hasPart?: Array<{ '@type': 'DefinedTerm'; name: string; description?: string; termCode?: string }>;
}

export interface BreadcrumbListSchema {
  '@context': 'https://schema.org';
  '@type': 'BreadcrumbList';
  itemListElement: Array<{ '@type': 'ListItem'; position: number; name: string; item?: string }>;
}

export interface WebPageSchema {
  '@context': 'https://schema.org';
  '@type': 'WebPage' | 'AboutPage';
  name: string;
  description?: string;
  url?: string;
  author?: { '@type': 'Organization'; name: string };
  dateModified?: string;
  inLanguage?: string;
}

export type AnySchema =
  | OrganizationSchema | WebSiteSchema | FAQPageSchema | ArticleSchema
  | DefinedTermSchema | CollectionPageSchema | BreadcrumbListSchema | WebPageSchema
  | Record<string, unknown>;

interface JsonLdSchemaProps {
  schema: AnySchema | AnySchema[];
}

export default function JsonLdSchema({ schema }: JsonLdSchemaProps) {
  const schemas = Array.isArray(schema) ? schema : [schema];
  return (
    <>
      {schemas.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }}
        />
      ))}
    </>
  );
}

// ── Factory Helpers ───────────────────────────────────────────────────────────

export function buildOrganizationSchema(): OrganizationSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Naamakaran',
    url: 'https://naamakaran.com',
    logo: 'https://naamakaran.com/logo.png',
    description: "Naamakaran.com is India's leading Vedic baby name generator — combining Meeus astronomical algorithms, Lahiri Ayanamsa, and Chaldean numerology to derive authentic Hindu baby names from Janma Rashi and Nakshatra.",
    contactPoint: { '@type': 'ContactPoint', email: 'contact@naamakaran.com', contactType: 'Customer Support' },
    sameAs: ['https://www.instagram.com/naamakaran', 'https://www.facebook.com/naamakaran'],
  };
}

export function buildWebSiteSchema(): WebSiteSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Naamakaran',
    url: 'https://naamakaran.com',
    description: 'Hindu baby name generator based on Vedic astrology — Rashi, Nakshatra & Chaldean numerology.',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://naamakaran.com/en/rashi/{search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; url?: string }>): BreadcrumbListSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}

export function buildFAQSchema(faqs: Array<{ question: string; answer: string }>): FAQPageSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}
