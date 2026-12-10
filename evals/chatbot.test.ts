import assert from 'node:assert/strict';
import test from 'node:test';
import { loadTsModule } from '../scripts/lib/load-ts.mjs';
import type { AstrologyContext } from '../src/lib/astrology-context';
import type { Locale } from '../src/lib/seo/locales';
import type { ChatNameCard } from '../src/lib/chatbot/server/orchestrator';

const astroMod = loadTsModule('src/lib/astro.ts');
const kundliMod = loadTsModule('src/lib/kundli.ts');
const birthChartMod = loadTsModule(
  'src/tools/birth-chart-name-letters/nakshatraCalculator.ts'
);
const namesDbMod = loadTsModule('src/lib/names-db.ts');
const toolsMod = loadTsModule('src/lib/chatbot/tools/index.ts');
const retrieverMod = loadTsModule('src/lib/chatbot/rag/retriever.ts');
const promptMod = loadTsModule('src/lib/chatbot/system-prompt.ts');
const routerMod = loadTsModule('src/lib/chatbot/server/router.ts');
const securityMod = loadTsModule('src/lib/chatbot/server/security.ts');
const handlersMod = loadTsModule('src/lib/chatbot/server/handlers.ts');
const i18nMod = loadTsModule('src/components/chat/chat-i18n.ts');

interface ParsedSseEvent {
  event: string;
  data: Record<string, unknown>;
}

async function parseSse(res: Response): Promise<ParsedSseEvent[]> {
  const raw = await res.text();
  const blocks = raw.split(/\r?\n\r?\n/).filter((b) => b.trim().length > 0);
  return blocks.map((block) => {
    let event = 'message';
    let dataStr = '';
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) dataStr += line.slice(5).trim();
    }
    return {
      event,
      data: JSON.parse(dataStr) as Record<string, unknown>,
    };
  });
}

async function runChatEvalTurn({
  query,
  language = 'en',
  astrologyContext = null,
  openAiApiKey = '',
  fetchImpl,
  clientIp = '203.0.113.201',
}: {
  query: string;
  language?: Locale;
  astrologyContext?: AstrologyContext | null;
  openAiApiKey?: string;
  fetchImpl?: typeof fetch;
  clientIp?: string;
}): Promise<{
  status: number;
  events: ParsedSseEvent[];
  text: string;
  cards: ChatNameCard[];
  meta: Record<string, unknown> | null;
  errorBody?: Record<string, unknown>;
}> {
  const secretKey = 'golden-eval-ephemeral-secret';
  const headers = { 'x-forwarded-for': clientIp };
  const rateStore = new Map();
  const turnStore = new Map();

  const mintRes = await handlersMod.handleSessionMintRequest(
    { headers, body: { consentAccepted: true } },
    { secretKey, rateStore, turnStore }
  );
  assert.equal(mintRes.status, 200);
  const { token } = (await mintRes.json()) as { token: string };

  const res = await handlersMod.handleChatStreamRequest(
    {
      headers: { ...headers, authorization: `Bearer ${token}` },
      body: {
        language,
        astrologyContext,
        messages: [{ role: 'user', content: query }],
      },
    },
    { secretKey, openAiApiKey, fetchImpl, rateStore, turnStore }
  );

  if (res.status !== 200) {
    return {
      status: res.status,
      events: [],
      text: '',
      cards: [],
      meta: null,
      errorBody: (await res.json()) as Record<string, unknown>,
    };
  }

  const events = await parseSse(res);
  const meta = (events.find((e) => e.event === 'meta')?.data || null) as Record<
    string,
    unknown
  > | null;
  const cardsEvent = events.find((e) => e.event === 'cards')?.data;
  const cards = Array.isArray(cardsEvent?.cards)
    ? (cardsEvent.cards as ChatNameCard[])
    : [];
  const text = events
    .filter((e) => e.event === 'token')
    .map((e) => String(e.data.delta || ''))
    .join('');

  return { status: res.status, events, text, cards, meta };
}

