export interface RateLimitDecision {
  allowed: boolean;
  reason?: 'burst_limited' | 'daily_limit_reached';
  remainingToday: number;
  dailyLimit: number;
  retryAfterSeconds?: number;
}

interface IpBucket {
  minuteTimestamps: number[];
  dayKey: string;
  dayCount: number;
}

const BURST_WINDOW_MS = 60_000;
const BURST_MAX_PER_MIN = 12;

/**
 * Lightweight in-memory IP rate limiter for zero-cost deployments (Vercel / Render).
 * Note: For high-traffic multi-instance scale, swap this Map for Upstash Redis / Vercel KV.
 */
const ipBuckets = new Map<string, IpBucket>();

function getUtcDayKey(nowMs: number): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

function pruneBuckets(nowMs: number, currentDay: string): void {
  if (ipBuckets.size < 500) return;
  for (const [ip, bucket] of ipBuckets) {
    const recent = bucket.minuteTimestamps.filter((ts) => nowMs - ts < BURST_WINDOW_MS);
    if (bucket.dayKey !== currentDay && recent.length === 0) {
      ipBuckets.delete(ip);
    } else {
      bucket.minuteTimestamps = recent;
    }
  }
}

export function extractClientIp(headers: Headers): string {
  const xff = headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  const realIp = headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'local-unknown';
}

export function getPublicFeatureFlags(): { isPaidEnabled: boolean; dailyLimit: number } {
  const isPaidEnabled = String(process.env.IS_PAID_ENABLED || 'false').toLowerCase() === 'true';
  const parsedLimit = Number.parseInt(process.env.FREE_DAILY_MESSAGE_LIMIT || '20', 10);
  const dailyLimit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 20;
  return { isPaidEnabled, dailyLimit };
}

export function checkAndConsumeRateLimit(
  ip: string,
  options?: { nowMs?: number; dailyLimitOverride?: number; burstMaxOverride?: number }
): RateLimitDecision {
  const nowMs = options?.nowMs ?? Date.now();
  const dayKey = getUtcDayKey(nowMs);
  const { dailyLimit: envLimit } = getPublicFeatureFlags();
  const dailyLimit = options?.dailyLimitOverride ?? envLimit;
  const burstMax = options?.burstMaxOverride ?? BURST_MAX_PER_MIN;

  pruneBuckets(nowMs, dayKey);

  let bucket = ipBuckets.get(ip);
  if (!bucket) {
    bucket = { minuteTimestamps: [], dayKey, dayCount: 0 };
    ipBuckets.set(ip, bucket);
  }

  // Reset daily counter at UTC day boundary
  if (bucket.dayKey !== dayKey) {
    bucket.dayKey = dayKey;
    bucket.dayCount = 0;
  }

  // Purge stale minute timestamps
  bucket.minuteTimestamps = bucket.minuteTimestamps.filter((ts) => nowMs - ts < BURST_WINDOW_MS);

  if (bucket.minuteTimestamps.length >= burstMax) {
    const oldest = bucket.minuteTimestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((BURST_WINDOW_MS - (nowMs - oldest)) / 1000));
    return {
      allowed: false,
      reason: 'burst_limited',
      remainingToday: Math.max(0, dailyLimit - bucket.dayCount),
      dailyLimit,
      retryAfterSeconds,
    };
  }

  if (bucket.dayCount >= dailyLimit) {
    return {
      allowed: false,
      reason: 'daily_limit_reached',
      remainingToday: 0,
      dailyLimit,
    };
  }

  bucket.minuteTimestamps.push(nowMs);
  bucket.dayCount += 1;

  return {
    allowed: true,
    remainingToday: Math.max(0, dailyLimit - bucket.dayCount),
    dailyLimit,
  };
}

/** Test-only helper to reset the in-memory store. */
export function __resetRateLimiterForTests(): void {
  ipBuckets.clear();
}
