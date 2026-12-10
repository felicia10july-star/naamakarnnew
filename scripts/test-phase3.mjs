import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT, loadTsModule } from './lib/load-ts.mjs';
import {
  EMBEDDING_MODEL,
  buildEmbeddingRequestPayload,
  ingestEditorialCorpus,
} from './ingest-rag.mjs';

const corpusMod = loadTsModule('src/lib/chatbot/rag/corpus.ts');
const retrieverMod = loadTsModule('src/lib/chatbot/rag/retriever.ts');
const promptMod = loadTsModule('src/lib/chatbot/system-prompt.ts');
const localesMod = loadTsModule('src/lib/seo/locales.ts');
const astroMod = loadTsModule('src/lib/astro.ts');

test('editorial corpus: covers all 27 Nakshatras, 12 Rashis, cultural/Amarakosha notes, and all 10 languages', () => {
  const chunks = corpusMod.buildEditorialCorpus();
  assert.ok(chunks.length >= 180, `Expected >=180 editorial chunks, got ${chunks.length}`);

  const enNakshatras = chunks.filter(
    (c) => c.language === 'en' && c.topic === 'nakshatra'
  );
  assert.equal(enNakshatras.length, 27, 'Expected 27 English Nakshatra profile chunks');

  for (const rashi of astroMod.RASHI_LIST) {
    const hasGuide = chunks.some(
      (c) => c.id === `rashi-${rashi.key}-guide` && c.language === 'en' && c.topic === 'rashi'
    );
    assert.ok(hasGuide, `Missing Rashi guide chunk for ${rashi.key}`);
  }

  for (const lang of localesMod.ALL_LOCALES) {
    const countForLang = chunks.filter((c) => c.language === lang).length;
    assert.ok(countForLang >= 2, `Expected >=2 chunks for language '${lang}', got ${countForLang}`);
  }

  const hasAmarakosha = chunks.some(
    (c) =>
      c.topic === 'etymology_methodology' &&
      c.text.includes('Amarakosha') &&
      c.text.includes('Monier Monier-Williams')
  );
  assert.ok(hasAmarakosha, 'Missing Amarakosha and Monier-Williams methodology chunk');

  const hasNamkaran = chunks.some((c) => c.id.startsWith('blog-namkaran-sanskar-guide'));
  const hasNri = chunks.some((c) => c.id.startsWith('blog-nri-baby-names'));
  const hasSouthIndian = chunks.some((c) => c.id.startsWith('blog-south-indian-naming-traditions'));
  assert.ok(hasNamkaran && hasNri && hasSouthIndian, 'Missing required blog cultural guides');

  // Ensure no placeholder TODOs or stale 1200+ count leaked into RAG corpus
  for (const c of chunks) {
    assert.equal(/\bTODO\b/.test(c.text), false, `Found TODO marker in chunk ${c.id}`);
    assert.equal(/1,?200\+/.test(c.text), false, `Found stale 1200+ count in chunk ${c.id}`);
  }
});

test('committed rag-index.json: valid schema, metadata, and 10-language coverage', () => {
  const indexPath = path.join(ROOT, 'src', 'data', 'rag-index.json');
  assert.ok(fs.existsSync(indexPath), 'Missing committed src/data/rag-index.json');
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));

  assert.equal(index.schemaVersion, 1);
  assert.equal(index.embeddingModel, 'text-embedding-3-small');
  assert.ok(Array.isArray(index.chunks) && index.chunks.length >= 180);
  for (const lang of localesMod.ALL_LOCALES) {
    assert.ok(
      (index.stats?.byLanguage?.[lang] || 0) >= 2,
      `rag-index.json stats missing coverage for '${lang}'`
    );
  }
});

test('ingest-rag: builds text-embedding-3-small batches and stores dense vectors via mocked API', async () => {
  const payload = buildEmbeddingRequestPayload(['hello world'], EMBEDDING_MODEL);
  assert.equal(payload.model, 'text-embedding-3-small');
  assert.equal(payload.encoding_format, 'float');

  const calls = [];
  const mockFetch = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, model: body.model, count: body.input.length });
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          data: body.input.map((_, index) => ({
            index,
            embedding: [index + 1, 0.5, 0.25, 0.125],
          })),
        };
      },
    };
  };

  const result = await ingestEditorialCorpus({
    dryRun: false,
    apiKey: 'mock-openai-key-for-test',
    batchSize: 100,
    fetchImpl: mockFetch,
    writeFile: false,
  });

  assert.equal(result.embeddingModel, 'text-embedding-3-small');
  assert.equal(result.hasEmbeddings, true);
  assert.equal(result.dimensions, 4);
  assert.ok(calls.length >= 2, 'Expected batched OpenAI embedding calls');
  assert.ok(calls.every((c) => c.model === 'text-embedding-3-small'));
  assert.ok(result.chunks.every((c) => Array.isArray(c.embedding) && c.embedding.length === 4));
});