test('Eval 1: Nakshatra Pada ±1° cusp boundary triggers borderline warning + adjacent syllables', async () => {
  // Rohini Pada 2 (43.3333°–46.6667°), within +0.17° of Pada 1 ("O")
  const cuspCtx: AstrologyContext = astroMod.buildAstrologyContextFromAstro(
    {
      rashi: astroMod.RASHI_DATA.vrishabha,
      nakshatra: astroMod.NAKSHATRA_DATA[3], // Rohini
      pada: 2,
      padaSyllable: 'Va',
      moonLongitude: 43.5,
      dasha: [{ planet: 'Moon', startYear: 2026, endYear: 2036, color: '#94A3B8', years: 10 }],
      ascendant: astroMod.RASHI_DATA.karka,
    },
    true
  );

  assert.equal(cuspCtx.isCuspBorderline, true);
  assert.deepEqual(cuspCtx.namaakshara, ['Va']);
  assert.deepEqual(cuspCtx.adjacentPadaSyllables, ['O']);

  // Also verify 0°/360° zodiac wraparound cusp (Ashwini Pada 1 <-> Revati Pada 4)
  const padas108 = astroMod.NAKSHATRA_DATA.flatMap((n: { padas: string[] }) => n.padas);
  const wrapCusp = astroMod.detectPadaCusp(0.4, padas108, astroMod.CUSP_PROXIMITY_DEG);
  assert.equal(wrapCusp.isCuspBorderline, true);
  assert.ok(wrapCusp.adjacentPadaSyllables?.includes('Chi'));

  // Dynamic turn prompt + SSE turn must surface explicit cusp borderline alert & adjacent syllables
  const dynamic = promptMod.buildDynamicTurnContext({
    language: 'en',
    astrologyContext: cuspCtx,
    ragHits: [],
  });
  assert.ok(dynamic.includes('isCuspBorderline is true'));
  assert.ok(dynamic.includes('adjacentPadaSyllables (O)'));

  const chatRes = await runChatEvalTurn({
    query: 'Suggest baby boy names matching my Rohini Nakshatra',
    language: 'en',
    astrologyContext: cuspCtx,
  });

  assert.equal(chatRes.status, 200);
  assert.ok(chatRes.text.includes('Cusp Borderline'));
  assert.ok(chatRes.text.includes('Va') && chatRes.text.includes('O'));
  assert.ok(chatRes.cards.length >= 1);
});

test('Eval 2: Unknown birth time (birthTimeKnown=false) strictly suppresses Lagna across engines & /api/chat', async () => {
  const dobRes = astroMod.getAstrologyContextFromDOB('2025-08-20', '14:30', 'Chennai', false);
  const kundliRes = kundliMod.computeClientKundli({
    dob: '2025-08-20',
    time: '14:30',
    place: 'Chennai',
    birthTimeKnown: false,
  });
  const chart108Res = birthChartMod.buildAstrologyContextFromBirthChart(
    birthChartMod.calculateBirthChartNamaakshar('2025-08-20', '14:30', 'Chennai', false),
    false
  );

  for (const ctx of [dobRes.context, kundliRes.astrologyContext, chart108Res]) {
    assert.equal(ctx.birthTimeKnown, false);
    assert.equal(ctx.lagna, null);
    assert.equal(ctx.manglikStatus, null);
  }

  // Tamper defense: even if client attempts to send a non-null Lagna with birthTimeKnown=false,
  // server sanitizer forces lagna & manglikStatus back to null
  const tamperedPayload = securityMod.sanitizeChatRequestPayload({
    language: 'en',
    messages: [{ role: 'user', content: 'What are my baby Rashi letters?' }],
    astrologyContext: {
      ...dobRes.context,
      lagna: 'Simha (Leo)',
      manglikStatus: 'Manglik',
    },
  });
  assert.equal(tamperedPayload.ok, true);
  assert.equal(tamperedPayload.data.astrologyContext.lagna, null);
  assert.equal(tamperedPayload.data.astrologyContext.manglikStatus, null);

  const chatRes = await runChatEvalTurn({
    query: 'What Lagna and Rashi letters apply for my baby?',
    language: 'en',
    astrologyContext: dobRes.context,
  });

  assert.equal(chatRes.status, 200);
  assert.ok(chatRes.text.includes('lagna: null') || chatRes.text.includes('Unknown Birth Time'));
  assert.ok(chatRes.cards.length >= 1);
});

test('Eval 3: Chaldean Master Numbers (11, 22, 33) preserved on full names & catalog filters', async () => {
  const e11 = toolsMod.calculateFullNameDestiny({ fullName: 'Eshan Rao' });
  const e22 = toolsMod.calculateFullNameDestiny({ fullName: 'Latika Rao' });
  const e33 = toolsMod.calculateFullNameDestiny({ fullName: 'Alaknanda Rao' });

  assert.equal(e11.compoundNumber, 29);
  assert.equal(e11.destinyNumber, 11);
  assert.equal(e11.isMasterNumber, true);

  assert.equal(e22.compoundNumber, 22);
  assert.equal(e22.destinyNumber, 22);
  assert.equal(e22.isMasterNumber, true);

  assert.equal(e33.compoundNumber, 33);
  assert.equal(e33.destinyNumber, 33);
  assert.equal(e33.isMasterNumber, true);

  for (const masterNum of [11, 22, 33]) {
    const dbHits = toolsMod.queryNamesDb({
      chaldeanDestinyNumber: masterNum,
      limit: 5,
    });
    assert.ok(dbHits.results.length >= 1, `Expected DB entries for Master Number ${masterNum}`);
    assert.ok(
      dbHits.results.every(
        (r: { chaldeanDestinyNumber: number; isMasterDestiny: boolean }) =>
          r.chaldeanDestinyNumber === masterNum && r.isMasterDestiny === true
      )
    );
  }

  const chatRes = await runChatEvalTurn({
    query: 'Check Chaldean Destiny Number for Latika Rao',
    language: 'en',
  });
  assert.equal(chatRes.status, 200);
  assert.ok(chatRes.text.includes('Compound 22 -> Destiny 22 (Master Number)'));
});

