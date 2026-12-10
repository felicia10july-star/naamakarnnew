import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import ts from 'typescript';

const ROOT = path.resolve(import.meta.dirname, '..');
const requireFromRoot = createRequire(path.join(ROOT, 'package.json'));

function loadTsModule(relOrAbsPath, cache = new Map()) {
  const absPath = path.isAbsolute(relOrAbsPath)
    ? relOrAbsPath
    : path.join(ROOT, relOrAbsPath);

  if (cache.has(absPath)) {
    return cache.get(absPath).exports;
  }

  if (absPath.endsWith('.json')) {
    const parsed = JSON.parse(fs.readFileSync(absPath, 'utf8'));
    cache.set(absPath, { exports: parsed });
    return parsed;
  }

  const source = fs.readFileSync(absPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      resolveJsonModule: true,
    },
  });

  const mod = { exports: {} };
  cache.set(absPath, mod);

  const customRequire = (spec) => {
    let targetPath = null;
    if (spec.startsWith('@/')) {
      targetPath = path.join(ROOT, 'src', spec.slice(2));
    } else if (spec.startsWith('./') || spec.startsWith('../')) {
      targetPath = path.resolve(path.dirname(absPath), spec);
    } else {
      return requireFromRoot(spec);
    }

    const candidates = [
      targetPath,
      `${targetPath}.ts`,
      `${targetPath}.tsx`,
      `${targetPath}.json`,
      path.join(targetPath, 'index.ts'),
      path.join(targetPath, 'index.tsx'),
    ];
    for (const c of candidates) {
      if (fs.existsSync(c) && fs.statSync(c).isFile()) {
        return loadTsModule(c, cache);
      }
    }
    throw new Error(`Cannot resolve module '${spec}' from ${absPath}`);
  };

  const fn = new Function('require', 'module', 'exports', '__filename', '__dirname', transpiled.outputText);
  fn(customRequire, mod, mod.exports, absPath, path.dirname(absPath));
  return mod.exports;
}

const tools = loadTsModule('src/lib/chatbot/tools/index.ts');

test('query_names_db: exact Pada syllable match + NRI phonetic filters (maxSyllableCount, no retroflex, vowel ending)', () => {
  const res = tools.queryNamesDb({
    nakshatraPadaSyllable: ['Vi'],
    gender: 'Girl',
    maxSyllableCount: 3,
    phoneticFlags: {
      excludeRetroflexClusters: true,
      requireVowelEnding: true,
      nriFriendlyOnly: true,
    },
    limit: 10,
  });

  assert.ok(res.returnedCount > 0, 'Expected NRI-filtered Vi Girl matches');
  for (const r of res.results) {
    assert.ok(r.phoneticFlags.syllableCount <= 3);
    assert.equal(r.phoneticFlags.hasRetroflexCluster, false);
    assert.equal(r.phoneticFlags.endsWithVowel, true);
    assert.equal(r.matchScope, 'exact_pada_syllable');
  }
});

test('query_names_db: gracefully falls back to Rashi letters when rare Pada syllable has no exact catalog match', () => {
  const res = tools.queryNamesDb({
    nakshatraPadaSyllable: ['Chu'],
    rashiFallbackLetters: ['A', 'L', 'E', 'I'],
    gender: 'Girl',
    limit: 8,
  });

  assert.ok(res.returnedCount > 0);
  assert.ok(res.syllableMatchNote);
  assert.ok(res.results.some((r) => r.matchScope === 'rashi_fallback_letter'));
});

test('query_names_db: supports Master Number 11 / 22 / 33 filtering and regional tradition modes', () => {
  const master11 = tools.queryNamesDb({ chaldeanDestinyNumber: 11, limit: 30 });
  assert.ok(master11.returnedCount > 0);
  const master11A = tools.queryNamesDb({ nakshatraPadaSyllable: ['Aa'], chaldeanDestinyNumber: 11, limit: 10 });
  assert.ok(master11A.results.some((r) => r.name === 'Aarav'));
  for (const r of master11.results) {
    assert.equal(r.chaldeanDestinyNumber, 11);
    assert.equal(r.isMasterDestiny, true);
  }

  const master22 = tools.queryNamesDb({ chaldeanDestinyNumber: 22, limit: 10 });
  for (const r of master22.results) {
    assert.equal(r.chaldeanDestinyNumber, 22);
    assert.equal(r.isMasterDestiny, true);
  }

  const tamilRes = tools.queryNamesDb({ regionalTradition: 'Tamil', limit: 5 });
  assert.equal(tamilRes.traditionMatchMode, 'exact_metadata');
  assert.ok(tamilRes.returnedCount > 0);

  const teluguRes = tools.queryNamesDb({ regionalTradition: 'Telugu', limit: 5 });
  assert.equal(teluguRes.traditionMatchMode, 'sanskrit_pan_indian_fallback');
  assert.ok(teluguRes.results[0].traditionNote);
});

