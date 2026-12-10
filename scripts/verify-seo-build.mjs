import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.join(__dirname, '..');
const nextAppDir = path.join(root, '.next', 'server', 'app');

console.log('=== VERIFYING PRODUCTION SEO BUILD ARTIFACTS ===\n');

let failures = 0;

// 1. Verify robots.txt
const robotsTxt = fs.readFileSync(path.join(nextAppDir, 'robots.txt.body'), 'utf8');
console.log('--- robots.txt ---');
console.log(robotsTxt.trim());
console.log('');

if (/Disallow:\s*\/(pa|mr|ta|kn|gu|ml|hi|bn|te)/i.test(robotsTxt)) {
  console.error('FAIL: robots.txt blocks regional locale prefixes!');
  failures++;
}

// 2. Verify sitemap.xml index
const sitemapIndex = fs.readFileSync(path.join(nextAppDir, 'sitemap.xml.body'), 'utf8');
console.log('--- sitemap.xml (index) ---');
console.log(sitemapIndex.trim());
console.log('');

// 3. Collect all sitemap URLs dynamically from sitemap.xml index & validate invariants
const sitemaps = [...sitemapIndex.matchAll(/<loc>https:\/\/naamakaran\.com\/sitemap\/([^<]+)\.xml<\/loc>/g)].map(
  (m) => m[1]
);
const sitemapUrlSet = new Set();
let grandTotal = 0;

// Check reviewed translations count (Phase B)
const reviewedTranslationsPath = path.join(root, 'src', 'data', 'reviewed-translations.json');
const reviewedTranslations = fs.existsSync(reviewedTranslationsPath)
  ? JSON.parse(fs.readFileSync(reviewedTranslationsPath, 'utf8'))
  : {};
const reviewedNameLocaleSet = new Set();
let qualifyingHi = 0;
let qualifyingMr = 0;
for (const [id, langs] of Object.entries(reviewedTranslations)) {
  if (langs?.hi?.translationReviewed === true) {
    qualifyingHi++;
    reviewedNameLocaleSet.add(`https://naamakaran.com/hi/name/${id}`);
  }
  if (langs?.mr?.translationReviewed === true) {
    qualifyingMr++;
    reviewedNameLocaleSet.add(`https://naamakaran.com/mr/name/${id}`);
  }
}
console.log(`Reviewed Non-English Name Translations: hi=${qualifyingHi}, mr=${qualifyingMr}`);

for (const sm of sitemaps) {
  const filePath = path.join(nextAppDir, 'sitemap', `${sm}.xml.body`);
  if (!fs.existsSync(filePath)) {
    console.error(`ERROR: Missing sitemap ${sm}.xml.body`);
    failures++;
    continue;
  }
  const content = fs.readFileSync(filePath, 'utf8');
  const urls = [...content.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  grandTotal += urls.length;
  console.log(`[sitemap-${sm}.xml] URL Count: ${urls.length}`);
  if (urls.length > 0) {
    console.log(`  Sample: ${urls[0]} ... ${urls[urls.length - 1]}`);
  }

  for (const u of urls) {
    sitemapUrlSet.add(u);
    if (!u.startsWith('https://naamakaran.com/')) {
      console.error(`  FAIL: Invalid host in URL ${u}`);
      failures++;
    }
    if (u.endsWith('/') && u !== 'https://naamakaran.com/') {
      console.error(`  FAIL: Trailing slash in URL ${u}`);
      failures++;
    }
    if (u.includes('/tools/') || u.includes('/shortlist') || u.includes('birth-chart-name-letters') || u.includes('name-blender')) {
      console.error(`  FAIL: Excluded path in sitemap ${u}`);
      failures++;
    }
    const nonEnNameMatch = u.match(/^https:\/\/naamakaran\.com\/(?!en\/)([a-z]{2})\/name\/([^/]+)$/);
    if (nonEnNameMatch && !reviewedNameLocaleSet.has(u)) {
      console.error(`  FAIL: Unreviewed non-English name page in sitemap: ${u}`);
      failures++;
    }
  }
}

console.log(`\nTOTAL SITEMAP URLS: ${grandTotal}`);

// 4. Exhaustive HTML audit across ALL built HTML files in .next/server/app
function walkHtml(dir, baseRel = '') {
  const out = [];
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    const rel = baseRel ? `${baseRel}/${f}` : f;
    if (fs.statSync(full).isDirectory()) {
      out.push(...walkHtml(full, rel));
    } else if (f.endsWith('.html') && !rel.startsWith('_')) {
      out.push({ full, rel });
    }
  }
  return out;
}

