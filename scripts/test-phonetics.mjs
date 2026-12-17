import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  resolvePhoneticNakshatra,
  PADA_AKSHARA_TABLE,
} from '../src/lib/vedic-phonetics.ts';

function loadNamesFromFiles() {
  const dir = path.join(process.cwd(), 'src/lib/names');
  const records = [];
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.ts'))) {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const m = raw.match(/=\s*(\[[\s\S]*\]);/);
    if (!m) continue;
    for (const r of JSON.parse(m[1])) {
      records.push(r);
    }
  }
  return records;
}

test('108-Pada table has exactly 108 entries covering 27 Nakshatras × 4 Padas', () => {
  assert.equal(PADA_AKSHARA_TABLE.length, 108);
  const nakshatras = new Set(PADA_AKSHARA_TABLE.map((p) => p.nakshatra));
  assert.equal(nakshatras.size, 27);
  for (let i = 0; i < 108; i++) {
    assert.equal(PADA_AKSHARA_TABLE[i].globalPada, i + 1);
  }
});

test('Veer (वीर / Vīra) resolves phonetically to Vi -> Rohini Pada 3 (Vrishabha), not Mrigashira', () => {
  for (const input of [
    { nameLatin: 'Veer', nameNative: 'वीर', iast: 'Vīra' },
    { nameLatin: 'Veer', iast: 'Vīra' },
    { nameLatin: 'Veer' },
  ]) {
    const res = resolvePhoneticNakshatra(input);
    assert.ok(res);
    assert.equal(res.onset, 'vi');
    assert.equal(res.nakshatra, 'Rohini');
    assert.equal(res.pada, 3);
    assert.equal(res.rashi, 'vrishabha');
  }
});

test('Dev (देव / Deva) resolves to De -> Ashlesha Pada 3 (Karka), or Revati Pada 1 when preferredRashi is meena', () => {
  const karka = resolvePhoneticNakshatra({ nameLatin: 'Dev', nameNative: 'देव', iast: 'Deva', preferredRashi: 'karka' });
  assert.ok(karka);
  assert.equal(karka.onset, 'de');
  assert.equal(karka.nakshatra, 'Ashlesha');
  assert.equal(karka.pada, 3);
  assert.equal(karka.rashi, 'karka');

  const meena = resolvePhoneticNakshatra({ nameLatin: 'Deva', nameNative: 'देवा', iast: 'Deva', preferredRashi: 'meena' });
  assert.ok(meena);
  assert.equal(meena.onset, 'de');
  assert.equal(meena.nakshatra, 'Revati');
  assert.equal(meena.pada, 1);
  assert.equal(meena.rashi, 'meena');
});

test('Gargi (गार्गी / Gārgī) resolves to Ga -> Dhanishtha Pada 1 (Makara), not Shatabhisha', () => {
  for (const input of [
    { nameLatin: 'Gargi', nameNative: 'गार्गी', iast: 'Gārgī' },
    { nameLatin: 'Gargi', iast: 'Gārgī' },
    { nameLatin: 'Gargi' },
  ]) {
    const res = resolvePhoneticNakshatra(input);
    assert.ok(res);
    assert.equal(res.onset, 'ga');
    assert.equal(res.nakshatra, 'Dhanishtha');
    assert.equal(res.pada, 1);
    assert.equal(res.rashi, 'makara');
  }
});

test('Hriday (हृदय / Hṛdaya) resolves consistently to approximate Hi -> Punarvasu Pada 4 (Karka)', () => {
  for (const input of [
    { nameLatin: 'Hriday', nameNative: 'हृदय', iast: 'Hṛdaya' },
    { nameLatin: 'Hriday', iast: 'Hṛdaya' },
    { nameLatin: 'Hriday' },
  ]) {
    const res = resolvePhoneticNakshatra(input);
    assert.ok(res);
    assert.equal(res.onset, 'hi');
    assert.equal(res.nakshatra, 'Punarvasu');
    assert.equal(res.pada, 4);
    assert.equal(res.rashi, 'karka');
    assert.equal(res.approximate, true);
  }
});

