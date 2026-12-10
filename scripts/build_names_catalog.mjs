import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHALDEAN_MAP = {
  a: 1, i: 1, j: 1, q: 1, y: 1,
  b: 2, k: 2, r: 2,
  c: 3, g: 3, l: 3, s: 3,
  d: 4, m: 4, t: 4,
  e: 5, h: 5, n: 5, x: 5,
  u: 6, v: 6, w: 6,
  o: 7, z: 7,
  f: 8, p: 8
};

export function calcChaldean(name) {
  const clean = name.toLowerCase().replace(/[^a-z]/g, '');
  let sum = 0;
  for (const c of clean) sum += CHALDEAN_MAP[c] || 0;
  while (sum > 9) {
    sum = sum.toString().split('').reduce((a, b) => a + parseInt(b, 10), 0);
  }
  return sum || 1;
}

export function buildEntry(rashi, idPrefix, idx, raw) {
  const id = `${idPrefix}${String(idx + 1).padStart(3, '0')}`;
  const destiny = calcChaldean(raw.name_latin);
  const nri = raw.name_latin.length <= 7 && !raw.name_latin.includes('thh') && !raw.name_latin.includes('ksh');
  const appeal = raw.classification === 'Modern' ? 'High' : raw.classification === 'Mythological' ? 'Classic' : 'Medium';
  const globalComp = raw.name_latin.length <= 5 ? 'Excellent' : raw.name_latin.length <= 7 ? 'Good' : 'Fair';
  const score = Math.floor(75 + (idx % 23));

  return {
    id,
    name_latin: raw.name_latin,
    name_native: raw.name_native,
    gender: raw.gender,
    meaning: raw.meaning,
    rashi,
    nakshatra: raw.nakshatra || 'Ashwini',
    pada: raw.pada || ((idx % 4) + 1),
    syllable_root: raw.syllable_root,
    chaldean_destiny: destiny,
    classification: raw.classification || 'Traditional',
    pronunciation: raw.pronunciation || raw.name_latin,
    iast: raw.iast || raw.name_latin,
    etymologyRoot: raw.etymologyRoot || 'Sanskrit root',
    scripturalCitation: raw.scripturalCitation || 'Vedic Tradition / Amarakosha',
    modernPopularityScore: score,
    modern_appeal: appeal,
    global_compatibility: globalComp,
    nri_friendliness: nri ? 'Excellent' : 'Good',
    nriFriendly: nri,
    cultural_context: raw.cultural_context || `${raw.name_latin} is an auspicious Vedic name reflecting grace, spiritual alignment, and timeless cultural heritage.`,
    spiritual_significance: raw.spiritual_significance || `Vibrates with cosmic energy aligned to ${raw.syllable_root} Namaakshara, fostering harmony and inner vitality.`
  };
}

export function writeRashiFile(rashiKey, varName, list) {
  const outPath = path.join(__dirname, `../src/lib/names/${rashiKey}.ts`);
  const content = `import { NameRecord } from '../names-db';\n\nexport const ${varName}: NameRecord[] = ${JSON.stringify(list, null, 2)};\n`;
  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`Written ${list.length} names for ${rashiKey} -> ${outPath}`);
}
