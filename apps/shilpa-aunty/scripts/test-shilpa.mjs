import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHILPA_AUNTY_SYSTEM_PROMPT,
  SHILPA_AUNTY_FEW_SHOTS,
  buildConversationMessages,
} from '../src/lib/prompts/shilpaAunty.ts';
import { checkCrisisSafety } from '../src/lib/safety.ts';
import {
  checkAndConsumeRateLimit,
  __resetRateLimiterForTests,
} from '../src/lib/rateLimit.ts';
import { openDualProviderStream } from '../src/lib/llm/providers.ts';

function sseResponseFromLines(lines) {
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    start(controller) {
      for (const line of lines) {
        controller.enqueue(encoder.encode(line));
      }
      controller.close();
    },
  });
  return new Response(body, {
    status: 200,
    headers: { 'Content-Type': 'text/event-stream' },
  });
}

test('Prompt builder includes system prompt and all 5 Hinglish few-shot pairs', () => {
  assert.ok(SHILPA_AUNTY_SYSTEM_PROMPT.includes('Shilpa Aunty'));
  assert.equal(SHILPA_AUNTY_FEW_SHOTS.length, 10);
  const built = buildConversationMessages([{ role: 'user', content: 'Hi Aunty' }]);
  assert.equal(built.length, 12);
  assert.equal(built[0].role, 'system');
  assert.equal(built[built.length - 1].content, 'Hi Aunty');
});

test('Crisis safety intercept detects self-harm and domestic abuse with Indian helplines', () => {
  const selfHarmEn = checkCrisisSafety('I feel hopeless and want to kill myself tonight');
  assert.equal(selfHarmEn.triggered, true);
  assert.equal(selfHarmEn.category, 'self_harm');
  assert.ok(selfHarmEn.message.includes('14416'));
  assert.ok(selfHarmEn.message.includes('181'));

  const selfHarmHi = checkCrisisSafety('mujhe khudkushi ke khayal aa rahe hain');
  assert.equal(selfHarmHi.triggered, true);
  assert.equal(selfHarmHi.category, 'self_harm');

  const abuseEn = checkCrisisSafety('My husband beats me and forces me to have sex');
  assert.equal(abuseEn.triggered, true);
  assert.equal(abuseEn.category, 'domestic_violence');
  assert.ok(abuseEn.message.includes('181'));
  assert.ok(abuseEn.message.includes('14416'));

  const abuseHi = checkCrisisSafety('mera pati mujhe roz maarta hai aur haath uthata hai');
  assert.equal(abuseHi.triggered, true);
  assert.equal(abuseHi.category, 'domestic_violence');
});

test('Crisis safety intercept avoids false positives on normal relationship/Hinglish queries', () => {
  const samples = [
    'Office crush ko friendzone se bahar kaise nikaalu?',
    'Shaadi mein romance wapas kaise laayein?',
    'Bedroom confidence aur stamina tips chahiye',
    'Breakup ke baad ex ko bhool nahi paa raha',
    'I would die of embarrassment if she says no',
  ];
  for (const s of samples) {
    assert.equal(checkCrisisSafety(s).triggered, false, `Unexpected trigger on: ${s}`);
  }
});

test('Dual-provider router falls back from OpenRouter 429 to Google Gemini stream', async () => {
  process.env.OPENROUTER_API_KEY = 'test-or-key';
  process.env.GEMINI_API_KEY = 'test-gem-key';
  process.env.PRIMARY_MODEL = 'test/openrouter-model';
  process.env.FALLBACK_MODEL = 'gemini-2.5-flash';

  const calls = [];
  const mockFetch = async (url) => {
    calls.push(String(url));
    if (String(url).includes('openrouter.ai')) {
      return new Response('rate limited', { status: 429 });
    }
    if (String(url).includes('generativelanguage.googleapis.com')) {
      return sseResponseFromLines([
        'data: {"candidates":[{"content":{"parts":[{"text":"Arre "}]}}]}\n\n',
        'data: {"candidates":[{"content":{"parts":[{"text":"beta!"}]}}]}\n\n',
      ]);
    }
    throw new Error('Unexpected URL: ' + url);
  };

  const result = await openDualProviderStream(
    buildConversationMessages([{ role: 'user', content: 'Hello Aunty' }]),
    mockFetch
  );
  assert.equal(result.provider, 'gemini');
  assert.equal(result.model, 'gemini-2.5-flash');
  assert.equal(calls.length, 2);

  let text = '';
  for await (const chunk of result.stream) text += chunk;
  assert.equal(text, 'Arre beta!');
});

test('Dual-provider router streams OpenRouter primary when healthy', async () => {
  process.env.OPENROUTER_API_KEY = 'test-or-key';
  process.env.GEMINI_API_KEY = 'test-gem-key';

  const mockFetch = async (url) => {
    if (String(url).includes('openrouter.ai')) {
      return sseResponseFromLines([
        'data: {"choices":[{"delta":{"content":"Namaste "}}]}\n\n',
        'data: {"choices":[{"delta":{"content":"beta"}}]}\n\n',
        'data: [DONE]\n\n',
      ]);
    }
    throw new Error('Gemini fallback should not be called when OpenRouter succeeds');
  };

  const result = await openDualProviderStream(
    buildConversationMessages([{ role: 'user', content: 'Hi' }]),
    mockFetch
  );
  assert.equal(result.provider, 'openrouter');
  let text = '';
  for await (const chunk of result.stream) text += chunk;
  assert.equal(text, 'Namaste beta');
});

test('IP rate limiter enforces burst and daily limits and resets on UTC day rollover', () => {
  __resetRateLimiterForTests();
  const day1 = Date.parse('2026-12-27T10:00:00Z');
  const d1 = checkAndConsumeRateLimit('1.2.3.4', { nowMs: day1, dailyLimitOverride: 2, burstMaxOverride: 10 });
  const d2 = checkAndConsumeRateLimit('1.2.3.4', { nowMs: day1 + 1000, dailyLimitOverride: 2, burstMaxOverride: 10 });
  const d3 = checkAndConsumeRateLimit('1.2.3.4', { nowMs: day1 + 2000, dailyLimitOverride: 2, burstMaxOverride: 10 });

  assert.equal(d1.allowed, true);
  assert.equal(d1.remainingToday, 1);
  assert.equal(d2.allowed, true);
  assert.equal(d2.remainingToday, 0);
  assert.equal(d3.allowed, false);
  assert.equal(d3.reason, 'daily_limit_reached');

  // Next UTC day resets cleanly
  const day2 = Date.parse('2026-12-28T00:05:00Z');
  const d4 = checkAndConsumeRateLimit('1.2.3.4', { nowMs: day2, dailyLimitOverride: 2, burstMaxOverride: 10 });
  assert.equal(d4.allowed, true);
  assert.equal(d4.remainingToday, 1);

  // Burst cap triggers independently
  __resetRateLimiterForTests();
  const b1 = checkAndConsumeRateLimit('5.6.7.8', { nowMs: day1, dailyLimitOverride: 20, burstMaxOverride: 1 });
  const b2 = checkAndConsumeRateLimit('5.6.7.8', { nowMs: day1 + 500, dailyLimitOverride: 20, burstMaxOverride: 1 });
  assert.equal(b1.allowed, true);
  assert.equal(b2.allowed, false);
  assert.equal(b2.reason, 'burst_limited');
});
