import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { AstrologyContext } from '@/lib/astrology-context';
import type {
  CoupleContext,
  CoupleDurationBucket,
  CouplePartnerSummary,
} from '@/lib/milan-compatibility';
import { ALL_LOCALES, Locale } from '@/lib/seo/locales';

export const MAX_SESSION_TURNS = 15;
export const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
export const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const EPHEMERAL_FALLBACK_SECRET = randomUUID();
const FORBIDDEN_PII_KEYS = new Set([
  'dob',
  'dobA',
  'dobB',
  'dateOfBirth',
  'birthDate',
  'timeOfBirth',
  'birthTime',
  'placeOfBirth',
  'birthCity',
  'city',
  'latitude',
  'longitude',
  'moolankReduction',
  'bhagyankReduction',
]);

interface RateWindowConfig {
  windowMs: number;
  maxRequests: number;
}

const RATE_POLICIES: Record<'chat' | 'session', RateWindowConfig[]> = {
  chat: [
    { windowMs: 60 * 1000, maxRequests: 15 },
    { windowMs: 60 * 60 * 1000, maxRequests: 60 },
  ],
  session: [{ windowMs: 60 * 1000, maxRequests: 10 }],
};

const MAX_RATE_KEYS = 5000;
const MAX_SESSION_COUNTERS = 10000;

const rateLimitStore = new Map<string, number[]>();
const sessionTurnStore = new Map<string, { count: number; expiresAt: number }>();

export interface EphemeralSessionClaims {
  sid: string;
  ipHash: string;
  iat: number;
  exp: number;
  turnstileVerified: boolean;
}

export interface SanitizedChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export type ChatPersona = 'sarla' | 'milan';

export interface SanitizedChatPayload {
  persona: ChatPersona;
  language: Locale;
  messages: SanitizedChatMessage[];
  astrologyContext: AstrologyContext | null;
  coupleContext: CoupleContext | null;
  ceremonyConsent: {
    consentConfirmed: boolean;
    ceremonyDate?: string;
    latitude?: number;
    longitude?: number;
    city?: string;
  } | null;
}

function getSigningSecret(explicitSecret?: string): string {
  return (
    explicitSecret ||
    process.env.CHAT_SESSION_SECRET ||
    process.env.OPENAI_API_KEY ||
    EPHEMERAL_FALLBACK_SECRET
  );
}

/**
 * Extracts best-effort client IP from standard proxy headers without mutating request state.
 */
export function extractClientIp(headers: Headers | Record<string, string | undefined>): string {
  const get = (name: string): string => {
    if (headers instanceof Headers) return headers.get(name) || '';
    const found = Object.entries(headers).find(
      ([k]) => k.toLowerCase() === name.toLowerCase()
    );
    return found?.[1] || '';
  };

  const cf = get('cf-connecting-ip').trim();
  if (cf) return cf;
  const xff = get('x-forwarded-for').split(',')[0]?.trim();
  if (xff) return xff;
  const real = get('x-real-ip').trim();
  return real || '127.0.0.1';
}

export function hashIp(ip: string, secret?: string): string {
  return createHmac('sha256', getSigningSecret(secret))
    .update(ip)
    .digest('hex')
    .slice(0, 24);
}

/**
 * Verifies a Cloudflare Turnstile response token when `TURNSTILE_SECRET_KEY` is configured.
 * If no secret key is configured yet in the environment, returns `turnstileEnforced: false`
 * while still validating the client consent handshake cleanly.
 */
