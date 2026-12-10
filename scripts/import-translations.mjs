import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.join(__dirname, '..');

const inputPath = process.argv[2];
if (!inputPath) {
  console.error('Usage: npm run import:translations -- <path-to-csv-or-json>');
  process.exit(1);
}

const resolvedInput = path.isAbsolute(inputPath) ? inputPath : path.join(root, inputPath);
if (!fs.existsSync(resolvedInput)) {
  console.error(`Input file not found: ${resolvedInput}`);
  process.exit(1);
}

// Collect valid name IDs from src/lib/names/*.ts
const validIds = new Set();
const namesDir = path.join(root, 'src', 'lib', 'names');
for (const file of fs.readdirSync(namesDir).filter((f) => f.endsWith('.ts'))) {
  const txt = fs.readFileSync(path.join(namesDir, file), 'utf8');
  for (const m of txt.matchAll(/"id"\s*:\s*"([^"]+)"/g)) {
    validIds.add(m[1]);
  }
}

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

const ALLOWED_LANGS = new Set(['hi', 'mr']);
const targetJsonPath = path.join(root, 'src', 'data', 'reviewed-translations.json');
const existing = fs.existsSync(targetJsonPath)
  ? JSON.parse(fs.readFileSync(targetJsonPath, 'utf8'))
  : {};

let importedCount = 0;
let reviewedCount = 0;

if (resolvedInput.endsWith('.json')) {
  const raw = JSON.parse(fs.readFileSync(resolvedInput, 'utf8'));
  for (const [id, langsObj] of Object.entries(raw)) {
    if (!validIds.has(id)) {
      throw new Error(`Unknown name id in JSON: ${id}`);
    }
    if (!existing[id]) existing[id] = {};
    for (const [lang, rec] of Object.entries(langsObj)) {
      if (!ALLOWED_LANGS.has(lang)) {
        throw new Error(`Unsupported translation locale "${lang}" for ${id}. Allowed: hi, mr`);
      }
      const reviewed = rec.translationReviewed === true;
      if (reviewed && (!rec.meaning?.trim() || !rec.spellingNative?.trim() || !rec.transliteration?.trim())) {
        throw new Error(`Reviewed translation for ${id}/${lang} must include meaning, spellingNative, and transliteration.`);
      }
      existing[id][lang] = {
        translationReviewed: reviewed,
        meaning: (rec.meaning || '').trim(),
        shortIntro: (rec.shortIntro || '').trim() || undefined,
        spellingNative: (rec.spellingNative || '').trim(),
        transliteration: (rec.transliteration || '').trim(),
      };
      importedCount++;
      if (reviewed) reviewedCount++;
    }
  }
} else {
  const lines = fs
    .readFileSync(resolvedInput, 'utf8')
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0);
  if (lines.length < 1) {
    throw new Error('CSV file is empty');
  }
  const headers = parseCsvLine(lines[0]);
  const requiredHeaders = ['id', 'lang', 'translationReviewed', 'meaning', 'shortIntro', 'spellingNative', 'transliteration'];
  for (const rh of requiredHeaders) {
    if (!headers.includes(rh)) {
      throw new Error(`Missing required CSV header: ${rh}`);
    }
  }
  const idx = Object.fromEntries(headers.map((h, i) => [h, i]));

  for (let r = 1; r < lines.length; r++) {
    const cols = parseCsvLine(lines[r]);
    const id = cols[idx.id] || '';
    const lang = cols[idx.lang] || '';
    const reviewed = (cols[idx.translationReviewed] || '').toLowerCase() === 'true';
    const meaning = cols[idx.meaning] || '';
    const shortIntro = cols[idx.shortIntro] || '';
    const spellingNative = cols[idx.spellingNative] || '';
    const transliteration = cols[idx.transliteration] || '';

    if (!validIds.has(id)) {
      throw new Error(`Row ${r + 1}: Unknown name id "${id}"`);
    }
    if (!ALLOWED_LANGS.has(lang)) {
      throw new Error(`Row ${r + 1}: Unsupported lang "${lang}". Allowed: hi, mr`);
    }
    if (reviewed && (!meaning || !spellingNative || !transliteration)) {
      throw new Error(`Row ${r + 1} (${id}/${lang}): translationReviewed=true requires meaning, spellingNative, and transliteration.`);
    }

    if (!existing[id]) existing[id] = {};
    existing[id][lang] = {
      translationReviewed: reviewed,
      meaning,
      ...(shortIntro ? { shortIntro } : {}),
      spellingNative,
      transliteration,
    };
    importedCount++;
    if (reviewed) reviewedCount++;
  }
}

fs.writeFileSync(targetJsonPath, JSON.stringify(existing, null, 2) + '\n', 'utf8');
console.log(`Imported ${importedCount} translation records (${reviewedCount} marked translationReviewed=true) into src/data/reviewed-translations.json`);
