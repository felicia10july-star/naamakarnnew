import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const locales = ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'bn', 'gu', 'pa', 'mr'];
const defaultLocale = 'en';

// Known legacy blog & static HTML redirects to preserve SEO juice
const LEGACY_REDIRECTS: Record<string, string> = {
  '/index.html': '/en',
  '/blog.html': '/en/blog',
  '/about.html': '/en/about',
  '/contact.html': '/en/contact',
  '/privacy.html': '/en/privacy',
  '/terms.html': '/en/terms',
  '/rashi.html': '/en/rashi',
  '/nakshatra.html': '/en/nakshatra',
  '/kundli.html': '/en/kundli',
  '/names.html': '/en/names',
  '/blog-regional-naming-conventions.html': '/en/blog/south-indian-naming-traditions',
  '/blog-regional-naming-conventions': '/en/blog/south-indian-naming-traditions',
  '/regional-naming-conventions.html': '/en/blog/south-indian-naming-traditions',
  '/regional-naming-conventions': '/en/blog/south-indian-naming-traditions',
  '/namkaran-sanskar-guide.html': '/en/blog/namkaran-sanskar-guide',
  '/nakshatras-namkaran.html': '/en/blog/nakshatras-namkaran',
  '/numerology-baby-naming.html': '/en/blog/numerology-baby-naming',
  '/short-sanskrit-names-trend.html': '/en/blog/short-sanskrit-names-trend',
  '/nature-inspired-names.html': '/en/blog/nature-inspired-names',
  '/nri-baby-names.html': '/en/blog/nri-baby-names',
  '/unisex-sanskrit-names.html': '/en/blog/unisex-sanskrit-names',
  '/mythological-names-guide.html': '/en/blog/mythological-names-guide',
  '/twin-baby-names-hindu.html': '/en/blog/twin-baby-names-hindu',
  '/baby-naming-ceremony-planning.html': '/en/blog/baby-naming-ceremony-planning',
  '/south-indian-naming-traditions.html': '/en/blog/south-indian-naming-traditions',
  '/north-indian-naming-guide.html': '/en/blog/north-indian-naming-guide',
  '/vedic-naming-mistakes.html': '/en/blog/vedic-naming-mistakes',
  '/naming-trends-2026.html': '/en/blog/naming-trends-2026',
  '/goddess-names-girls.html': '/en/blog/goddess-names-girls',
  '/panchang-muhurat-naming.html': '/en/blog/panchang-muhurat-naming',
  '/meaning-of-sanskrit-roots.html': '/en/blog/meaning-of-sanskrit-roots',
  '/rashi-by-name-and-rashifal-guide.html': '/en/blog/rashi-by-name-and-rashifal-guide',
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get('host') || '';

  // 0. Redirect www to non-www (301 Permanent Redirect)
  if (host.startsWith('www.')) {
    const cleanHost = host.replace(/^www\./, '');
    const cleanPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.replace(/\/+$/, '') : pathname;
    const redirectUrl = new URL(`https://${cleanHost}${cleanPath}${request.nextUrl.search}`);
    return NextResponse.redirect(redirectUrl, 301);
  }

  // 1. Check known legacy URL redirects first (301 Permanent Redirect)
  if (LEGACY_REDIRECTS[pathname]) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = LEGACY_REDIRECTS[pathname];
    return NextResponse.redirect(redirectUrl, 301);
  }

  // 2. Allow Google Search Console HTML verification file
  if (/^\/google[a-z0-9]+\.html$/i.test(pathname)) {
    return NextResponse.next();
  }

  // 3. Skip static assets, Next internal files, and API endpoints
  const isStaticAsset = /\.(ico|jpg|jpeg|png|gif|svg|webp|css|js|woff|woff2|ttf|eot|xml|txt|json)$/i.test(pathname);
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/ads.txt' ||
    isStaticAsset
  ) {
    return NextResponse.next();
  }

  // 4. Handle legacy blog URLs ending in .html
  if (pathname.startsWith('/blog-') && pathname.endsWith('.html')) {
    const slug = pathname.replace(/^\/blog-/, '').replace(/\.html$/, '');
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/en/blog/${slug}`;
    return NextResponse.redirect(redirectUrl, 301);
  }

  if (pathname.startsWith('/blog/') && pathname.endsWith('.html')) {
    const slug = pathname.replace(/^\/blog\//, '').replace(/\.html$/, '');
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/en/blog/${slug}`;
    return NextResponse.redirect(redirectUrl, 301);
  }

  // Generic legacy .html cleanup for core & localized blog pages (single-hop 301)
  const localizedHtmlMatch = pathname.match(
    /^\/(?:en|hi|ta|te|kn|ml|bn|gu|pa|mr)\/(blog|about|contact|privacy|terms|rashi|nakshatra|kundli|names)\.html$/
  );
  if (localizedHtmlMatch) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/en/${localizedHtmlMatch[1]}`;
    return NextResponse.redirect(redirectUrl, 301);
  }
  const localizedBlogPostHtmlMatch = pathname.match(
    /^\/(?:en|hi|ta|te|kn|ml|bn|gu|pa|mr)\/blog\/([^/]+)\.html$/
  );
  if (localizedBlogPostHtmlMatch) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/en/blog/${localizedBlogPostHtmlMatch[1]}`;
    return NextResponse.redirect(redirectUrl, 301);
  }

  // 5. Handle /birth-chart-name-letters legacy alias -> /name-starting-letter-by-dob-time (301)
  const birthChartMatch = pathname.match(/^(\/(?:en|hi|ta|te|kn|ml|bn|gu|pa|mr))?\/birth-chart-name-letters\/?$/);
  if (birthChartMatch) {
    const prefix = birthChartMatch[1] || `/${defaultLocale}`;
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `${prefix}/name-starting-letter-by-dob-time`;
    return NextResponse.redirect(redirectUrl, 301);
  }

  // 5b. Handle tool variants (/tools/* and /name-blender) -> /en/combine-parents-names (301 Permanent Redirect)
  const toolVariantMatch = pathname.match(
    /^(\/(?:en|hi|ta|te|kn|ml|bn|gu|pa|mr))?\/(?:tools\/(parents-name-combiner(\/.*)?|couple-name-generator|baby-name-combiner)|name-blender)\/?$/
  );
  if (toolVariantMatch) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/en/combine-parents-names';
    return NextResponse.redirect(redirectUrl, 301);
  }

  // 6. Trailing slash normalization (301 Permanent Redirect)
  if (pathname.length > 1 && pathname.endsWith('/')) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = pathname.replace(/\/+$/, '');
    return NextResponse.redirect(redirectUrl, 301);
  }

  // 7. Check if URL already starts with a supported locale
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) {
    return NextResponse.next();
  }

  // 8. Redirect non-localized paths to canonical English (or Hindi if explicitly cookie-preferred) via 301
  const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value;
  const targetLocale = cookieLocale === 'hi' ? 'hi' : defaultLocale;
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = `/${targetLocale}${pathname}`;
  if (redirectUrl.pathname.length > 1 && redirectUrl.pathname.endsWith('/')) {
    redirectUrl.pathname = redirectUrl.pathname.replace(/\/+$/, '');
  }
  return NextResponse.redirect(redirectUrl, 301);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