export async function verifyTurnstileToken({
  token,
  clientIp,
  secretKey = process.env.TURNSTILE_SECRET_KEY || '',
  fetchImpl = globalThis.fetch,
}: {
  token?: string;
  clientIp: string;
  secretKey?: string;
  fetchImpl?: typeof fetch;
}): Promise<{ ok: boolean; turnstileEnforced: boolean; reason?: string }> {
  if (!secretKey) {
    return {
      ok: true,
      turnstileEnforced: false,
      reason: 'turnstile_secret_not_configured',
    };
  }

  const trimmed = (token || '').trim();
  if (!trimmed) {
    return {
      ok: false,
      turnstileEnforced: true,
      reason: 'Missing Cloudflare Turnstile verification token.',
    };
  }

  if (typeof fetchImpl !== 'function') {
    return {
      ok: false,
      turnstileEnforced: true,
      reason: 'Server fetch unavailable for Turnstile verification.',
    };
  }

  const body = new URLSearchParams({
    secret: secretKey,
    response: trimmed,
    remoteip: clientIp,
  });

  try {
    const res = await fetchImpl(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    if (!res.ok) {
      return {
        ok: false,
        turnstileEnforced: true,
        reason: `Turnstile verification HTTP ${res.status}`,
      };
    }
    const data = (await res.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (!data.success) {
      return {
        ok: false,
        turnstileEnforced: true,
        reason: `Turnstile rejected (${(data['error-codes'] || ['unknown']).join(', ')})`,
      };
    }
    return { ok: true, turnstileEnforced: true };
  } catch (err) {
    return {
      ok: false,
      turnstileEnforced: true,
      reason: err instanceof Error ? err.message : 'Turnstile verification failed',
    };
  }
}

function signPayloadB64(payloadB64: string, secret?: string): string {
  return createHmac('sha256', getSigningSecret(secret))
    .update(payloadB64)
    .digest('base64url');
}

/**
 * Mints a signed, short-lived HMAC-SHA256 session token (zero DB persistence).
 */
export function mintEphemeralSessionToken({
  clientIp,
  turnstileVerified,
  secret,
  nowMs = Date.now(),
}: {
  clientIp: string;
  turnstileVerified: boolean;
  secret?: string;
  nowMs?: number;
}): { token: string; claims: EphemeralSessionClaims } {
  const claims: EphemeralSessionClaims = {
    sid: randomUUID(),
    ipHash: hashIp(clientIp, secret),
    iat: nowMs,
    exp: nowMs + SESSION_TTL_MS,
    turnstileVerified,
  };
  const payloadB64 = Buffer.from(JSON.stringify(claims), 'utf8').toString('base64url');
  const sig = signPayloadB64(payloadB64, secret);
  return {
    token: `${payloadB64}.${sig}`,
    claims,
  };
}

/**
 * Verifies signature, expiry, and IP binding of an ephemeral chat session token.
 */
export function verifyEphemeralSessionToken({
  token,
  clientIp,
  secret,
  nowMs = Date.now(),
}: {
  token: string;
  clientIp: string;
  secret?: string;
  nowMs?: number;
}): { valid: true; claims: EphemeralSessionClaims } | { valid: false; reason: string } {
  const parts = (token || '').split('.');
  if (parts.length !== 2) {
    return { valid: false, reason: 'Malformed session token.' };
  }
  const [payloadB64, sig] = parts;
  const expectedSig = signPayloadB64(payloadB64, secret);
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, reason: 'Invalid session token signature.' };
  }

  let claims: EphemeralSessionClaims;
  try {
    claims = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return { valid: false, reason: 'Corrupt session token payload.' };
  }

  if (!claims.sid || typeof claims.exp !== 'number' || nowMs > claims.exp) {
    return { valid: false, reason: 'Session token expired. Please start a fresh session.' };
  }

  const callerHash = hashIp(clientIp, secret);
  if (claims.ipHash !== callerHash) {
    return { valid: false, reason: 'Session token IP mismatch.' };
  }

  return { valid: true, claims };
}

/**
 * Sliding-window per-IP rate limiter (in-memory, zero persistent storage of raw IPs).
 */
