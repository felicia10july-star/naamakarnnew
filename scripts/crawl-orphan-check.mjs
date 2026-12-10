import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.join(__dirname, '..');
const nextAppDir = path.join(root, '.next', 'server', 'app');

console.log('====================================================');
console.log('   MULTI-LANGUAGE ORPHAN & LINK CRAWL VERIFICATION  ');
console.log('====================================================\n');

// 1. Collect all URLs dynamically from sitemap.xml index
const sitemapIndex = fs.readFileSync(path.join(nextAppDir, 'sitemap.xml.body'), 'utf8');
const sitemapTypes = [...sitemapIndex.matchAll(/<loc>https:\/\/naamakaran\.com\/sitemap\/([^<]+)\.xml<\/loc>/g)].map(
  (m) => m[1]
);
const allSitemapUrls = new Set();
const sitemapStats = {};

for (const sm of sitemapTypes) {
  const filePath = path.join(nextAppDir, 'sitemap', `${sm}.xml.body`);
  if (!fs.existsSync(filePath)) {
    console.error(`FATAL: Missing sitemap file: ${filePath}`);
    process.exit(1);
  }
  const content = fs.readFileSync(filePath, 'utf8');
  const urls = [...content.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  sitemapStats[sm] = urls.length;
  for (const u of urls) {
    allSitemapUrls.add(u);
  }
}

console.log('Sitemap URL Counts:');
for (const [k, v] of Object.entries(sitemapStats)) {
  console.log(`  - sitemap-${k}.xml: ${v} URLs`);
}
console.log(`Total Unique Sitemap URLs: ${allSitemapUrls.size}\n`);

function urlToHtmlPath(urlStr) {
  try {
    const parsed = new URL(urlStr);
    let pathname = parsed.pathname;
    if (pathname.endsWith('/') && pathname.length > 1) {
      pathname = pathname.slice(0, -1);
    }
    const cleanPath = pathname.startsWith('/') ? pathname.slice(1) : pathname;
    if (!cleanPath) return path.join(nextAppDir, 'en.html');

    const directFile = path.join(nextAppDir, `${cleanPath}.html`);
    if (fs.existsSync(directFile)) return directFile;

    const nestedFile = path.join(nextAppDir, cleanPath, 'index.html');
    if (fs.existsSync(nestedFile)) return nestedFile;

    return directFile;
  } catch {
    return null;
  }
}

function isHtmlNoindex(htmlPath) {
  if (!htmlPath || !fs.existsSync(htmlPath)) return false;
  const html = fs.readFileSync(htmlPath, 'utf8');
  const robotsMatch = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i);
  return robotsMatch ? /noindex/i.test(robotsMatch[1]) : false;
}

const REDIRECT_PATTERNS = [
  /\/birth-chart-name-letters/,
  /\/tools\//,
  /\/en\/combine-names/,
  /\/name-blender/,
];

function extractInternalLinks(html, currentUrl) {
  const links = new Set();
  const aTagMatches = html.matchAll(/<a\b[^>]*\bhref=["']([^"'#\s>]+)["'][^>]*>/gi);

  for (const match of aTagMatches) {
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
    if (/^https?:\/\//i.test(rawHref) && !rawHref.startsWith('https://naamakaran.com')) {
      continue;
    }

    try {
      const u = new URL(rawHref, currentUrl);
      u.hash = '';
      u.search = '';
      let normalized = u.origin + u.pathname;
      if (normalized.endsWith('/') && normalized !== 'https://naamakaran.com/') {
        normalized = normalized.slice(0, -1);
      }
      if (normalized === 'https://naamakaran.com') {
        normalized = 'https://naamakaran.com/en';
      }
      if (normalized.startsWith('https://naamakaran.com')) {
        links.add(JSON.stringify({ raw: rawHref, normalized }));
      }
    } catch {
      // ignore invalid URL
    }
  }

  return Array.from(links).map((s) => JSON.parse(s));
}

// 2. BFS Crawl starting from /en (covers EN + localized pages linked via SSR Language Switcher & Footer)
const clickDistance = new Map();
const visited = new Set();
const brokenLinks = [];
const redirectLinks = [];
const noindexTargetLinks = [];
const queue = [{ url: 'https://naamakaran.com/en', depth: 0 }];
clickDistance.set('https://naamakaran.com/en', 0);

console.log('--- Starting Crawl from https://naamakaran.com/en ---');