const allHtmlFiles = walkHtml(nextAppDir);
console.log(`\nAuditing all ${allHtmlFiles.length} built HTML pages...`);

const pageMetaByUrl = new Map();
const htmlContentByUrl = new Map();
let keywordsViolations = 0;
let noindexCanonicalConflicts = 0;
let indexablePageCount = 0;
let noindexPageCount = 0;

for (const { full, rel } of allHtmlFiles) {
  const html = fs.readFileSync(full, 'utf8');
  const urlPath = '/' + rel.replace(/\.html$/, '');
  const expectedUrl = `https://naamakaran.com${urlPath}`;

  if (/<meta\s+name=["']keywords["']/i.test(html)) {
    keywordsViolations++;
    if (keywordsViolations <= 5) console.error(`  FAIL: <meta name="keywords"> found on ${rel}`);
  }

  const robotsMatch = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i);
  const robots = robotsMatch ? robotsMatch[1] : 'index,follow';
  const isNoindex = /noindex/i.test(robots);
  if (isNoindex) noindexPageCount++;
  else indexablePageCount++;

  const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  const canonical = canonicalMatch ? canonicalMatch[1] : null;

  const alternates = [...html.matchAll(/<link\s+rel=["']alternate["']\s+hrefLang=["']([^"']+)["']\s+href=["']([^"']+)["']/gi)].map(
    (m) => ({ hreflang: m[1], href: m[2] })
  );

  if (isNoindex && canonical && canonical !== expectedUrl) {
    noindexCanonicalConflicts++;
    if (noindexCanonicalConflicts <= 10) {
      console.error(`  FAIL: noindex+canonical conflict on ${rel}: canonical=${canonical} (expected ${expectedUrl})`);
    }
  }

  if (isNoindex && alternates.length > 0) {
    noindexCanonicalConflicts++;
    if (noindexCanonicalConflicts <= 10) {
      console.error(`  FAIL: noindex page emits hreflang on ${rel}`);
    }
  }

  pageMetaByUrl.set(expectedUrl, { robots, isNoindex, canonical, alternates, rel });
  if (!isNoindex) htmlContentByUrl.set(expectedUrl, html);
}

console.log(`Indexability Breakdown: ${indexablePageCount} index,follow | ${noindexPageCount} noindex,follow`);

if (keywordsViolations > 0) {
  console.error(`FAIL: Found <meta name="keywords"> on ${keywordsViolations} HTML files.`);
  failures++;
} else {
  console.log('✅ ZERO <meta name="keywords"> tags across all HTML pages');
}

if (noindexCanonicalConflicts > 0) {
  console.error(`FAIL: Found ${noindexCanonicalConflicts} noindex+canonical/hreflang conflicts.`);
  failures++;
} else {
  console.log('✅ ZERO noindex+canonical or noindex+hreflang conflicts across all HTML pages');
}

// 5. Verify every sitemap URL is indexable & self-canonical, and every indexable page is in a sitemap
let sitemapViolations = 0;
for (const smUrl of sitemapUrlSet) {
  const meta = pageMetaByUrl.get(smUrl);
  if (!meta) {
    sitemapViolations++;
    if (sitemapViolations <= 10) console.error(`  FAIL: Sitemap URL missing built HTML: ${smUrl}`);
    continue;
  }
  if (meta.isNoindex) {
    sitemapViolations++;
    if (sitemapViolations <= 10) console.error(`  FAIL: Sitemap URL is NOINDEX: ${smUrl}`);
  }
  if (meta.canonical !== smUrl) {
    sitemapViolations++;
    if (sitemapViolations <= 10) console.error(`  FAIL: Sitemap URL not self-canonical: ${smUrl} -> ${meta.canonical}`);
  }
}
for (const [url, meta] of pageMetaByUrl.entries()) {
  if (!meta.isNoindex && !sitemapUrlSet.has(url)) {
    sitemapViolations++;
    if (sitemapViolations <= 10) console.error(`  FAIL: Indexable page missing from sitemaps: ${url}`);
  }
}
if (sitemapViolations > 0) {
  console.error(`FAIL: ${sitemapViolations} sitemap URL invariant violations.`);
  failures++;
} else {
  console.log(`✅ All ${sitemapUrlSet.size} sitemap URLs match indexable self-canonical pages 1:1`);
}

// 6. Verify hreflang reciprocity & no hreflang -> noindex
let hreflangViolations = 0;
for (const [url, meta] of pageMetaByUrl.entries()) {
  if (meta.isNoindex || meta.alternates.length === 0) continue;
  for (const alt of meta.alternates) {
    const targetMeta = pageMetaByUrl.get(alt.href);
    if (!targetMeta) {
      hreflangViolations++;
      if (hreflangViolations <= 10) console.error(`  FAIL: hreflang points to missing page: ${url} -> ${alt.href}`);
      continue;
    }
    if (targetMeta.isNoindex) {
      hreflangViolations++;
      if (hreflangViolations <= 10) console.error(`  FAIL: hreflang points to NOINDEX page: ${url} -> ${alt.href}`);
      continue;
    }
    if (alt.hreflang !== 'x-default') {
      const hasBackLink = targetMeta.alternates.some((tAlt) => tAlt.href === url);
      if (!hasBackLink) {
        hreflangViolations++;
        if (hreflangViolations <= 10) console.error(`  FAIL: Non-reciprocal hreflang: ${url} -> ${alt.href} missing return link`);
      }
    }
  }
}
if (hreflangViolations > 0) {
  console.error(`FAIL: ${hreflangViolations} hreflang reciprocity / noindex violations.`);
  failures++;
} else {
  console.log('✅ All hreflang clusters are reciprocal and point only to indexable pages');
}

// 7. Verify NO indexable page links internally to any NOINDEX page
let linkToNoindexViolations = 0;
for (const [sourceUrl, html] of htmlContentByUrl.entries()) {
  for (const match of html.matchAll(/<a\b[^>]*\bhref=["']([^"'#\s>]+)["'][^>]*>/gi)) {
    const rawHref = match[1];
    if (
      rawHref.startsWith('mailto:') ||
      rawHref.startsWith('tel:') ||
      rawHref.startsWith('javascript:') ||
      rawHref.startsWith('/_next/') ||
      rawHref.startsWith('/api/') ||
      /\.(css|js|png|jpg|jpeg|svg|webp|ico|json|txt|xml)($|\?)/i.test(rawHref)
    ) {
      continue;
    }
    if (/^https?:\/\//i.test(rawHref) && !rawHref.startsWith('https://naamakaran.com')) continue;
    try {
      const parsed = new URL(rawHref, sourceUrl);
      let targetUrl = `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
      if (targetUrl === 'https://naamakaran.com') targetUrl = 'https://naamakaran.com/en';
      const targetMeta = pageMetaByUrl.get(targetUrl);
      if (targetMeta && targetMeta.isNoindex) {
        linkToNoindexViolations++;
        if (linkToNoindexViolations <= 15) {
          console.error(`  FAIL: Indexable page links to NOINDEX page: ${sourceUrl} -> ${targetUrl}`);
        }
      }
    } catch {
      // skip malformed href
    }
  }
}
if (linkToNoindexViolations > 0) {
  console.error(`FAIL: Found ${linkToNoindexViolations} links from indexable pages to noindex pages.`);
  failures++;
} else {
  console.log('✅ ZERO links from indexable pages to noindex pages');
}

// 8. Spot-check sample inspection targets
console.log('\n=== SPOT CHECK SAMPLE TARGETS ===');
const inspectPaths = [
  'en.html',
  'hi.html',
  'en/name/me002.html',
  'en/name/me016.html',
  'pa/name/me002.html',
  'mr/name/kn004.html',
  'gu/rashi.html',
  'ml/privacy.html',
  'en/methodology.html',
  'en/tools.html',
  'en/press.html',
];
for (const relPath of inspectPaths) {
  const fullPath = path.join(nextAppDir, relPath);
  if (!fs.existsSync(fullPath)) {
    console.log(`MISSING: ${relPath}`);
    continue;
  }
  const html = fs.readFileSync(fullPath, 'utf8');
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || 'NONE';
  const robotsMatch = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i);
  const robots = robotsMatch ? robotsMatch[1] : 'index,follow (default)';
  const canonicalMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  const canonical = canonicalMatch ? canonicalMatch[1] : 'NONE';
  const hreflangs = [...html.matchAll(/<link\s+rel=["']alternate["']\s+hrefLang=["']([^"']+)["']\s+href=["']([^"']+)["']/gi)].map(
    (m) => `${m[1]}->${m[2].replace('https://naamakaran.com', '')}`
  );
  console.log(`\n/${relPath.replace(/\.html$/, '')}`);
  console.log(`  Title    : ${title}`);
  console.log(`  Robots   : ${robots}`);
  console.log(`  Canonical: ${canonical}`);
  console.log(`  Hreflangs: ${hreflangs.length ? hreflangs.join(', ') : 'None'}`);
}

if (failures > 0) {
  console.error(`\n❌ SEO VERIFICATION FAILED (${failures} check groups failed)`);
  process.exit(1);
}
console.log('\n✅ ALL SEO BUILD CHECKS PASSED');