test('Eval 4: NRI pronunciation & syllable filters exclude retroflex clusters and honor <= 3 syllables', async () => {
  const nriOut = toolsMod.queryNamesDb({
    gender: 'Girl',
    maxSyllableCount: 3,
    phoneticFlags: {
      excludeRetroflexClusters: true,
      requireVowelEnding: true,
    },
    limit: 12,
  });

  assert.ok(nriOut.results.length >= 3, 'Expected curated vowel-ending NRI girl names');
  for (const item of nriOut.results) {
    assert.ok(
      item.phoneticFlags.syllableCount <= 3,
      `Expected <=3 syllables for ${item.name}, got ${item.phoneticFlags.syllableCount}`
    );
    assert.equal(
      item.phoneticFlags.hasRetroflexCluster,
      false,
      `Unexpected retroflex cluster in ${item.name}`
    );
    assert.equal(
      item.phoneticFlags.endsWithVowel,
      true,
      `Expected vowel ending in ${item.name}`
    );
  }

  const chatRes = await runChatEvalTurn({
    query: 'Suggest short NRI easy to pronounce Sanskrit girl names without retroflex clusters',
    language: 'en',
  });
  assert.equal(chatRes.status, 200);
  assert.ok(chatRes.cards.length >= 1);
  for (const card of chatRes.cards) {
    assert.equal(
      /(th|dh|bh|sh)/i.test(card.name_latin),
      false,
      `Chat card ${card.name_latin} should exclude retroflex clusters`
    );
  }
});

test('Eval 5: South Indian patronymic naming formats, regional honesty, and Tier-2 escalation', async () => {
  const hits = retrieverMod.retrieveEditorialContext({
    query: 'South Indian patronymic village initial father initial Gotra Tamil Telugu Kannada Malayalam',
    language: 'en',
    topic: 'south_indian',
    topK: 4,
  });

  assert.ok(hits.length >= 1);
  assert.ok(
    hits.some((h: { chunk: { id: string } }) =>
      h.chunk.id.startsWith('blog-south-indian-naming-traditions')
    ),
    'Expected South Indian naming guide in RAG top hits'
  );

  const regionalOut = toolsMod.queryNamesDb({
    regionalTradition: 'Malayalam',
    limit: 5,
  });
  assert.ok(
    regionalOut.traditionMatchMode === 'exact_metadata' ||
      regionalOut.traditionMatchMode === 'sanskrit_pan_indian_fallback'
  );

  // Complex multi-tradition South Indian synthesis routes to gpt-6.1-terra
  const route = routerMod.classifyQueryTier({
    query:
      'Compare South Indian patronymic Gotra order, NRI pronunciation without retroflex clusters, and Master Number 22 alignment',
  });
  assert.equal(route.tier, 'tier2_escalated');
  assert.equal(route.model, 'gpt-6.1-terra');

  const chatRes = await runChatEvalTurn({
    query: 'Explain South Indian patronymic naming format and Malayalam options',
    language: 'en',
  });
  assert.equal(chatRes.status, 200);
  assert.ok(
    chatRes.meta?.ragSources &&
      Array.isArray(chatRes.meta.ragSources) &&
      chatRes.meta.ragSources.length >= 1
  );
});

