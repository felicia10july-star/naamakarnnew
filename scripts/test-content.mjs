import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.join(__dirname, '..');
const nextAppDir = path.join(root, '.next', 'server', 'app');

console.log('=== CONTENT QUALITY & DUPLICATION TEST SUITE ===\n');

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

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&apos;|&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

function stripTagsAndCountWords(htmlFragment) {
  const stripped = decodeEntities(
    htmlFragment
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
      .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();

  if (!stripped) return { words: 0, text: '' };
  const tokens = stripped.split(/\s+/).filter((t) => /[a-zA-Z0-9\u0900-\u0D7F]/.test(t));
  return { words: tokens.length, text: stripped };
}

function extractMainHtml(html) {
  const m = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  return m ? m[1] : html;
}

function extractFirstParagraph(mainHtml) {
  const cleaned = mainHtml.replace(/<nav[\s\S]*?<\/nav>/gi, '');
  const pMatch = cleaned.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
  if (!pMatch) return '';
  return stripTagsAndCountWords(pMatch[1]).text;
}

const files = walkHtml(nextAppDir);
const titleMap = new Map();
const descMap = new Map();
const h1Map = new Map();
const firstPMap = new Map();

const thinPages = [];
const multiH1Pages = [];
const skippedHeadingPages = [];
const missingH1Pages = [];

let indexableCount = 0;

for (const { full, rel } of files) {
  const html = fs.readFileSync(full, 'utf8');
  const urlPath = '/' + rel.replace(/\.html$/, '');

  const robotsMatch = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i);
  const robots = robotsMatch ? robotsMatch[1] : 'index,follow';
  if (/noindex/i.test(robots)) continue;

  indexableCount++;

  // Title & meta description uniqueness
  const title = decodeEntities((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').trim();
  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  const desc = decodeEntities(descMatch ? descMatch[1] : '').trim();

  if (title) {
    if (!titleMap.has(title)) titleMap.set(title, []);
    titleMap.get(title).push(urlPath);
  }
  if (desc) {
    if (!descMap.has(desc)) descMap.set(desc, []);
    descMap.get(desc).push(urlPath);
  }

  // Heading hierarchy inside full body (h1..h4)
  const headingMatches = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({
    level: Number(m[1]),
    text: stripTagsAndCountWords(m[2]).text,
  }));
  const h1s = headingMatches.filter((h) => h.level === 1);
  if (h1s.length === 0) missingH1Pages.push(urlPath);
  if (h1s.length > 1) multiH1Pages.push({ urlPath, count: h1s.length });

  const h1Text = h1s[0]?.text || '';
  if (h1Text) {
    if (!h1Map.has(h1Text)) h1Map.set(h1Text, []);
    h1Map.get(h1Text).push(urlPath);
  }

  let prevLevel = 0;
  for (const h of headingMatches) {
    if (prevLevel > 0 && h.level > prevLevel + 1) {
      skippedHeadingPages.push({ urlPath, from: prevLevel, to: h.level, heading: h.text });
      break;
    }
    prevLevel = h.level;
  }

  // Main body non-boilerplate word count & opening paragraph uniqueness
  const mainHtml = extractMainHtml(html);
  const { words } = stripTagsAndCountWords(mainHtml);
  if (words < 250) {
    thinPages.push({ urlPath, words });
  }

  const firstP = extractFirstParagraph(mainHtml);
  if (firstP && firstP.length >= 25) {
    if (!firstPMap.has(firstP)) firstPMap.set(firstP, []);
    firstPMap.get(firstP).push(urlPath);
  }
}

const dupTitles = [...titleMap.entries()].filter(([, urls]) => urls.length > 1);
const dupDescs = [...descMap.entries()].filter(([, urls]) => urls.length > 1);
const dupH1s = [...h1Map.entries()].filter(([, urls]) => urls.length > 1);
const dupFirstPs = [...firstPMap.entries()].filter(([, urls]) => urls.length > 1);

console.log(`Audited Indexable Pages: ${indexableCount}`);
console.log(`  - Thin (<250 non-boilerplate words in <main>): ${thinPages.length}`);
console.log(`  - Missing H1: ${missingH1Pages.length}`);
console.log(`  - Multiple H1s: ${multiH1Pages.length}`);
console.log(`  - Skipped heading levels (e.g. h2->h4): ${skippedHeadingPages.length}`);
console.log(`  - Duplicate <title>: ${dupTitles.length}`);
console.log(`  - Duplicate <meta description>: ${dupDescs.length}`);
console.log(`  - Duplicate <h1>: ${dupH1s.length}`);
console.log(`  - Duplicate first <p> in <main>: ${dupFirstPs.length}`);

let failures = 0;
if (thinPages.length > 0) {
  failures++;
  console.error('\nFAIL: Thin indexable pages (<250 words):');
  for (const item of thinPages.slice(0, 15)) console.error(`  - ${item.urlPath}: ${item.words} words`);
}
if (missingH1Pages.length > 0 || multiH1Pages.length > 0) {
  failures++;
  console.error('\nFAIL: H1 count violations:');
  for (const u of missingH1Pages.slice(0, 10)) console.error(`  - Missing H1: ${u}`);
  for (const x of multiH1Pages.slice(0, 10)) console.error(`  - Multiple H1 (${x.count}): ${x.urlPath}`);
}
if (skippedHeadingPages.length > 0) {
  failures++;
  console.error('\nFAIL: Skipped heading hierarchy:');
  for (const s of skippedHeadingPages.slice(0, 10)) {
    console.error(`  - ${s.urlPath}: h${s.from} -> h${s.to} ("${s.heading}")`);
  }
}
if (dupTitles.length > 0) {
  failures++;
  console.error('\nFAIL: Duplicate <title> on indexable pages:');
  for (const [val, urls] of dupTitles.slice(0, 10)) console.error(`  - "${val}" -> ${urls.join(', ')}`);
}
if (dupDescs.length > 0) {
  failures++;
  console.error('\nFAIL: Duplicate meta description on indexable pages:');
  for (const [val, urls] of dupDescs.slice(0, 10)) console.error(`  - "${val.slice(0, 60)}..." -> ${urls.join(', ')}`);
}
if (dupH1s.length > 0) {
  failures++;
  console.error('\nFAIL: Duplicate <h1> on indexable pages:');
  for (const [val, urls] of dupH1s.slice(0, 10)) console.error(`  - "${val}" -> ${urls.join(', ')}`);
}
if (dupFirstPs.length > 0) {
  failures++;
  console.error('\nFAIL: Duplicate opening <p> inside <main>:');
  for (const [val, urls] of dupFirstPs.slice(0, 10)) console.error(`  - "${val.slice(0, 70)}..." -> ${urls.join(', ')}`);
}

if (failures > 0) {
  console.error(`\n❌ CONTENT TEST FAILED (${failures} check categories failed)`);
  process.exit(1);
}

console.log('\n✅ ALL CONTENT QUALITY & UNIQUENESS CHECKS PASSED');
