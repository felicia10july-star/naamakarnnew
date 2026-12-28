import { NextRequest } from 'next/server';
import { buildConversationMessages } from '@/lib/shilpa/prompts/shilpaAunty';
import { AllProvidersFailedError, openDualProviderStream } from '@/lib/shilpa/providers';
import { checkCrisisSafety } from '@/lib/shilpa/safety';
import {
  checkAndConsumeRateLimit,
  extractClientIp,
  getPublicFeatureFlags,
} from '@/lib/shilpa/rateLimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
}

const MAX_HISTORY_MESSAGES = 16;
const MAX_MESSAGE_CHARS = 2000;

function formatSseEvent(event: string, data: Record<string, unknown>): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function sanitizeMessages(raw: unknown): IncomingMessage[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: IncomingMessage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as Record<string, unknown>).role;
    const content = (item as Record<string, unknown>).content;
    if ((role === 'user' || role === 'assistant') && typeof content === 'string') {
      const trimmed = content.trim().slice(0, MAX_MESSAGE_CHARS);
      if (trimmed.length > 0) cleaned.push({ role, content: trimmed });
    }
  }
  return cleaned.slice(-MAX_HISTORY_MESSAGES);
}

function createSseResponse(
  producer: (send: (event: string, data: Record<string, unknown>) => void) => Promise<void>
): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(formatSseEvent(event, data)));
      };
      try {
        await producer(send);
      } catch (err) {
        send('error', {
          message:
            err instanceof Error
              ? err.message
              : 'Sorry beta, connection hiccup ho gaya. Please try again.',
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}

export async function POST(req: NextRequest): Promise<Response> {
  let body: { messages?: unknown };
  try {
    body = (await req.json()) as { messages?: unknown };
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const history = sanitizeMessages(body.messages);
  const lastUserMessage = [...history].reverse().find((m) => m.role === 'user');
  if (!lastUserMessage) {
    return Response.json({ error: 'Please send a message first.' }, { status: 400 });
  }

  const flags = getPublicFeatureFlags();

  // 1. Pre-LLM Crisis & Safety Intercept (bypasses LLM & rate limits)
  const safety = checkCrisisSafety(lastUserMessage.content);
  if (safety.triggered && safety.message) {
    return createSseResponse(async (send) => {
      send('meta', {
        provider: 'safety',
        model: 'crisis-intercept',
        crisis: true,
        category: safety.category,
        isPaidEnabled: flags.isPaidEnabled,
        dailyLimit: flags.dailyLimit,
      });
      send('token', { delta: safety.message });
      send('done', { ok: true });
    });
  }

  // 2. IP Burst & Daily Turn-Limit Check
  const ip = extractClientIp(req.headers);
  const rateDecision = checkAndConsumeRateLimit(ip);
  if (!rateDecision.allowed) {
    const isDaily = rateDecision.reason === 'daily_limit_reached';
    return Response.json(
      {
        error: isDaily
          ? "You've reached today's free limit—come back tomorrow!"
          : 'Thoda slow down beta — too many messages in a minute. Please wait a few seconds.',
        code: isDaily ? 'DAILY_LIMIT_REACHED' : 'RATE_LIMITED',
        remainingToday: rateDecision.remainingToday,
        dailyLimit: rateDecision.dailyLimit,
        isPaidEnabled: flags.isPaidEnabled,
        retryAfterSeconds: rateDecision.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  const promptMessages = buildConversationMessages(history);

  let providerStream;
  try {
    providerStream = await openDualProviderStream(promptMessages);
  } catch (err) {
    const diag =
      err instanceof AllProvidersFailedError
        ? {
            hasOpenRouterKey: err.hasOpenRouterKey,
            hasGeminiKey: err.hasGeminiKey,
            attempts: err.attempts,
          }
        : undefined;
    return Response.json(
      {
        error:
          'Shilpa Aunty is taking a quick chai break (no LLM provider available right now). Please check your OPENROUTER_API_KEY / GEMINI_API_KEY in Vercel and try again.',
        code: 'PROVIDER_UNAVAILABLE',
        remainingToday: rateDecision.remainingToday,
        dailyLimit: rateDecision.dailyLimit,
        isPaidEnabled: flags.isPaidEnabled,
        diagnostics: diag,
      },
      { status: 503 }
    );
  }

  return createSseResponse(async (send) => {
    send('meta', {
      provider: providerStream.provider,
      model: providerStream.model,
      remainingToday: rateDecision.remainingToday,
      dailyLimit: rateDecision.dailyLimit,
      isPaidEnabled: flags.isPaidEnabled,
    });

    let emittedAny = false;
    for await (const delta of providerStream.stream) {
      emittedAny = true;
      send('token', { delta });
    }

    if (!emittedAny) {
      send('token', {
        delta:
          'Hmm beta, mere taraf se ek chhota network blip aa gaya. Ek baar apna message phir se bhejoge?',
      });
    }

    send('done', { ok: true });
  });
}