test('retriever: cosineSimilarity math, dense+hybrid scoring, and strict language filtering', () => {
  assert.equal(Number(retrieverMod.cosineSimilarity([1, 0, 0], [1, 0, 0]).toFixed(6)), 1);
  assert.equal(retrieverMod.cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(retrieverMod.cosineSimilarity([1, 0], [-1, 0]), -1);
  assert.equal(retrieverMod.cosineSimilarity([1, 0], [1, 0, 0]), 0);

  const syntheticIndex = {
    schemaVersion: 1,
    embeddingModel: 'text-embedding-3-small',
    dimensions: 3,
    hasEmbeddings: true,
    generatedAt: '2026-12-10T00:00:00.000Z',
    stats: { totalChunks: 3, byLanguage: { hi: 1, ta: 1, en: 1 }, byTopic: { rashi: 3 } },
    chunks: [
      {
        id: 'hi-chunk',
        language: 'hi',
        topic: 'rashi',
        title: 'मेष राशि नामकरण',
        sourcePath: '/hi/rashi/mesha',
        text: 'नक्षत्र और राशि के आधार पर नामकरण मार्गदर्शन।',
        keywords: ['मेष', 'राशि', 'hi'],
        embedding: [0.95, 0.05, 0],
      },
      {
        id: 'ta-chunk',
        language: 'ta',
        topic: 'rashi',
        title: 'மேஷ ராசி வழிகாட்டி',
        sourcePath: '/ta/rashi/mesha',
        text: 'நட்சத்திரம் மற்றும் ராசி பெயர் வழிகாட்டி.',
        keywords: ['ராசி', 'ta'],
        embedding: [1, 0, 0],
      },
      {
        id: 'en-chunk',
        language: 'en',
        topic: 'rashi',
        title: 'Mesha Rashi Guide',
        sourcePath: '/en/rashi/mesha',
        text: 'Mesha Rashi ruled by Mars with syllables A, L, E, I.',
        keywords: ['mesha', 'rashi', 'mars'],
        embedding: [0.2, 0.8, 0],
      },
    ],
  };

  const hiDenseHits = retrieverMod.retrieveEditorialContext({
    query: 'राशि',
    language: 'hi',
    topK: 3,
    queryEmbedding: [0.98, 0.02, 0],
    indexOverride: syntheticIndex,
  });

  assert.equal(hiDenseHits[0].chunk.id, 'hi-chunk');
  assert.equal(hiDenseHits[0].matchMode, 'hybrid_combined');
  assert.equal(hiDenseHits[0].languageMatched, true);
  // Strict language hygiene: Hindi query must NEVER leak Tamil chunks
  assert.equal(
    hiDenseHits.some((h) => h.chunk.language === 'ta'),
    false,
    'Hindi query leaked Tamil chunk'
  );
});

test('retriever: offline hybrid retrieval finds exact English and Indic regional editorial chunks', () => {
  const rohiniHits = retrieverMod.retrieveEditorialContext({
    query: 'Rohini Nakshatra 4 padas Va Vi Vu syllables deity',
    language: 'en',
    topic: 'nakshatra',
    topK: 3,
  });
  assert.ok(rohiniHits.length >= 1);
  assert.equal(rohiniHits[0].chunk.id, 'nakshatra-rohini');

  const southHits = retrieverMod.retrieveEditorialContext({
    query: 'South Indian baby naming traditions patronymic village initial Gotra',
    language: 'en',
    topK: 3,
  });
  assert.ok(
    southHits.some((h) => h.chunk.id.startsWith('blog-south-indian-naming-traditions')),
    'Expected South Indian traditions guide in top 3'
  );

  const etymologyHits = retrieverMod.retrieveEditorialContext({
    query: 'Amarakosha Monier-Williams Rigveda verification',
    language: 'en',
    topK: 3,
  });
  assert.ok(
    etymologyHits.some((h) => h.chunk.id === 'etymology-amarakosha-monier-williams'),
    'Expected Amarakosha/Monier-Williams chunk in top 3'
  );

  const regionalQueries = [
    { lang: 'hi', q: 'नक्षत्र राशि जन्म कुंडली नामाक्षर' },
    { lang: 'ta', q: 'நட்சத்திரம் ராசி பெயர் எழுத்து' },
    { lang: 'te', q: 'నక్షత్రం రాశి నామాక్షరం' },
    { lang: 'kn', q: 'ನಕ್ಷತ್ರ ರಾಶಿ ನಾಮಾಕ್ಷರ' },
    { lang: 'ml', q: 'നക്ഷത്രം രാശി അക്ഷരങ്ങൾ' },
    { lang: 'bn', q: 'নক্ষত্র রাশি নামাಕ್ಷর নাম' },
    { lang: 'gu', q: 'નક્ષત્ર રાશિ નામાક્ષર' },
    { lang: 'pa', q: 'ਨਕਸ਼ੱਤਰ ਰਾਸ਼ੀ ਨਾਮ' },
    { lang: 'mr', q: 'नक्षत्र राशी नावाची अक्षरे' },
  ];

  for (const { lang, q } of regionalQueries) {
    const hits = retrieverMod.retrieveEditorialContext({
      query: q,
      language: lang,
      topK: 3,
    });
    assert.ok(hits.length >= 1, `Expected hits for ${lang}`);
    assert.equal(
      hits[0].chunk.language,
      lang,
      `Expected top hit for '${lang}' to match '${lang}', got '${hits[0].chunk.language}'`
    );
  }
});

test('system-prompt: static cacheable prefix ~1800 tokens + mandatory cusp, birthTime, unverified, and refusal rules', () => {
  const prefix = promptMod.STATIC_SYSTEM_PROMPT_PREFIX;
  const estTokens = promptMod.estimateTokenCount(prefix);

  // Cacheable prefix (>1,024 OpenAI minimum, right around ~1,800 target)
  assert.ok(
    estTokens >= 1500 && estTokens <= 2100,
    `Expected ~1800 tokens (1500..2100), got ${estTokens}`
  );

  // Must NOT interpolate runtime variables inside static prefix
  const requiredClauses = [
    'query_names_db',
    'calculate_full_name_destiny',
    'blend_parent_names',
    'get_namkaran_muhurta',
    'isCuspBorderline',
    'adjacentPadaSyllables',
    'birthTimeKnown === false',
    'lagna MUST stay null',
    'Amarakosha',
    'Monier Monier-Williams',
    'unverified',
    'Medical & Health',
    'Financial & Legal',
    'Fatalistic Predictions',
  ];
  for (const clause of requiredClauses) {
    assert.ok(prefix.includes(clause), `Missing required system prompt clause: ${clause}`);
  }

  // Dynamic turn context must remain strictly separate from immutable STATIC_SYSTEM_PROMPT_PREFIX
  const ctxCusp = astroMod.buildAstrologyContextFromAstro(
    {
      rashi: astroMod.RASHI_DATA.vrishabha,
      nakshatra: astroMod.NAKSHATRA_DATA[3],
      pada: 2,
      padaSyllable: 'Va',
      moonLongitude: 43.5, // +0.17° from 43.33° boundary
      dasha: [{ planet: 'Moon', startYear: 2025, endYear: 2035, color: '#94A3B8', years: 10 }],
      ascendant: astroMod.RASHI_DATA.karka,
    },
    true
  );

  const dynamicA = promptMod.buildDynamicTurnContext({
    language: 'hi',
    astrologyContext: ctxCusp,
    ragHits: retrieverMod.retrieveEditorialContext({
      query: 'Rohini Va Vi',
      language: 'hi',
      topK: 2,
    }),
  });
  const dynamicB = promptMod.buildDynamicTurnContext({
    language: 'ta',
    astrologyContext: {
      ...ctxCusp,
      birthTimeKnown: false,
      lagna: null,
      isCuspBorderline: false,
      adjacentPadaSyllables: null,
    },
  });

  assert.equal(prefix, promptMod.STATIC_SYSTEM_PROMPT_PREFIX);
  assert.ok(dynamicA.includes('CRITICAL FLAG: isCuspBorderline is true'));
  assert.ok(dynamicA.includes('namaakshara (Va)'));
  assert.ok(dynamicA.includes('adjacentPadaSyllables (O)'));
  assert.ok(dynamicB.includes('CRITICAL FLAG: birthTimeKnown is false'));
  assert.ok(dynamicB.includes('"lagna": null'));
});
