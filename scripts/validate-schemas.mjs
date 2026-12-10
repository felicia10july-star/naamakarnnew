import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.join(__dirname, '..');
const nextAppDir = path.join(root, '.next', 'server', 'app');

console.log('=== VALIDATING JSON-LD STRUCTURED DATA ===\n');

let failures = 0;

function extractSchemas(html) {
  const out = [];
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(m[1]);
      if (Array.isArray(parsed)) out.push(...parsed);
      else if (Array.isArray(parsed['@graph'])) out.push(...parsed['@graph'].map((x) => ({ '@context': parsed['@context'], ...x })));
      else out.push(parsed);
    } catch (e) {
      out.push({ __parseError: e.message });
    }
  }
  return out;
}

function walkHtml(dir, baseRel = '') {
  const out = [];
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    const rel = baseRel ? `${baseRel}/${f}` : f;
    if (fs.statSync(full).isDirectory()) out.push(...walkHtml(full, rel));
    else if (f.endsWith('.html') && !rel.startsWith('_')) out.push({ full, rel });
  }
  return out;
}

const files = walkHtml(nextAppDir);
let parseErrors = 0;
let faqPageViolations = 0;
let invalidBreadcrumbCount = 0;
let invalidArticleCount = 0;
let invalidPersonCount = 0;
let leakedOrgWebsiteCount = 0;

const HOME_PATHS = new Set([
  'en.html', 'hi.html', 'ta.html', 'te.html', 'kn.html',
  'ml.html', 'bn.html', 'gu.html', 'pa.html', 'mr.html',
]);

for (const { full, rel } of files) {
  const html = fs.readFileSync(full, 'utf8');
  const schemas = extractSchemas(html);

  for (const s of schemas) {
    if (s.__parseError) {
      parseErrors++;
      if (parseErrors <= 5) console.error(`  FAIL: Invalid JSON-LD on ${rel}: ${s.__parseError}`);
      continue;
    }

    const type = s['@type'];
    if (!type) {
      parseErrors++;
      console.error(`  FAIL: Missing @type in schema on ${rel}`);
      continue;
    }

    if (type === 'FAQPage') {
      faqPageViolations++;
      if (faqPageViolations <= 10) console.error(`  FAIL: Disallowed FAQPage JSON-LD found on ${rel}`);
    }

    // Organization & WebSite should be on Home (and Organization allowed on /about)
    if (type === 'WebSite' && !HOME_PATHS.has(rel)) {
      leakedOrgWebsiteCount++;
      if (leakedOrgWebsiteCount <= 10) console.error(`  FAIL: WebSite JSON-LD leaked onto non-home page: ${rel}`);
    }
    if (type === 'Organization' && !HOME_PATHS.has(rel) && !rel.endsWith('/about.html')) {
      leakedOrgWebsiteCount++;
      if (leakedOrgWebsiteCount <= 10) console.error(`  FAIL: Organization JSON-LD leaked onto non-home page: ${rel}`);
    }

    if (type === 'BreadcrumbList') {
      const items = s.itemListElement;
      if (!Array.isArray(items) || items.length < 2) {
        invalidBreadcrumbCount++;
        if (invalidBreadcrumbCount <= 5) console.error(`  FAIL: Invalid BreadcrumbList itemListElement on ${rel}`);
      } else {
        for (let i = 0; i < items.length; i++) {
          if (items[i].position !== i + 1 || !items[i].name || !String(items[i].item || '').startsWith('https://naamakaran.com/')) {
            invalidBreadcrumbCount++;
            if (invalidBreadcrumbCount <= 5) console.error(`  FAIL: Malformed BreadcrumbList item #${i + 1} on ${rel}`);
          }
        }
      }
    }

    if (type === 'Article') {
      if (!s.headline || !s.author || !s.datePublished || !s.dateModified) {
        invalidArticleCount++;
        if (invalidArticleCount <= 5) {
          console.error(`  FAIL: Incomplete Article JSON-LD on ${rel} (headline=${!!s.headline}, author=${!!s.author}, datePublished=${s.datePublished}, dateModified=${s.dateModified})`);
        }
      }
    }

    if (type === 'Person') {
      if (!s.name || !String(s.url || '').startsWith('https://naamakaran.com/')) {
        invalidPersonCount++;
        if (invalidPersonCount <= 5) console.error(`  FAIL: Incomplete Person JSON-LD on ${rel}`);
      }
    }
  }
}

// Verify Home /en specifically has exactly 1 Organization and 1 WebSite
const homeHtml = fs.readFileSync(path.join(nextAppDir, 'en.html'), 'utf8');
const homeTypes = extractSchemas(homeHtml).map((s) => s['@type']);
const orgOnHome = homeTypes.filter((t) => t === 'Organization').length;
const siteOnHome = homeTypes.filter((t) => t === 'WebSite').length;
if (orgOnHome !== 1 || siteOnHome !== 1) {
  console.error(`FAIL: /en expected 1 Organization & 1 WebSite JSON-LD, found org=${orgOnHome}, site=${siteOnHome}`);
  failures++;
} else {
  console.log('✅ /en has exactly 1 Organization and 1 WebSite schema');
}

// Verify author page has Person + BreadcrumbList
const authorHtml = fs.readFileSync(path.join(nextAppDir, 'en/authors/naamakaran-editorial.html'), 'utf8');
const authorTypes = extractSchemas(authorHtml).map((s) => s['@type']);
if (!authorTypes.includes('Person') || !authorTypes.includes('BreadcrumbList')) {
  console.error(`FAIL: /en/authors/naamakaran-editorial missing Person or BreadcrumbList (found: ${authorTypes.join(', ')})`);
  failures++;
} else {
  console.log('✅ /en/authors/naamakaran-editorial has valid Person and BreadcrumbList schemas');
}

// Verify sample blog post has Article + BreadcrumbList
const blogHtml = fs.readFileSync(path.join(nextAppDir, 'en/blog/namkaran-sanskar-guide.html'), 'utf8');
const blogTypes = extractSchemas(blogHtml).map((s) => s['@type']);
if (!blogTypes.includes('Article') || !blogTypes.includes('BreadcrumbList')) {
  console.error(`FAIL: /en/blog/namkaran-sanskar-guide missing Article or BreadcrumbList (found: ${blogTypes.join(', ')})`);
  failures++;
} else {
  console.log('✅ /en/blog/namkaran-sanskar-guide has valid Article and BreadcrumbList schemas');
}

if (parseErrors + faqPageViolations + invalidBreadcrumbCount + invalidArticleCount + invalidPersonCount + leakedOrgWebsiteCount > 0) {
  failures++;
  console.error(`Schema error summary: parseErrors=${parseErrors}, faqPage=${faqPageViolations}, breadcrumbs=${invalidBreadcrumbCount}, articles=${invalidArticleCount}, persons=${invalidPersonCount}, leakedOrgWebsite=${leakedOrgWebsiteCount}`);
} else {
  console.log(`✅ Audited ${files.length} HTML files: 0 parse errors, 0 FAQPage schemas, 0 leaked global schemas, all BreadcrumbList/Article/Person valid`);
}

if (failures > 0) {
  process.exit(1);
}
console.log('\n✅ ALL SCHEMA VALIDATIONS PASSED');