test('Gautam (गौतम / Gautama) resolves to Go -> Shatabhisha Pada 1 (Kumbha)', () => {
  for (const input of [
    { nameLatin: 'Gautam', nameNative: 'गौतम', iast: 'Gautama' },
    { nameLatin: 'Gautam', iast: 'Gautama' },
    { nameLatin: 'Gautam' },
  ]) {
    const res = resolvePhoneticNakshatra(input);
    assert.ok(res);
    assert.equal(res.onset, 'go');
    assert.equal(res.nakshatra, 'Shatabhisha');
    assert.equal(res.pada, 1);
    assert.equal(res.rashi, 'kumbha');
  }
});

test('Shruti (श्रुति / Śruti) resolves consistently as approximate conjunct -> Shatabhisha Pada 4 (Kumbha)', () => {
  for (const input of [
    { nameLatin: 'Shruti', nameNative: 'श्रुति', iast: 'Śruti' },
    { nameLatin: 'Shruti', iast: 'Śruti' },
    { nameLatin: 'Shruti' },
  ]) {
    const res = resolvePhoneticNakshatra(input);
    assert.ok(res);
    assert.equal(res.onset, 'shru');
    assert.equal(res.nakshatra, 'Shatabhisha');
    assert.equal(res.pada, 4);
    assert.equal(res.rashi, 'kumbha');
    assert.equal(res.approximate, true);
  }
});

test('Kshitij (क्षितिज / Kṣitija) resolves consistently as approximate conjunct -> Shravana Pada 1 (Makara)', () => {
  for (const input of [
    { nameLatin: 'Kshitij', nameNative: 'क्षितिज', iast: 'Kṣitija' },
    { nameLatin: 'Kshitij', iast: 'Kṣitija' },
    { nameLatin: 'Kshitij' },
  ]) {
    const res = resolvePhoneticNakshatra(input);
    assert.ok(res);
    assert.equal(res.onset, 'kshi');
    assert.equal(res.nakshatra, 'Shravana');
    assert.equal(res.pada, 1);
    assert.equal(res.rashi, 'makara');
    assert.equal(res.approximate, true);
  }
});

test('Aarav (आरव / Ārava) resolves to A -> Krittika Pada 1 (Mesha)', () => {
  for (const input of [
    { nameLatin: 'Aarav', nameNative: 'आरव', iast: 'Ārava' },
    { nameLatin: 'Aarav', iast: 'Ārava' },
    { nameLatin: 'Aarav' },
  ]) {
    const res = resolvePhoneticNakshatra(input);
    assert.ok(res);
    assert.equal(res.onset, 'a');
    assert.equal(res.nakshatra, 'Krittika');
    assert.equal(res.pada, 1);
    assert.equal(res.rashi, 'mesha');
  }
});

test('NAMES_DB records for all fixed names match resolvePhoneticNakshatra()', () => {
  const db = loadNamesFromFiles();
  const checkedIds = new Set([
    'me001', 'vr008',
    'ka001', 'ka004', 'ka022', 'ka030', 'ka031', 'ka050', 'ka060', 'ka067', 'ka069', 'ka079',
    'ku001', 'ku006', 'ku045', 'ku070',
    'mn003', 'mn010', 'mn013', 'mn017', 'mn019', 'mn020', 'mn052', 'mn054', 'mn085', 'mn091',
  ]);
  let seen = 0;
  for (const rec of db) {
    if (!checkedIds.has(rec.id)) continue;
    seen++;
    const res = resolvePhoneticNakshatra({
      nameLatin: rec.name_latin,
      nameNative: rec.name_native,
      iast: rec.iast,
      preferredRashi: rec.rashi,
    });
    assert.ok(res, `Failed to resolve ${rec.id} ${rec.name_latin}`);
    assert.equal(rec.rashi, res.rashi, `${rec.id} ${rec.name_latin} rashi mismatch`);
    assert.equal(rec.nakshatra, res.nakshatra, `${rec.id} ${rec.name_latin} nakshatra mismatch`);
    assert.equal(rec.pada, res.pada, `${rec.id} ${rec.name_latin} pada mismatch`);
  }
  assert.equal(seen, checkedIds.size);
});
