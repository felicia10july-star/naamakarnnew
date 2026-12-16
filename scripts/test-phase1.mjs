import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import ts from 'typescript';

const ROOT = path.resolve(import.meta.dirname, '..');
const requireFromRoot = createRequire(path.join(ROOT, 'package.json'));

/**
 * Lightweight TypeScript + `@/` alias loader for testing `src/lib/*` and `src/tools/*`
 * modules directly in Node without emitting build artifacts.
 */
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

const cache = new Map();
const astro = loadTsModule('src/lib/astro.ts', cache);
const kundli = loadTsModule('src/lib/kundli.ts', cache);
const nakshatraCalc = loadTsModule('src/tools/birth-chart-name-letters/nakshatraCalculator.ts', cache);

test('Cusp detector: interior degree is NOT borderline', () => {
  const res = astro.detectPadaCusp(1.6667); // center of Ashwini Pada 1 (0..3.333)
  assert.equal(res.pada, 1);
  assert.equal(res.isCuspBorderline, false);
  assert.equal(res.adjacentPadaSyllables, null);

  const rohiniCenter = astro.detectPadaCusp(45.0); // center of Rohini Pada 2 (43.333..46.667)
  assert.equal(rohiniCenter.pada, 2);
  assert.equal(rohiniCenter.isCuspBorderline, false);
  assert.equal(rohiniCenter.adjacentPadaSyllables, null);
});

test('Cusp detector: ±1° near upper and lower 3°20\' Pada boundaries sets isCuspBorderline & adjacentPadaSyllables', () => {
  // Just below Ashwini Pada 1/2 boundary (3.3333°)
  const upperEdge = astro.detectPadaCusp(2.8);
  assert.equal(upperEdge.pada, 1);
  assert.equal(upperEdge.isCuspBorderline, true);
  assert.deepEqual(upperEdge.adjacentPadaSyllables, ['Che']);

  // Just above Ashwini Pada 1/2 boundary (3.3333°)
  const lowerEdge = astro.detectPadaCusp(3.9);
  assert.equal(lowerEdge.pada, 2);
  assert.equal(lowerEdge.isCuspBorderline, true);
  assert.deepEqual(lowerEdge.adjacentPadaSyllables, ['Chu']);
});

test('Cusp detector: handles 0° / 360° zodiac wraparound (Revati Pada 4 <-> Ashwini Pada 1)', () => {
  const nearZero = astro.detectPadaCusp(0.4);
  assert.equal(nearZero.pada, 1);
  assert.equal(nearZero.isCuspBorderline, true);
  assert.deepEqual(nearZero.adjacentPadaSyllables, ['Chi']);

  const near360 = astro.detectPadaCusp(359.5);
  assert.equal(near360.pada, 4);
  assert.equal(near360.isCuspBorderline, true);
  assert.deepEqual(near360.adjacentPadaSyllables, ['Chu']);
});

test('Unified AstrologyContext contract: birthTimeKnown=false strictly sets lagna=null across Rashi, Kundli, and 108-Syllable engines', () => {
  const rashiOut = astro.getAstrologyContextFromDOB('2025-05-15', '10:30', 'Mumbai', false);
  assert.equal(rashiOut.context.birthTimeKnown, false);
  assert.equal(rashiOut.context.lagna, null);
  assert.equal(rashiOut.context.manglikStatus, null);
  assert.ok(Array.isArray(rashiOut.context.namaakshara) && rashiOut.context.namaakshara.length > 0);
  assert.ok(Array.isArray(rashiOut.context.rashiFallbackLetters) && rashiOut.context.rashiFallbackLetters.length > 0);

  const kundliOut = kundli.computeClientKundli({
    dob: '2025-05-15',
    time: '10:30',
    place: 'Mumbai',
    birthTimeKnown: false,
  });
  assert.equal(kundliOut.ascendant, undefined);
  assert.equal(kundliOut.astrologyContext.birthTimeKnown, false);
  assert.equal(kundliOut.astrologyContext.lagna, null);
  assert.equal(kundliOut.astrologyContext.manglikStatus, null);
  assert.equal(kundliOut.planets.some((p) => p.name === 'Ascendant'), false);

  const dob108Out = nakshatraCalc.calculateBirthChartNamaakshar(
    '2025-05-15',
    '10:30',
    true, // isApproximate
    'Mumbai',
    19.076,
    72.8777,
    5.5,
    'Boy'
  );
  assert.equal(dob108Out.ascendantRashi, undefined);
  assert.equal(dob108Out.astrologyContext.birthTimeKnown, false);
  assert.equal(dob108Out.astrologyContext.lagna, null);
});