test('calculate_full_name_destiny: evaluates compound numbers & Master Numbers 11, 22, 33 using canonical 1-8 map', () => {
  const aarav = tools.calculateFullNameDestiny({ fullName: 'Aarav' });
  assert.equal(aarav.compoundNumber, 11);
  assert.equal(aarav.destinyNumber, 11);
  assert.equal(aarav.isMasterNumber, true);
  assert.equal(aarav.reducedSingleDigit, 2);

  // Full name reducing to 11 (29 -> 11)
  const aaravVerma = tools.calculateFullNameDestiny({ firstName: 'Aarav', surname: 'Verma' });
  assert.equal(aaravVerma.compoundNumber, 29);
  assert.equal(aaravVerma.destinyNumber, 11);
  assert.equal(aaravVerma.isMasterNumber, true);

  // Master 22: Priya (8+2+1+1+1=13) + Nair (5+1+1+2=9) = 22
  const priyaNair = tools.calculateFullNameDestiny({ fullName: 'Priya Nair' });
  assert.equal(priyaNair.compoundNumber, 22);
  assert.equal(priyaNair.destinyNumber, 22);
  assert.equal(priyaNair.isMasterNumber, true);
  assert.equal(priyaNair.wordBreakdown.length, 2);

  // Master 33: Kavya (2+1+6+1+1=11) + Kulkarni (2+6+3+2+1+2+5+1=22) = 33
  const kavyaKulkarni = tools.calculateFullNameDestiny({ fullName: 'Kavya Kulkarni' });
  assert.equal(kavyaKulkarni.compoundNumber, 33);
  assert.equal(kavyaKulkarni.destinyNumber, 33);
  assert.equal(kavyaKulkarni.isMasterNumber, true);

  // Canonical F=8, O=7, P=8, Z=7 verification
  const fopz = tools.calculateFullNameDestiny({ fullName: 'Fopz' });
  assert.equal(fopz.compoundNumber, 8 + 7 + 8 + 7);
  assert.deepEqual(
    fopz.letterBreakdown.map((l) => [l.letter, l.value]),
    [['F', 8], ['O', 7], ['P', 8], ['Z', 7]]
  );
});

test('blend_parent_names: cross-checks Nakshatra syllables & Chaldean Destiny cleanly', () => {
  const out = tools.blendParentNames({
    fatherName: 'Rahul',
    motherName: 'Priya',
    gender: 'boy',
    nakshatraPadaSyllables: ['Ri', 'Ra'],
    rashiFallbackLetters: ['R', 'T'],
    limit: 8,
  });

  assert.ok(out.returnedCount > 0);
  const top = out.results[0];
  assert.equal(top.fatherContributionPercent + top.motherContributionPercent, 100);
  assert.ok(typeof top.chaldeanDestinyNumber === 'number');
  if (out.nakshatraAlignedCount > 0) {
    assert.equal(top.matchesNakshatraSyllable, true);
  }
});

test('get_namkaran_muhurta: enforces explicit consent gate, handles invalid input, and caches by date + rounded coords', async () => {
  tools.clearMuhurtaCacheForTests();

  const gated = await tools.getNamkaranMuhurta({
    ceremonyDate: '2026-12-21',
    city: 'Mumbai',
    consentConfirmed: false,
  });
  assert.equal(gated.status, 'consent_required');
  assert.equal(gated.requiresExplicitConsent, true);
  assert.equal(gated.data, null);
  assert.equal(tools.getMuhurtaCacheSizeForTests(), 0);

  const invalid = await tools.getNamkaranMuhurta({
    ceremonyDate: '2026-02-31',
    city: 'Mumbai',
    consentConfirmed: true,
  });
  assert.equal(invalid.status, 'invalid_input');

  const first = await tools.getNamkaranMuhurta({
    ceremonyDate: '2026-12-21',
    city: 'Mumbai',
    consentConfirmed: true,
    babyNakshatra: 'Ashwini',
  });
  assert.equal(first.status, 'ok');
  assert.equal(first.cacheHit, false);
  assert.equal(first.cacheKey, '2026-12-21|19.08,72.88');
  assert.equal(first.data.isStub, true);
  assert.equal(first.data.weekday, 'Monday');

  const second = await tools.getNamkaranMuhurta({
    ceremonyDate: '2026-12-21',
    city: 'Mumbai',
    consentConfirmed: true,
  });
  assert.equal(second.status, 'ok');
  assert.equal(second.cacheHit, true);
  assert.equal(second.cacheKey, first.cacheKey);
  assert.equal(tools.getMuhurtaCacheSizeForTests(), 1);
});

test('CHATBOT_TOOL_SCHEMAS & dispatcher cover all 4 Phase 2 tools with strict parameter schemas', async () => {
  assert.equal(tools.CHATBOT_TOOL_SCHEMAS.length, 4);
  for (const s of tools.CHATBOT_TOOL_SCHEMAS) {
    assert.equal(s.type, 'function');
    assert.ok(s.function.name);
    assert.equal(s.function.parameters.type, 'object');
    assert.equal(s.function.parameters.additionalProperties, false);
  }

  const destinyOut = await tools.executeChatbotTool('calculate_full_name_destiny', { fullName: 'Aarav' });
  assert.equal(destinyOut.destinyNumber, 11);
});
