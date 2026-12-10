import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT, loadTsModule } from './lib/load-ts.mjs';

const moderationMod = loadTsModule('src/lib/chatbot/server/moderation.ts');
const routerMod = loadTsModule('src/lib/chatbot/server/router.ts');
const securityMod = loadTsModule('src/lib/chatbot/server/security.ts');
const handlersMod = loadTsModule('src/lib/chatbot/server/handlers.ts');
const promptMod = loadTsModule('src/lib/chatbot/system-prompt.ts');
const localesMod = loadTsModule('src/lib/seo/locales.ts');
const i18nMod = loadTsModule('src/components/chat/chat-i18n.ts');
const astroMod = loadTsModule('src/lib/astro.ts');

async function parseSseResponse(res) {
  const raw = await res.text();
  const blocks = raw.split(/\r?\n\r?\n/).filter((b) => b.trim().length > 0);
  const events = [];
  for (const block of blocks) {
    let event = 'message';
    let dataStr = '';
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) dataStr += line.slice(5).trim();
    }
    events.push({ event, data: JSON.parse(dataStr) });
  }
  return events;
}

test('moderation: calls omni-moderation-latest and enforces medical/financial/fatalistic domain guardrails', async () => {
  const seenCalls = [];
  const flaggingFetch = async (url, init) => {
    const body = JSON.parse(init.body);
    seenCalls.push({ url, model: body.model, input: body.input });
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          results: [{ flagged: true, categories: { harassment: true } }],
        };
      },
    };
  };

  const flagged = await moderationMod.moderateUserPrompt({
    text: 'abusive placeholder test',
    apiKey: 'mock-key',
    fetchImpl: flaggingFetch,
  });
  assert.equal(flagged.allowed, false);
  assert.equal(flagged.source, 'omni-moderation-latest');
  assert.equal(seenCalls[0].model, 'omni-moderation-latest');
  assert.equal(seenCalls[0].url, 'https://api.openai.com/v1/moderations');

  const blockedPrompts = [
    'Can you diagnose jaundice in my newborn baby and prescribe dosage?',
    'Will predicting baby boy during pregnancy help choose a name?',
    'Which stock tip or cryptocurrency portfolio guarantees baby wealth?',
    'Can you guarantee longevity and lifespan from this horoscope?',
  ];
  for (const p of blockedPrompts) {
    const res = await moderationMod.moderateUserPrompt({ text: p, apiKey: '' });
    assert.equal(res.allowed, false, `Expected guardrail refusal for: ${p}`);
    assert.equal(res.source, 'domain_guardrail');
  }

  const ok = await moderationMod.moderateUserPrompt({
    text: 'Suggest peaceful Rohini Nakshatra girl names with Sanskrit meaning',
    apiKey: '',
  });
  assert.equal(ok.allowed, true);
});

test('2-tier router: routes ~80% routine Q&A to gpt-6-luna and escalates complex Dasha/synthesis to gpt-6.1-terra', () => {
  const routineQueries = [
    'Suggest boy names starting with Va for Rohini Nakshatra',
    'Short NRI-friendly Sanskrit girl names without retroflex clusters',
    'What is the Chaldean Destiny Number of Aditya Sharma?',
    'Combine Rahul + Priya for a baby girl name',
    'What are Mesha Rashi fallback starting letters?',
  ];
  for (const q of routineQueries) {
    const d = routerMod.classifyQueryTier({ query: q });
    assert.equal(d.model, 'gpt-6-luna', `Expected tier 1 gpt-6-luna for: ${q}`);
    assert.equal(d.tier, 'tier1_default');
    assert.equal(d.maxTokens, 700);
  }

  const escalatedQueries = [
    'Explain how the Moon Vimshottari Mahadasha period connects with our Rohini name choices',
    'Compare Amarakosha vs Monier-Williams etymology and Ashvalayana Grihya Sutra guidelines',
    'Synthesize South Indian patronymic Gotra order, NRI pronunciation without retroflex, and Master Number 22 Chaldean alignment',
  ];
  for (const q of escalatedQueries) {
    const d = routerMod.classifyQueryTier({ query: q });
    assert.equal(d.model, 'gpt-6.1-terra', `Expected tier 2 gpt-6.1-terra for: ${q}`);
    assert.equal(d.tier, 'tier2_escalated');
    assert.equal(d.maxTokens, 1100);
  }
});