test('Unified AstrologyContext contract: birthTimeKnown=true populates lagna & omits raw PII keys', () => {
  const kundliOut = kundli.computeClientKundli({
    dob: '2025-05-15',
    time: '10:30',
    place: 'Mumbai',
    birthTimeKnown: true,
  });
  const ctx = kundliOut.astrologyContext;
  assert.equal(ctx.birthTimeKnown, true);
  assert.equal(typeof ctx.lagna, 'string');
  assert.ok((ctx.lagna || '').length > 0);
  assert.ok(typeof ctx.moonLongitude === 'number');
  assert.ok([1, 2, 3, 4].includes(ctx.pada));
  for (const forbidden of ['dob', 'time', 'timeStr', 'place', 'placeName', 'latitude', 'longitude']) {
    assert.equal(forbidden in ctx, false, `AstrologyContext must not expose PII key '${forbidden}'`);
  }

  const dob108Out = nakshatraCalc.calculateBirthChartNamaakshar(
    '2025-05-15',
    '10:30',
    false,
    'Mumbai',
    19.076,
    72.8777,
    5.5,
    'Girl'
  );
  assert.equal(dob108Out.astrologyContext.birthTimeKnown, true);
  assert.equal(typeof dob108Out.astrologyContext.lagna, 'string');
});

test('Editorial cleanup: no NRI TODO placeholder and standardized Chaldean 1-8 mapping', () => {
  const blogPageSrc = fs.readFileSync(path.join(ROOT, 'src', 'app', '[lang]', 'blog', '[slug]', 'page.tsx'), 'utf8');
  const blogPostsSrc = fs.readFileSync(path.join(ROOT, 'src', 'lib', 'blog-posts.ts'), 'utf8');
  const combined = `${blogPageSrc}\n${blogPostsSrc}`;
  assert.equal(combined.includes('TODO: add reviewed pronunciation-friendly names section'), false);
  assert.equal(combined.includes('wait is this right?'), false);
  assert.ok(blogPostsSrc.includes('6 (U, V, W), 7 (O, Z), and 8 (F, P)'));
});

test('Privacy & Terms disclosures cover client-compute vs stateless AI chat, cookies/analytics, and children data without stray CJK chars', () => {
  const privacySrc = fs.readFileSync(path.join(ROOT, 'src', 'app', '[lang]', 'privacy', 'page.tsx'), 'utf8');
  const termsSrc = fs.readFileSync(path.join(ROOT, 'src', 'app', '[lang]', 'terms', 'page.tsx'), 'utf8');
  const consentSrc = fs.readFileSync(path.join(ROOT, 'src', 'components', 'chat', 'ChatConsentGate.tsx'), 'utf8');

  for (const src of [privacySrc, termsSrc, consentSrc]) {
    assert.equal(/[\u4E00-\u9FFF]/.test(src), false, 'Stray CJK character detected');
  }
  assert.ok(privacySrc.includes('AstrologyContext'));
  assert.ok(privacySrc.includes('sessionStorage'));
  assert.ok(privacySrc.includes('Children'));
  assert.ok(termsSrc.includes('medical diagnoses'));
  assert.ok(termsSrc.includes('unverified'));
});

test('Ank Shastra Moolank & Bhagyank: deterministic local reduction & zero reduction-string leakage', () => {
  const ac = loadTsModule('src/lib/astrology-context.ts');
  const sec = loadTsModule('src/lib/chatbot/server/security.ts');

  const sample = ac.calculateBirthNumerologyFromDob('2025-05-15');
  assert.deepEqual(sample, {
    moolank: 6,
    moolankReduction: '15 -> 1 + 5 = 6',
    bhagyank: 2,
    bhagyankReduction: '1 + 5 + 0 + 5 + 2 + 0 + 2 + 5 = 20 -> 2 + 0 = 2',
  });
  assert.equal(ac.calculateBirthNumerologyFromDob('2025-13-01'), null);

  const kundliOut = kundli.computeClientKundli({
    dob: '2025-05-15',
    birthTimeKnown: false,
  });
  assert.deepEqual(kundliOut.astrologyContext.numerology, { moolank: 6, bhagyank: 2 });
  assert.equal('moolankReduction' in kundliOut.astrologyContext, false);
  assert.equal('bhagyankReduction' in kundliOut.astrologyContext, false);

  const rejected = sec.sanitizeChatRequestPayload({
    language: 'en',
    messages: [{ role: 'user', content: 'Check numerology' }],
    astrologyContext: {
      ...kundliOut.astrologyContext,
      numerology: { moolank: 6, bhagyank: 2, moolankReduction: '15 -> 1 + 5 = 6' },
    },
  });
  assert.equal(rejected.ok, false);
  assert.ok(rejected.error.includes('Privacy violation'));

  const accepted = sec.sanitizeChatRequestPayload({
    language: 'en',
    messages: [{ role: 'user', content: 'Check numerology' }],
    astrologyContext: kundliOut.astrologyContext,
  });
  assert.equal(accepted.ok, true);
  assert.deepEqual(accepted.data.astrologyContext.numerology, { moolank: 6, bhagyank: 2 });
});
