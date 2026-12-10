import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.join(__dirname, '..');
const nextAppDir = path.join(root, '.next', 'server', 'app');

const isDryRun = process.argv.includes('--dry-run');
const HOST = 'naamakaran.com';

// Resolve IndexNow key from env var OR public/<hex32>.txt
let key = (process.env.INDEXNOW_KEY || '').trim();
if (!key && fs.existsSync(path.join(root, 'public'))) {
  const txtFiles = fs
    .readdirSync(path.join(root, 'public'))
    .filter((f) => /^[a-f0-9]{16,128}\.txt$/i.test(f));
  if (txtFiles.length > 0) {
    key = fs.readFileSync(path.join(root, 'public', txtFiles[0]), 'utf8').trim();
  }
}

if (!key || key.includes('TODO') || key.includes('PLACEHOLDER')) {
  console.error('❌ IndexNow key not configured yet.');
  console.error('Setup instructions:');
  console.error('  1. Generate an IndexNow key (32 lowercase hex chars, e.g., openssl rand -hex 16).');
  console.error('  2. Save that exact key string inside public/<YOUR_KEY>.txt and remove public/indexnow-key-placeholder.txt.');
  console.error('  3. Deploy so https://naamakaran.com/<YOUR_KEY>.txt returns 200.');
  console.error('  4. Run: INDEXNOW_KEY=<YOUR_KEY> npm run indexnow');
  if (!isDryRun) process.exit(1);
}

// Collect URLs from built sitemaps (or fallback to sitemap index check)
const sitemapDir = path.join(nextAppDir, 'sitemap');
const urls = new Set();

if (fs.existsSync(sitemapDir)) {
  for (const file of fs.readdirSync(sitemapDir)) {
    if (!file.endsWith('.xml.body')) continue;
    const xml = fs.readFileSync(path.join(sitemapDir, file), 'utf8');
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      urls.add(m[1]);
    }
  }
} else {
  console.error('Built sitemaps not found. Run `npm run build` first.');
  process.exit(1);
}

const urlList = Array.from(urls);
console.log(`Collected ${urlList.length} canonical sitemap URLs for IndexNow.`);

const payload = {
  host: HOST,
  key: key || 'DRY_RUN_PLACEHOLDER_KEY',
  keyLocation: `https://${HOST}/${key || 'DRY_RUN_PLACEHOLDER_KEY'}.txt`,
  urlList,
};

if (isDryRun) {
  console.log('Dry run enabled — payload prepared (first 5 URLs):');
  console.log(JSON.stringify({ ...payload, urlList: urlList.slice(0, 5) }, null, 2));
  process.exit(0);
}

async function submit() {
  const endpoint = 'https://api.indexnow.org/indexnow';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  console.log(`IndexNow response (${res.status} ${res.statusText}): ${text || '(OK)'}`);
  if (!res.ok) process.exit(1);
}

submit().catch((err) => {
  console.error('IndexNow submission error:', err);
  process.exit(1);
});
