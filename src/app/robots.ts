import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const disallowed = ['/api/', '/_next/'];
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: disallowed,
      },
      {
        userAgent: 'GPTBot',
        allow: '/',
        disallow: disallowed,
      },
      {
        userAgent: 'ClaudeBot',
        allow: '/',
        disallow: disallowed,
      },
      {
        userAgent: 'PerplexityBot',
        allow: '/',
        disallow: disallowed,
      },
      {
        userAgent: 'Google-Extended',
        allow: '/',
        disallow: disallowed,
      },
      {
        userAgent: 'OAI-SearchBot',
        allow: '/',
        disallow: disallowed,
      },
    ],
    sitemap: 'https://naamakaran.com/sitemap.xml',
  };
}
