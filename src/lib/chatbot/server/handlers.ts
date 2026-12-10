import { moderateUserPrompt } from './moderation';
import { orchestrateChatStream } from './orchestrator';
import {
  MAX_SESSION_TURNS,
  checkAndIncrementSessionTurn,
  checkIpRateLimit,
  extractClientIp,
  mintEphemeralSessionToken,
  sanitizeChatRequestPayload,
  verifyEphemeralSessionToken,
  verifyTurnstileToken,
} from './security';

export interface HandlerOptions {
  secretKey?: string;
  turnstileSecretKey?: string;
  openAiApiKey?: string;
  fetchImpl?: typeof fetch;
  nowMs?: number;
  rateStore?: Map<string, number[]>;
  turnStore?: Map<string, { count: number; expiresAt: number }>;
}

/**
 * Mints a short-lived signed session token after Cloudflare Turnstile verification
 * and per-IP session rate limiting. Stores zero birth data or user identity in DB.
 */
export async function handleSessionMintRequest(
  req: { headers: Headers | Record<string, string | undefined>; body: unknown },
  opts: HandlerOptions = {}
): Promise<Response> {
  const clientIp = extractClientIp(req.headers);
  const rate = checkIpRateLimit({
    bucket: 'session',
    clientIp,
    secret: opts.secretKey,
    nowMs: opts.nowMs,
    store: opts.rateStore,
  });

  if (!rate.allowed) {
    return Response.json(
      { error: 'Too many session requests. Please wait shortly and try again.' },
      {
        status: 429,
        headers: { 'Retry-After': String(rate.retryAfterSeconds), 'Cache-Control': 'no-store' },
      }
    );
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
    consentAccepted?: boolean;
    turnstileToken?: string;
  };

  if (body.consentAccepted !== true) {
    return Response.json(
      { error: 'Privacy consent must be accepted before starting an assistant session.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const turnstile = await verifyTurnstileToken({
    token: body.turnstileToken,
    clientIp,
    secretKey: opts.turnstileSecretKey,
    fetchImpl: opts.fetchImpl,
  });

  if (!turnstile.ok) {
    return Response.json(
      { error: turnstile.reason || 'CAPTCHA verification failed.' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const minted = mintEphemeralSessionToken({
    clientIp,
    turnstileVerified: turnstile.turnstileEnforced,
    secret: opts.secretKey,
    nowMs: opts.nowMs,
  });

  return Response.json(
    {
      token: minted.token,
      sid: minted.claims.sid,
      expiresAt: minted.claims.exp,
      maxTurns: MAX_SESSION_TURNS,
      turnstileEnforced: turnstile.turnstileEnforced,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}

/**
 * Validates ephemeral bearer session, per-IP rate limits, 15-turn cap, zero-PII
 * constraints, and `omni-moderation-latest` pre-screening before opening SSE stream.
 */
export async function handleChatStreamRequest(
  req: { headers: Headers | Record<string, string | undefined>; body: unknown },
  opts: HandlerOptions = {}
): Promise<Response> {
  const clientIp = extractClientIp(req.headers);

  const authHeader =
    req.headers instanceof Headers
      ? req.headers.get('authorization') || ''
      : Object.entries(req.headers).find(([k]) => k.toLowerCase() === 'authorization')?.[1] || '';

  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : '';

  const tokenCheck = verifyEphemeralSessionToken({
    token: bearerToken,
    clientIp,
    secret: opts.secretKey,
    nowMs: opts.nowMs,
  });

  if (!tokenCheck.valid) {
    return Response.json(
      { error: tokenCheck.reason, code: 'INVALID_SESSION' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const rate = checkIpRateLimit({
    bucket: 'chat',
    clientIp,
    secret: opts.secretKey,
    nowMs: opts.nowMs,
    store: opts.rateStore,
  });

  if (!rate.allowed) {
    return Response.json(
      { error: 'Rate limit exceeded. Please pause briefly before sending another question.', code: 'RATE_LIMITED' },
      {
        status: 429,
        headers: { 'Retry-After': String(rate.retryAfterSeconds), 'Cache-Control': 'no-store' },
      }
    );
  }

  const sanitized = sanitizeChatRequestPayload(req.body);
  if (!sanitized.ok) {
    return Response.json(
      { error: sanitized.error, code: 'INVALID_PAYLOAD' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const userTurns = sanitized.data.messages.filter((m) => m.role === 'user').length;
  const turnBudget = checkAndIncrementSessionTurn({
    sid: tokenCheck.claims.sid,
    expiresAt: tokenCheck.claims.exp,
    clientUserTurnCount: userTurns,
    nowMs: opts.nowMs,
    store: opts.turnStore,
  });

  if (!turnBudget.allowed) {
    return Response.json(
      {
        error: `This session has reached the ${turnBudget.maxTurns}-turn cap. Start a new chat session to continue exploring names.`,
        code: 'MAX_TURNS_EXCEEDED',
        maxTurns: turnBudget.maxTurns,
      },
      { status: 429, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const latestUserText =
    sanitized.data.messages[sanitized.data.messages.length - 1].content;
  const openAiApiKey =
    opts.openAiApiKey !== undefined ? opts.openAiApiKey : process.env.OPENAI_API_KEY || '';

  let moderation;
  try {
    moderation = await moderateUserPrompt({
      text: latestUserText,
      apiKey: openAiApiKey,
      fetchImpl: opts.fetchImpl,
    });
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error
            ? `Safety moderation service error: ${err.message}`
            : 'Moderation service unavailable.',
        code: 'MODERATION_UNAVAILABLE',
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (!moderation.allowed) {
    return Response.json(
      {
        blocked: true,
        source: moderation.source,
        categories: moderation.flaggedCategories,
        error: moderation.refusalMessage,
        turnsUsed: turnBudget.turnsUsed,
        maxTurns: turnBudget.maxTurns,
      },
      { status: 422, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const stream = await orchestrateChatStream({
    payload: sanitized.data,
    turnsUsed: turnBudget.turnsUsed,
    maxTurns: turnBudget.maxTurns,
    remainingRequests: rate.remaining,
    apiKey: openAiApiKey,
    fetchImpl: opts.fetchImpl,
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
