/**
 * Tool: get_namkaran_muhurta (Optional / Stubbed with Bounded In-Memory Cache)
 *
 * PRIVACY GATE: Requires `consentConfirmed === true` before processing any
 * ceremony date (`YYYY-MM-DD`) and city coordinates. Keyed strictly by date and
 * rounded coordinates inside a short-lived in-memory TTL cache (zero DB storage).
 */

import { calcMoonLongitude, calcSunLongitude, getCityCoords, getRashiFromDOB, toJulianDay } from '@/lib/astro';

export interface GetNamkaranMuhurtaInput {
  ceremonyDate: string; // YYYY-MM-DD
  city?: string;
  latitude?: number;
  longitude?: number;
  consentConfirmed: boolean;
  babyNakshatra?: string;
}

export interface MuhurtaLookupResult {
  ceremonyDate: string;
  resolvedCity: string;
  coordinates: { latitude: number; longitude: number };
  weekday: string;
  isTraditionalAuspiciousVaar: boolean;
  paksha: 'Shukla Paksha (Waxing Moon)' | 'Krishna Paksha (Waning Moon)';
  approximateTithi: number; // 1..15 within Paksha
  lunarNakshatra: string;
  lunarNakshatraSanskrit: string;
  lunarRashi: string;
  amavasyaWarning: boolean;
  notes: string[];
  isStub: boolean;
  source: 'external_panchang_api' | 'stub_astronomical_baseline';
  accuracyDisclaimer: string;
}

export interface GetNamkaranMuhurtaOutput {
  status: 'consent_required' | 'ok' | 'invalid_input';
  requiresExplicitConsent: boolean;
  consentPrompt?: string;
  cacheHit: boolean;
  cacheKey: string | null;
  data: MuhurtaLookupResult | null;
  error?: string;
}

interface CacheEntry {
  expiresAt: number;
  value: MuhurtaLookupResult;
}

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_CACHE_SIZE = 250;
const muhurtaCache = new Map<string, CacheEntry>();

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const AUSPICIOUS_VAARS = new Set(['Monday', 'Wednesday', 'Thursday', 'Friday']);

function buildCacheKey(ceremonyDate: string, lat: number, lon: number): string {
  const latKey = lat.toFixed(2);
  const lonKey = lon.toFixed(2);
  return `${ceremonyDate}|${latKey},${lonKey}`;
}

function getCachedMuhurta(key: string): MuhurtaLookupResult | null {
  const hit = muhurtaCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    muhurtaCache.delete(key);
    return null;
  }
  return hit.value;
}

function setCachedMuhurta(key: string, value: MuhurtaLookupResult): void {
  if (muhurtaCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = muhurtaCache.keys().next().value;
    if (oldestKey) muhurtaCache.delete(oldestKey);
  }
  muhurtaCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, value });
}

export function clearMuhurtaCacheForTests(): void {
  muhurtaCache.clear();
}

export function getMuhurtaCacheSizeForTests(): number {
  return muhurtaCache.size;
}

function isValidIsoDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export async function getNamkaranMuhurta(
  input: GetNamkaranMuhurtaInput
): Promise<GetNamkaranMuhurtaOutput> {
  if (input.consentConfirmed !== true) {
    return {
      status: 'consent_required',
      requiresExplicitConsent: true,
      consentPrompt:
        'Please confirm that you want to submit the planned ceremony date and city coordinates to check traditional Namkaran Panchang guidance (cached ephemerally in memory only; never saved to any database).',
      cacheHit: false,
      cacheKey: null,
      data: null,
    };
  }

  const ceremonyDate = (input.ceremonyDate || '').trim();
  if (!isValidIsoDate(ceremonyDate)) {
    return {
      status: 'invalid_input',
      requiresExplicitConsent: false,
      cacheHit: false,
      cacheKey: null,
      data: null,
      error: 'ceremonyDate must be a valid calendar date in YYYY-MM-DD format.',
    };
  }

  const resolvedCity = (input.city || 'New Delhi').trim();
  const [fallbackLat, fallbackLon] = getCityCoords(resolvedCity);
  const latitude =
    typeof input.latitude === 'number' && Number.isFinite(input.latitude)
      ? Math.round(input.latitude * 100) / 100
      : Math.round(fallbackLat * 100) / 100;
  const longitude =
    typeof input.longitude === 'number' && Number.isFinite(input.longitude)
      ? Math.round(input.longitude * 100) / 100
      : Math.round(fallbackLon * 100) / 100;

  const cacheKey = buildCacheKey(ceremonyDate, latitude, longitude);
  const cached = getCachedMuhurta(cacheKey);
  if (cached) {
    return {
      status: 'ok',
      requiresExplicitConsent: false,
      cacheHit: true,
      cacheKey,
      data: cached,
    };
  }

  // Optional external Panchang API hook when configured server-side
  const apiUrl = process.env.PANCHANG_API_URL;
  const apiKey = process.env.PANCHANG_API_KEY;
  if (apiUrl && apiKey) {
    try {
      const resp = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify({
          date: ceremonyDate,
          latitude,
          longitude,
        }),
      });
      if (resp.ok) {
        const ext = (await resp.json()) as Partial<MuhurtaLookupResult>;
        if (ext && ext.lunarNakshatra && ext.weekday) {
          const result: MuhurtaLookupResult = {
            ceremonyDate,
            resolvedCity,
            coordinates: { latitude, longitude },
            weekday: ext.weekday,
            isTraditionalAuspiciousVaar:
              ext.isTraditionalAuspiciousVaar ?? AUSPICIOUS_VAARS.has(ext.weekday),
            paksha: ext.paksha ?? 'Shukla Paksha (Waxing Moon)',
            approximateTithi: ext.approximateTithi ?? 1,
            lunarNakshatra: ext.lunarNakshatra,
            lunarNakshatraSanskrit: ext.lunarNakshatraSanskrit ?? '',
            lunarRashi: ext.lunarRashi ?? '',
            amavasyaWarning: ext.amavasyaWarning ?? false,
            notes: ext.notes ?? [],
            isStub: false,
            source: 'external_panchang_api',
            accuracyDisclaimer:
              'External Panchang API response cached ephemerally for this date/location.',
          };
          setCachedMuhurta(cacheKey, result);
          return {
            status: 'ok',
            requiresExplicitConsent: false,
            cacheHit: false,
            cacheKey,
            data: result,
          };
        }
      }
    } catch {
      // Fall back cleanly to deterministic astronomical baseline stub below
    }
  }

  // Deterministic astronomical baseline (uses existing Meeus + Lahiri formulas, no hallucinated Choghadiya hours)
  const [y, m, d] = ceremonyDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const weekday = WEEKDAYS[dt.getUTCDay()];
  const isTraditionalAuspiciousVaar = AUSPICIOUS_VAARS.has(weekday);

  const astroMorning = getRashiFromDOB(ceremonyDate, '09:00', resolvedCity);
  const jd = toJulianDay(y, m, d, 9, 0);
  const moonLong = calcMoonLongitude(jd);
  const sunLong = calcSunLongitude(jd);
  const elongationDeg = ((moonLong - sunLong) % 360 + 360) % 360;
  const fullTithiIndex = Math.floor(elongationDeg / 12) + 1; // 1..30
  const isShukla = fullTithiIndex <= 15;
  const approximateTithi = isShukla ? fullTithiIndex : fullTithiIndex - 15;
  const amavasyaWarning = fullTithiIndex === 30 || fullTithiIndex === 1;

  const notes: string[] = [
    `${weekday} is traditionally ${isTraditionalAuspiciousVaar ? 'among favored Vaars (Mon, Wed, Thu, Fri)' : 'not among primary Vaars (families often consult a priest or prefer Mon/Wed/Thu/Fri)'} for Namkaran.`,
    `Estimated lunar phase: ${isShukla ? 'Shukla Paksha (waxing)' : 'Krishna Paksha (waning)'}, approx. Tithi ${approximateTithi}.`,
    `Transit Moon Nakshatra baseline (~09:00): ${astroMorning.nakshatra.name} (${astroMorning.nakshatra.sanskrit}).`,
  ];

  if (amavasyaWarning) {
    notes.push('New-moon proximity (Amavasya boundary) detected; traditional Panchang guides typically advise avoiding Amavasya for Namkaran.');
  }
  if (input.babyNakshatra && input.babyNakshatra.toLowerCase() === astroMorning.nakshatra.name.toLowerCase()) {
    notes.push(`Date aligns with transit Moon in ${astroMorning.nakshatra.name}, matching the baby's Janma Nakshatra.`);
  }

  const stubResult: MuhurtaLookupResult = {
    ceremonyDate,
    resolvedCity,
    coordinates: { latitude, longitude },
    weekday,
    isTraditionalAuspiciousVaar,
    paksha: isShukla ? 'Shukla Paksha (Waxing Moon)' : 'Krishna Paksha (Waning Moon)',
    approximateTithi,
    lunarNakshatra: astroMorning.nakshatra.name,
    lunarNakshatraSanskrit: astroMorning.nakshatra.sanskrit,
    lunarRashi: astroMorning.rashi.western,
    amavasyaWarning,
    notes,
    isStub: true,
    source: 'stub_astronomical_baseline',
    accuracyDisclaimer:
      'Astronomical baseline stub (approximate Tithi/Paksha and Nakshatra from simplified formulas). Verify local sunrise Rahu Kaal and exact Panchang Muhurat with a trusted regional Panchang or priest.',
  };

  setCachedMuhurta(cacheKey, stubResult);

  return {
    status: 'ok',
    requiresExplicitConsent: false,
    cacheHit: false,
    cacheKey,
    data: stubResult,
  };
}

export const GET_NAMKARAN_MUHURTA_SCHEMA = {
  type: 'function',
  function: {
    name: 'get_namkaran_muhurta',
    description:
      'Optional Panchang guidance helper for a planned Namkaran ceremony date (YYYY-MM-DD) and city. Gated behind explicit user confirmation (`consentConfirmed: true`) before computing or caching.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['ceremonyDate', 'consentConfirmed'],
      properties: {
        ceremonyDate: {
          type: 'string',
          description: 'Planned ceremony date in YYYY-MM-DD format.',
        },
        city: {
          type: 'string',
          description: 'City name for coordinates lookup (optional, defaults to New Delhi).',
        },
        latitude: {
          type: 'number',
          description: 'Optional latitude override.',
        },
        longitude: {
          type: 'number',
          description: 'Optional longitude override.',
        },
        consentConfirmed: {
          type: 'boolean',
          description: 'Must be true only after the user explicitly consents to sharing ceremony date and city.',
        },
        babyNakshatra: {
          type: 'string',
          description: 'Optional baby Janma Nakshatra name from derived AstrologyContext.',
        },
      },
    },
  },
} as const;