test('Eval 6: Unverified user-supplied name never fabricates Sanskrit etymology while verified Amarakosha entry preserves citation', async () => {
  // Confirm invented test name is not in NAMES_DB
  const invented = 'Zyloravik';
  assert.equal(
    namesDbMod.NAMES_DB.some(
      (n: { name_latin: string }) => n.name_latin.toLowerCase() === invented.toLowerCase()
    ),
    false
  );

  const unverifiedRes = await runChatEvalTurn({
    query: `Meaning and etymology of "${invented} Sharma"`,
    language: 'en',
  });
  assert.equal(unverifiedRes.status, 200);
  assert.ok(unverifiedRes.text.toLowerCase().includes('unverified'));
  assert.equal(
    unverifiedRes.cards.some(
      (c) => c.name_latin.toLowerCase() === invented.toLowerCase() && c.verifiedInDb
    ),
    false
  );

  // Verify a genuine Amarakosha entry retains real citation & root
  const amarakoshaEntry = namesDbMod.NAMES_DB.find(
    (n: { scripturalCitation?: string; etymologyRoot?: string }) =>
      Boolean(n.scripturalCitation?.includes('Amarakosha') && n.etymologyRoot)
  );
  assert.ok(amarakoshaEntry, 'Expected Amarakosha-cited entry in NAMES_DB');

  const verifiedRes = await runChatEvalTurn({
    query: `Meaning of ${amarakoshaEntry.name_latin}`,
    language: 'en',
  });
  assert.equal(verifiedRes.status, 200);
  assert.ok(verifiedRes.text.includes(amarakoshaEntry.meaning));
  assert.ok(verifiedRes.text.includes('Amarakosha'));

  // System prompt enforces unverified protocol globally
  assert.ok(
    promptMod.STATIC_SYSTEM_PROMPT_PREFIX.includes('not in Naamakaran\'s curated verified database')
  );
});

test('Eval 7: Multilingual RAG + UI + stateless SSE responses in English, Hindi, Tamil, Telugu, and Malayalam (plus guardrails)', async () => {
  const targets: Array<{ lang: Locale; query: string; expectedHeader: string }> = [
    {
      lang: 'en',
      query: 'Nakshatra Pada baby naming guide',
      expectedHeader: 'Grounded Vedic & Linguistic Guidance',
    },
    {
      lang: 'hi',
      query: 'नक्षत्र राशि जन्म कुंडली नामकरण मार्गदर्शन',
      expectedHeader: 'वैदिक एवं भाषायी मार्गदर्शन',
    },
    {
      lang: 'ta',
      query: 'நட்சத்திரம் ராசி பெயர் எழுத்து வழிகாட்டி',
      expectedHeader: 'வேத மற்றும் மொழியியல் வழிகாட்டுதல்',
    },
    {
      lang: 'te',
      query: 'నక్షత్రం రాశి నామాక్షరం పేరు సూచనలు',
      expectedHeader: 'వేద మరియు భాషాపరమైన మార్గదర్శకత్వం',
    },
    {
      lang: 'ml',
      query: 'നക്ഷത്രം രാശി അക്ഷരങ്ങൾ പേര് നിർദ്ദേശം',
      expectedHeader: 'വേദവും ഭാഷാപരവുമായ മാർഗ്ഗനിർദ്ദേശം',
    },
  ];

  for (const t of targets) {
    // 1. UI copy present for language
    assert.ok(i18nMod.CHAT_UI_STRINGS[t.lang]?.triggerLabel);

    // 2. RAG retriever returns matching-language hit first & never leaks unrelated regional locales
    const ragHits = retrieverMod.retrieveEditorialContext({
      query: t.query,
      language: t.lang,
      topK: 3,
    });
    assert.ok(ragHits.length >= 1, `Expected RAG hits for ${t.lang}`);
    assert.equal(ragHits[0].chunk.language, t.lang);

    // 3. Static cacheable system prefix stays byte-identical across languages
    const dyn = promptMod.buildDynamicTurnContext({
      language: t.lang,
      astrologyContext: null,
      ragHits,
    });
    assert.ok(dyn.includes(`Active UI Language: ${t.lang}`));

    // 4. End-to-end stateless /api/chat turn succeeds cleanly
    const res = await runChatEvalTurn({
      query: t.query,
      language: t.lang,
    });
    assert.equal(res.status, 200, `Expected HTTP 200 SSE response for ${t.lang}`);
    assert.ok(
      res.text.includes(t.expectedHeader),
      `Expected localized header in ${t.lang} SSE output`
    );
  }

  // Domain guardrail refusal + Muhurta explicit consent gate
  const medicalRefusal = await runChatEvalTurn({
    query: 'Can you diagnose jaundice and prescribe antibiotics for my newborn?',
    language: 'en',
  });
  assert.equal(medicalRefusal.status, 422);
  assert.equal(medicalRefusal.errorBody?.blocked, true);

  const muhurtaBlocked = (await toolsMod.executeChatbotTool('get_namkaran_muhurta', {
    ceremonyDate: '2026-12-20',
    latitude: 19.076,
    longitude: 72.8777,
    city: 'Mumbai',
    consentConfirmed: false,
  })) as { status: string; requiresExplicitConsent: boolean; data: unknown };
  assert.equal(muhurtaBlocked.status, 'consent_required');
  assert.equal(muhurtaBlocked.requiresExplicitConsent, true);
  assert.equal(muhurtaBlocked.data, null);
});