while (queue.length > 0) {
  const { url, depth } = queue.shift();
  if (visited.has(url)) continue;
  visited.add(url);

  const htmlPath = urlToHtmlPath(url);
  if (!htmlPath || !fs.existsSync(htmlPath)) {
    brokenLinks.push({ from: 'crawl-queue', to: url, reason: '404 File Not Found' });
    continue;
  }

  const sourceIsNoindex = isHtmlNoindex(htmlPath);
  const html = fs.readFileSync(htmlPath, 'utf8');
  const discoveredLinks = extractInternalLinks(html, url);

  for (const { raw, normalized } of discoveredLinks) {
    for (const pattern of REDIRECT_PATTERNS) {
      if (pattern.test(normalized)) {
        redirectLinks.push({ from: url, to: raw, reason: `Matches redirect pattern ${pattern}` });
      }
    }

    const targetHtml = urlToHtmlPath(normalized);
    if (!targetHtml || !fs.existsSync(targetHtml)) {
      brokenLinks.push({ from: url, to: raw, reason: '404 Internal Target Missing' });
    } else if (!sourceIsNoindex && isHtmlNoindex(targetHtml)) {
      noindexTargetLinks.push({ from: url, to: normalized });
    }

    const newDepth = depth + 1;
    if (!clickDistance.has(normalized) || clickDistance.get(normalized) > newDepth) {
      clickDistance.set(normalized, newDepth);
    }

    if (!visited.has(normalized) && newDepth <= 3) {
      queue.push({ url: normalized, depth: newDepth });
    }
  }
}

console.log(`Crawl complete. Total Pages Visited: ${visited.size}`);
console.log(`Total Unique Internal URLs Discovered: ${clickDistance.size}\n`);

// 3. Verify Sitemap Reachability ACROSS ALL LANGUAGES within <= 3 clicks from /en
console.log('--- Verifying All-Language Sitemap Reachability (Within <= 3 Clicks from /en) ---');
const unreachableSitemapUrls = [];
const deepSitemapUrls = [];
const reachableSitemapUrls = [];

for (const smUrl of allSitemapUrls) {
  if (!clickDistance.has(smUrl)) {
    unreachableSitemapUrls.push(smUrl);
  } else {
    const depth = clickDistance.get(smUrl);
    if (depth > 3) {
      deepSitemapUrls.push({ url: smUrl, depth });
    } else {
      reachableSitemapUrls.push({ url: smUrl, depth });
    }
  }
}

const depthDist = { 0: 0, 1: 0, 2: 0, 3: 0 };
for (const item of reachableSitemapUrls) {
  depthDist[item.depth] = (depthDist[item.depth] || 0) + 1;
}

console.log(`Sitemap URLs Reachable within <= 3 Clicks: ${reachableSitemapUrls.length} / ${allSitemapUrls.size}`);
console.log(`  - 0 clicks (Homepage): ${depthDist[0] || 0}`);
console.log(`  - 1 click from Home  : ${depthDist[1] || 0}`);
console.log(`  - 2 clicks from Home : ${depthDist[2] || 0}`);
console.log(`  - 3 clicks from Home : ${depthDist[3] || 0}`);

if (deepSitemapUrls.length > 0) {
  console.error(`FAIL: ${deepSitemapUrls.length} sitemap URLs exceeded 3 clicks depth:`);
  for (const d of deepSitemapUrls.slice(0, 10)) {
    console.error(`  - [${d.depth} clicks] ${d.url}`);
  }
}

if (unreachableSitemapUrls.length > 0) {
  console.error(`FAIL: ${unreachableSitemapUrls.length} sitemap URLs are ORPHANS from /en:`);
  for (const u of unreachableSitemapUrls.slice(0, 15)) {
    console.error(`  - Orphan: ${u}`);
  }
}

console.log('\n--- Internal Links Integrity Audit ---');
console.log(`Redirecting Internal Links Found: ${redirectLinks.length}`);
if (redirectLinks.length > 0) {
  for (const r of redirectLinks.slice(0, 10)) console.error(`  - From: ${r.from} -> To: ${r.to} (${r.reason})`);
}

console.log(`Broken (404) Internal Links Found: ${brokenLinks.length}`);
if (brokenLinks.length > 0) {
  for (const b of brokenLinks.slice(0, 10)) console.error(`  - From: ${b.from} -> To: ${b.to} (${b.reason})`);
}

console.log(`Links from Indexable Pages -> NOINDEX Pages: ${noindexTargetLinks.length}`);
if (noindexTargetLinks.length > 0) {
  for (const n of noindexTargetLinks.slice(0, 10)) console.error(`  - From: ${n.from} -> NOINDEX: ${n.to}`);
}

const hasFailures =
  unreachableSitemapUrls.length > 0 ||
  deepSitemapUrls.length > 0 ||
  redirectLinks.length > 0 ||
  brokenLinks.length > 0 ||
  noindexTargetLinks.length > 0;

if (hasFailures) {
  console.error('\n❌ ORPHAN & LINK INTEGRITY CHECK FAILED');
  process.exit(1);
}

console.log('\n✅ ALL SITEMAP URLS (ALL LANGUAGES) REACHABLE WITHIN <= 3 CLICKS');
console.log('✅ ZERO BROKEN, REDIRECTING, OR NOINDEX INTERNAL LINKS');