export function checkIpRateLimit({
  bucket,
  clientIp,
  secret,
  nowMs = Date.now(),
  store = rateLimitStore,
}: {
  bucket: 'chat' | 'session';
  clientIp: string;
  secret?: string;
  nowMs?: number;
  store?: Map<string, number[]>;
}): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const policies = RATE_POLICIES[bucket];
  const maxWindow = Math.max(...policies.map((p) => p.windowMs));
  const key = `${bucket}:${createHash('sha256').update(hashIp(clientIp, secret)).digest('hex').slice(0, 16)}`;

  if (store.size >= MAX_RATE_KEYS && !store.has(key)) {
    const firstKey = store.keys().next().value;
    if (firstKey) store.delete(firstKey);
  }

  const prev = (store.get(key) || []).filter((ts) => nowMs - ts < maxWindow);

  for (const policy of policies) {
    const inWindow = prev.filter((ts) => nowMs - ts < policy.windowMs);
    if (inWindow.length >= policy.maxRequests) {
      const oldest = inWindow[0] ?? nowMs;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + policy.windowMs - nowMs) / 1000));
      store.set(key, prev);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
      };
    }
  }

  prev.push(nowMs);
  store.set(key, prev);

  const minutePolicy = policies[0];
  const minuteCount = prev.filter((ts) => nowMs - ts < minutePolicy.windowMs).length;
  return {
    allowed: true,
    remaining: Math.max(0, minutePolicy.maxRequests - minuteCount),
    retryAfterSeconds: 0,
  };
}

/**
 * Enforces the 15-turn cap per ephemeral session both by server-tracked turn count
 * (preventing history truncation bypass) and by client-submitted history turn count.
 */
export function checkAndIncrementSessionTurn({
  sid,
  expiresAt,
  clientUserTurnCount,
  nowMs = Date.now(),
  store = sessionTurnStore,
}: {
  sid: string;
  expiresAt: number;
  clientUserTurnCount: number;
  nowMs?: number;
  store?: Map<string, { count: number; expiresAt: number }>;
}): { allowed: boolean; turnsUsed: number; maxTurns: number } {
  if (clientUserTurnCount > MAX_SESSION_TURNS) {
    return { allowed: false, turnsUsed: clientUserTurnCount, maxTurns: MAX_SESSION_TURNS };
  }

  if (store.size >= MAX_SESSION_COUNTERS && !store.has(sid)) {
    for (const [k, v] of store.entries()) {
      if (v.expiresAt <= nowMs) store.delete(k);
    }
    if (store.size >= MAX_SESSION_COUNTERS) {
      const oldest = store.keys().next().value;
      if (oldest) store.delete(oldest);
    }
  }

  const existing = store.get(sid);
  const currentCount = existing && existing.expiresAt > nowMs ? existing.count : 0;
  const nextCount = currentCount + 1;

  if (nextCount > MAX_SESSION_TURNS) {
    return { allowed: false, turnsUsed: currentCount, maxTurns: MAX_SESSION_TURNS };
  }

  store.set(sid, { count: nextCount, expiresAt });
  return { allowed: true, turnsUsed: nextCount, maxTurns: MAX_SESSION_TURNS };
}

/**
 * Strictly validates request payload structure, enforces zero raw birth PII in
 * `astrologyContext`, and guarantees `lagna === null` when `birthTimeKnown === false`.
 */