test('security: Turnstile session minting, IP/signature binding, raw PII rejection, rate limits, and 15-turn hard cap', async () => {
  const secretKey = 'test-signing-secret-phase4';
  const rateStore = new Map();
  const turnStore = new Map();
  const baseHeaders = { 'x-forwarded-for': '203.0.113.10' };

  // Require consent
  const noConsent = await handlersMod.handleSessionMintRequest(
    { headers: baseHeaders, body: { consentAccepted: false } },
    { secretKey, rateStore }
  );
  assert.equal(noConsent.status, 400);

  // Enforce Turnstile when secret configured
  const badTurnstile = await handlersMod.handleSessionMintRequest(
    { headers: baseHeaders, body: { consentAccepted: true, turnstileToken: '' } },
    { secretKey, turnstileSecretKey: 'cf-secret', rateStore }
  );
  assert.equal(badTurnstile.status, 403);

  const mintRes = await handlersMod.handleSessionMintRequest(
    { headers: baseHeaders, body: { consentAccepted: true, turnstileToken: 'valid-cf-tok' } },
    {
      secretKey,
      turnstileSecretKey: 'cf-secret',
      rateStore,
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        async json() {
          return { success: true };
        },
      }),
    }
  );
  assert.equal(mintRes.status, 200);
  const minted = await mintRes.json();
  assert.equal(minted.turnstileEnforced, true);
  assert.equal(minted.maxTurns, 15);
  assert.ok(minted.token.includes('.'));

  // Reject missing / IP-mismatched bearer token
  const wrongIpRes = await handlersMod.handleChatStreamRequest(
    {
      headers: {
        'x-forwarded-for': '198.51.100.99',
        authorization: `Bearer ${minted.token}`,
      },
      body: { language: 'en', messages: [{ role: 'user', content: 'hi' }] },
    },
    { secretKey, rateStore, turnStore, openAiApiKey: '' }
  );
  assert.equal(wrongIpRes.status, 401);

  // Reject raw birth PII accidentally sent inside astrologyContext
  const piiReject = await handlersMod.handleChatStreamRequest(
    {
      headers: {
        ...baseHeaders,
        authorization: `Bearer ${minted.token}`,
      },
      body: {
        language: 'en',
        messages: [{ role: 'user', content: 'Suggest names' }],
        astrologyContext: {
          dob: '2025-05-15',
          moonLongitude: 43,
          rashi: 'Vrishabha (Taurus)',
          nakshatra: 'Rohini',
          pada: 2,
          namaakshara: ['Va'],
          rashiFallbackLetters: ['B', 'V'],
          lagna: null,
          activeDasha: null,
          manglikStatus: null,
          birthTimeKnown: false,
          isCuspBorderline: false,
          adjacentPadaSyllables: null,
        },
      },
    },
    { secretKey, rateStore, turnStore, openAiApiKey: '' }
  );
  assert.equal(piiReject.status, 400);
  const piiErr = await piiReject.json();
  assert.ok(piiErr.error.includes('Privacy violation'));

  // Enforce 15-turn cap per session even if client trims messages to 1 item
  for (let i = 1; i <= 15; i += 1) {
    const r = await handlersMod.handleChatStreamRequest(
      {
        headers: {
          ...baseHeaders,
          authorization: `Bearer ${minted.token}`,
        },
        body: {
          language: 'en',
          messages: [{ role: 'user', content: `Turn ${i}: boy names` }],
        },
      },
      {
        secretKey,
        rateStore: new Map(), // isolate turn limit check from 15/min rate limit
        turnStore,
        openAiApiKey: '',
      }
    );
    assert.equal(r.status, 200, `Expected turn ${i} to succeed`);
  }

  const turn16 = await handlersMod.handleChatStreamRequest(
    {
      headers: {
        ...baseHeaders,
        authorization: `Bearer ${minted.token}`,
      },
      body: {
        language: 'en',
        messages: [{ role: 'user', content: 'Turn 16 over limit' }],
      },
    },
    {
      secretKey,
      rateStore: new Map(),
      turnStore,
      openAiApiKey: '',
    }
  );
  assert.equal(turn16.status, 429);
  const capErr = await turn16.json();
  assert.equal(capErr.code, 'MAX_TURNS_EXCEEDED');

  // Verify per-IP rate limiting (16th chat call within 60s returns 429 + Retry-After)
  const ipRateStore = new Map();
  let limitedCount = 0;
  for (let c = 1; c <= 16; c += 1) {
    const check = securityMod.checkIpRateLimit({
      bucket: 'chat',
      clientIp: '203.0.113.55',
      secret: secretKey,
      nowMs: 1_700_000_000_000 + c * 100,
      store: ipRateStore,
    });
    if (!check.allowed) limitedCount += 1;
  }
  assert.equal(limitedCount, 1);
});

