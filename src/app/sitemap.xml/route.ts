import { NextResponse } from 'next/server';
import { generateSitemaps } from '../sitemap';

/**
 * Sitemap index — referenced from robots.txt as /sitemap.xml.
 * Dynamically synced with generateSitemaps() in src/app/sitemap.ts
 * (e.g. names-hi.xml and names-mr.xml appear only once >= 1 reviewed name exists).
 */
export async function GET() {
  const base = 'https://naamakaran.com';
  const sitemaps = await generateSitemaps();

  const itemsXml = sitemaps
    .map(
      ({ id }) => `  <sitemap>
    <loc>${base}/sitemap/${id}.xml</loc>
  </sitemap>`
    )
    .join('\n');

  const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${itemsXml}
</sitemapindex>`;

  return new NextResponse(sitemapIndex, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