export function sanitizeChatRequestPayload(rawBody: unknown):
  | { ok: true; data: SanitizedChatPayload }
  | { ok: false; error: string } {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const record = rawBody as Record<string, unknown>;
  const persona: ChatPersona = record.persona === 'milan' ? 'milan' : 'sarla';
  const langRaw = typeof record.language === 'string' ? record.language : 'en';
  const language: Locale = (ALL_LOCALES as readonly string[]).includes(langRaw)
    ? (langRaw as Locale)
    : 'en';

  if (!Array.isArray(record.messages) || record.messages.length === 0) {
    return { ok: false, error: 'messages must be a non-empty array.' };
  }

  const messages: SanitizedChatMessage[] = [];
  for (const item of record.messages.slice(-30)) {
    if (!item || typeof item !== 'object') continue;
    const msg = item as Record<string, unknown>;
    const role = msg.role;
    const content = typeof msg.content === 'string' ? msg.content.trim() : '';
    if ((role === 'user' || role === 'assistant') && content.length > 0) {
      messages.push({ role, content: content.slice(0, 1500) });
    }
  }

  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    return { ok: false, error: 'Latest chat message must be a non-empty user prompt.' };
  }

  let astrologyContext: AstrologyContext | null = null;
  if (record.astrologyContext !== undefined && record.astrologyContext !== null) {
    if (typeof record.astrologyContext !== 'object' || Array.isArray(record.astrologyContext)) {
      return { ok: false, error: 'astrologyContext must be an object or null.' };
    }
    const ctxObj = record.astrologyContext as Record<string, unknown>;
    for (const key of Object.keys(ctxObj)) {
      if (FORBIDDEN_PII_KEYS.has(key)) {
        return {
          ok: false,
          error: `Privacy violation: raw birth PII field '${key}' must stay in-browser and cannot be transmitted to /api/chat.`,
        };
      }
    }

    const birthTimeKnown = Boolean(ctxObj.birthTimeKnown);
    const padaRaw = Number(ctxObj.pada);
    const pada = (padaRaw >= 1 && padaRaw <= 4 ? padaRaw : 1) as 1 | 2 | 3 | 4;

    let numerology: AstrologyContext['numerology'] = null;
    if (ctxObj.numerology && typeof ctxObj.numerology === 'object' && !Array.isArray(ctxObj.numerology)) {
      const numObj = ctxObj.numerology as Record<string, unknown>;
      for (const nKey of Object.keys(numObj)) {
        if (FORBIDDEN_PII_KEYS.has(nKey)) {
          return {
            ok: false,
            error: `Privacy violation: raw birth PII field '${nKey}' must stay in-browser and cannot be transmitted to /api/chat.`,
          };
        }
      }
      const m = Number(numObj.moolank);
      const b = Number(numObj.bhagyank);
      if (Number.isInteger(m) && m >= 1 && m <= 9 && Number.isInteger(b) && b >= 1 && b <= 9) {
        numerology = { moolank: m, bhagyank: b };
      }
    }

    astrologyContext = {
      moonLongitude: Number(ctxObj.moonLongitude) || 0,
      rashi: String(ctxObj.rashi || ''),
      nakshatra: String(ctxObj.nakshatra || ''),
      pada,
      namaakshara: Array.isArray(ctxObj.namaakshara)
        ? ctxObj.namaakshara.map(String).slice(0, 8)
        : [],
      rashiFallbackLetters: Array.isArray(ctxObj.rashiFallbackLetters)
        ? ctxObj.rashiFallbackLetters.map(String).slice(0, 8)
        : [],
      lagna: birthTimeKnown && typeof ctxObj.lagna === 'string' ? ctxObj.lagna : null,
      activeDasha:
        typeof ctxObj.activeDasha === 'string' ? ctxObj.activeDasha.slice(0, 80) : null,
      manglikStatus:
        birthTimeKnown && typeof ctxObj.manglikStatus === 'string'
          ? ctxObj.manglikStatus.slice(0, 120)
          : null,
      birthTimeKnown,
      isCuspBorderline: Boolean(ctxObj.isCuspBorderline),
      adjacentPadaSyllables:
        ctxObj.isCuspBorderline && Array.isArray(ctxObj.adjacentPadaSyllables)
          ? ctxObj.adjacentPadaSyllables.map(String).slice(0, 8)
          : null,
      numerology,
    };
  }

  let coupleContext: CoupleContext | null = null;
  if (record.coupleContext !== undefined && record.coupleContext !== null) {
    if (typeof record.coupleContext !== 'object' || Array.isArray(record.coupleContext)) {
      return { ok: false, error: 'coupleContext must be an object or null.' };
    }
    const cc = record.coupleContext as Record<string, unknown>;
    const checkNoPii = (obj: Record<string, unknown>, scope: string): string | null => {
      for (const key of Object.keys(obj)) {
        if (FORBIDDEN_PII_KEYS.has(key)) {
          return `Privacy violation: raw birth PII field '${key}' in ${scope} must stay in-browser and cannot be transmitted to /api/chat.`;
        }
      }
      return null;
    };
    const rootErr = checkNoPii(cc, 'coupleContext');
    if (rootErr) return { ok: false, error: rootErr };

    const sanitizePartner = (
      rawPartner: unknown,
      fallbackLabel: string
    ): { ok: true; data: CouplePartnerSummary } | { ok: false; error: string } => {
      if (!rawPartner || typeof rawPartner !== 'object' || Array.isArray(rawPartner)) {
        return { ok: false, error: `Invalid ${fallbackLabel} object in coupleContext.` };
      }
      const p = rawPartner as Record<string, unknown>;
      const pErr = checkNoPii(p, fallbackLabel);
      if (pErr) return { ok: false, error: pErr };
      const moolank = Number(p.moolank);
      const bhagyank = Number(p.bhagyank);
      const namank = Number(p.namank);
      const namankCompound = Number(p.namankCompound);
      const personalYear = Number(p.personalYear);
      if (
        !Number.isInteger(moolank) || moolank < 1 || moolank > 9 ||
        !Number.isInteger(bhagyank) || bhagyank < 1 || bhagyank > 9 ||
        !Number.isInteger(personalYear) || personalYear < 1 || personalYear > 9
      ) {
        return { ok: false, error: `Invalid numerology integers for ${fallbackLabel}.` };
      }
      return {
        ok: true,
        data: {
          label: String(p.label || fallbackLabel).replace(/[^A-Za-z\s]/g, '').trim().slice(0, 24) || fallbackLabel,
          moolank,
          bhagyank,
          namank: Number.isFinite(namank) ? Math.trunc(namank) : 0,
          namankCompound: Number.isFinite(namankCompound) ? Math.trunc(namankCompound) : 0,
          namankIsMaster: Boolean(p.namankIsMaster),
          personalYear,
          rashi: typeof p.rashi === 'string' ? p.rashi.slice(0, 40) : null,
          nakshatra: typeof p.nakshatra === 'string' ? p.nakshatra.slice(0, 40) : null,
        },
      };
    };

    const pA = sanitizePartner(cc.partnerA, 'Partner A');
    if (!pA.ok) return pA;
    const pB = sanitizePartner(cc.partnerB, 'Partner B');
    if (!pB.ok) return pB;

    const validBuckets = new Set<CoupleDurationBucket>([
      'under_1_year',
      '1_to_3_years',
      'over_3_years',
    ]);
    const durationBucket: CoupleDurationBucket = validBuckets.has(
      cc.durationBucket as CoupleDurationBucket
    )
      ? (cc.durationBucket as CoupleDurationBucket)
      : '1_to_3_years';

    const validRel = new Set(['same', 'friendly', 'neutral', 'growth']);
    const rel = (v: unknown) =>
      validRel.has(String(v))
        ? (String(v) as 'same' | 'friendly' | 'neutral' | 'growth')
        : 'neutral';

    const scoreNum = Number(cc.compatibilityScorePercent);
    const compatibilityScorePercent = Number.isFinite(scoreNum)
      ? Math.min(92, Math.max(45, Math.round(scoreNum)))
      : 65;

    const compatibilityTier =
      compatibilityScorePercent >= 80
        ? 'very_high'
        : compatibilityScorePercent >= 65
        ? 'strong'
        : 'moderate';

    coupleContext = {
      partnerA: pA.data,
      partnerB: pB.data,
      durationBucket,
      durationLabel: String(cc.durationLabel || durationBucket).slice(0, 32),
      compatibilityScorePercent,
      compatibilityTier,
      compatibilityTierLabel: String(cc.compatibilityTierLabel || '').slice(0, 80),
      moolankRelation: rel(cc.moolankRelation),
      bhagyankRelation: rel(cc.bhagyankRelation),
      namankRelation: rel(cc.namankRelation),
      currentYear: Number.isInteger(Number(cc.currentYear))
        ? Number(cc.currentYear)
        : new Date().getFullYear(),
    };
  }

  let ceremonyConsent: SanitizedChatPayload['ceremonyConsent'] = null;
  if (record.ceremonyConsent && typeof record.ceremonyConsent === 'object') {
    const c = record.ceremonyConsent as Record<string, unknown>;
    if (c.consentConfirmed === true) {
      ceremonyConsent = {
        consentConfirmed: true,
        ceremonyDate: typeof c.ceremonyDate === 'string' ? c.ceremonyDate : undefined,
        latitude: typeof c.latitude === 'number' ? c.latitude : undefined,
        longitude: typeof c.longitude === 'number' ? c.longitude : undefined,
        city: typeof c.city === 'string' ? c.city.slice(0, 80) : undefined,
      };
    }
  }

  return {
    ok: true,
    data: {
      persona,
      language,
      messages,
      astrologyContext,
      coupleContext,
      ceremonyConsent,
    },
  };
}