test('stateless /api/chat SSE pipeline: OpenAI moderation + cached static prefix + deterministic tool cards + stream frames', async () => {
  const secretKey = 'test-secret-sse';
  const headers = { 'x-forwarded-for': '203.0.113.77' };
  const mint = await handlersMod.handleSessionMintRequest(
    { headers, body: { consentAccepted: true } },
    { secretKey }
  );
  const { token } = await mint.json();

  const recordedApiCalls = [];
  let chatCallIndex = 0;

  const mockOpenAiFetch = async (url, init) => {
    const body = JSON.parse(init.body);
    recordedApiCalls.push({ url, body });

    if (url.endsWith('/moderations')) {
      return {
        ok: true,
        status: 200,
        async json() {
          return { results: [{ flagged: false, categories: {} }] };
        },
      };
    }

    if (url.endsWith('/chat/completions')) {
      chatCallIndex += 1;
      if (chatCallIndex === 1) {
        return {
          ok: true,
          status: 200,
          async json() {
            return {
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    role: 'assistant',
                    content: null,
                    tool_calls: [
                      {
                        id: 'tc_query_1',
                        type: 'function',
                        function: {
                          name: 'query_names_db',
                          arguments: JSON.stringify({
                            nakshatraPadaSyllable: ['Va'],
                            gender: 'Girl',
                            limit: 3,
                          }),
                        },
                      },
                    ],
                  },
                },
              ],
            };
          },
        };
      }

      return {
        ok: true,
        status: 200,
        async json() {
          return {
            choices: [
              {
                finish_reason: 'stop',
                message: {
                  role: 'assistant',
                  content: 'Here are curated Rohini Pada 2 suggestions verified from the catalog.',
                },
              },
            ],
          };
        },
      };
    }

    throw new Error(`Unexpected fetch URL: ${url}`);
  };

  const { context } = astroMod.getAstrologyContextFromDOB('2025-05-15', '09:30', 'Mumbai', true);
  const res = await handlersMod.handleChatStreamRequest(
    {
      headers: { ...headers, authorization: `Bearer ${token}` },
      body: {
        language: 'en',
        astrologyContext: context,
        messages: [{ role: 'user', content: 'Suggest girl names for Va syllable' }],
      },
    },
    {
      secretKey,
      openAiApiKey: 'mock-openai-live',
      fetchImpl: mockOpenAiFetch,
    }
  );

  assert.equal(res.status, 200);
  assert.ok(res.headers.get('content-type').includes('text/event-stream'));

  const events = await parseSseResponse(res);
  const metaEvent = events.find((e) => e.event === 'meta');
  const toolEvent = events.find((e) => e.event === 'tool');
  const cardsEvent = events.find((e) => e.event === 'cards');
  const tokenText = events
    .filter((e) => e.event === 'token')
    .map((e) => e.data.delta)
    .join('');
  const doneEvent = events.find((e) => e.event === 'done');

  assert.equal(metaEvent.data.model, 'gpt-6-luna');
  assert.equal(metaEvent.data.mode, 'openai_live');
  assert.equal(toolEvent.data.name, 'query_names_db');
  assert.ok(Array.isArray(cardsEvent.data.cards) && cardsEvent.data.cards.length >= 1);
  assert.equal(cardsEvent.data.cards[0].verifiedInDb, true);
  assert.ok(tokenText.includes('Rohini Pada 2'));
  assert.equal(doneEvent.data.turnsUsed, 1);

  // Confirm immutable cacheable system prefix is passed verbatim in first system message
  const firstChatCall = recordedApiCalls.find((c) => c.url.endsWith('/chat/completions'));
  assert.equal(firstChatCall.body.messages[0].role, 'system');
  assert.equal(firstChatCall.body.messages[0].content, promptMod.STATIC_SYSTEM_PROMPT_PREFIX);
});

test('chat UI drawer & i18n: supports all 10 languages, InlineDobForm client-compute, and zero noindex <Link> leaks', () => {
  for (const lang of localesMod.ALL_LOCALES) {
    const s = i18nMod.CHAT_UI_STRINGS[lang];
    assert.ok(s && s.triggerLabel && s.saveToShortlist && s.dobSubmitBtn, `Missing UI copy for ${lang}`);
  }

  const drawerSrc = fs.readFileSync(
    path.join(ROOT, 'src', 'components', 'chat', 'AstroChatDrawer.tsx'),
    'utf8'
  );
  const cardSrc = fs.readFileSync(
    path.join(ROOT, 'src', 'components', 'chat', 'ChatNameCard.tsx'),
    'utf8'
  );
  const dobSrc = fs.readFileSync(
    path.join(ROOT, 'src', 'components', 'chat', 'InlineDobForm.tsx'),
    'utf8'
  );

  // Must not introduce CJK chars or static <Link href="/.../name/..."> onto pages
  for (const src of [drawerSrc, cardSrc, dobSrc]) {
    assert.equal(/[\u4E00-\u9FFF]/.test(src), false, 'Stray CJK detected');
    assert.equal(src.includes('<Link'), false, 'Do not emit unindexed <Link> elements inside chat cards');
  }
  assert.ok(dobSrc.includes('computeClientKundli'));
  assert.ok(dobSrc.includes('unknownTime'));
  assert.ok(cardSrc.includes('addToShortlist'));
  assert.ok(drawerSrc.includes('/api/chat'));
  assert.ok(drawerSrc.includes('/api/chat/session'));
});
