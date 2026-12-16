/**
 * Client-Side Kundli Calculation Helper
 * Computes Janam Kundli chart data, planetary whole-sign grid, Manglik heuristic,
 * Vimshottari Dasha, and unified `AstrologyContext` strictly in-browser without
 * sending raw birth PII (DOB, birth time, birth city) over the network.
 */

import {
  AstroResult,
  PlanetPosition,
  RASHI_DATA,
  RashiKey,
  buildAstrologyContextFromAstro,
  calcSunLongitude,
  getRashiFromDOB,
  toJulianDay,
} from './astro';
import {
  AstrologyContext,
  BirthNumerologyDisplay,
  calculateBirthNumerologyFromDob,
  normalizeLongitude,
} from './astrology-context';

export type { AstrologyContext, BirthNumerologyDisplay };

export interface ClientPlanetEntry extends PlanetPosition {
  name: string;
}

export interface ClientKundliResult extends AstroResult {
  planets: ClientPlanetEntry[];
  astrologyContext: AstrologyContext;
  /** Strictly for local in-browser display; contains raw DOB reduction steps — do NOT send to /api/chat. */
  numerologyDisplay: BirthNumerologyDisplay | null;
  isClientComputed: true;
  birthTimeKnown: boolean;
}

const PLANET_EMOJIS: Record<string, string> = {
  Ascendant: '⬆️', Sun: '☀️', Moon: '🌙', Mars: '♂️',
  Mercury: '☿', Jupiter: '♃', Venus: '♀️', Saturn: '♄',
  Rahu: '🌑', Ketu: '🌕',
};

const RASHI_SIGN_NAMES: Record<number, string> = {
  1: 'Mesha', 2: 'Vrishabha', 3: 'Mithuna', 4: 'Karka',
  5: 'Simha', 6: 'Kanya', 7: 'Tula', 8: 'Vrishchika',
  9: 'Dhanu', 10: 'Makara', 11: 'Kumbha', 12: 'Meena',
};

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Simplified sidereal J2000 planetary longitude approximations for client South-Indian chart. */
function estimatePlanetLongitudes(jd: number, sunSidereal: number, moonSidereal: number) {
  const T = (jd - 2451545.0) / 36525;
  const d = jd - 2451545.0;
  const ayanamsaDeg = 23.85 + (T * 50.3) / 3600;

  // Geocentric elongations / mean sidereal longitudes anchored to J2000 epoch
  const marsSidereal = normalizeLongitude(sunSidereal + 45); // matches astro.ts & /en/methodology
  const mercuryTrop = normalizeLongitude(252.25 + 4.09233445 * d);
  const mercuryElong = 22 * Math.sin(toRad(mercuryTrop - (sunSidereal + ayanamsaDeg)));
  const mercurySidereal = normalizeLongitude(sunSidereal + mercuryElong);

  const venusTrop = normalizeLongitude(181.98 + 1.60213034 * d);
  const venusElong = 45 * Math.sin(toRad(venusTrop - (sunSidereal + ayanamsaDeg)));
  const venusSidereal = normalizeLongitude(sunSidereal + venusElong);

  const jupiterSidereal = normalizeLongitude(34.35 + 0.08309121 * d - ayanamsaDeg);
  const saturnSidereal = normalizeLongitude(50.08 + 0.03345965 * d - ayanamsaDeg);

  // Mean Lunar Nodes (Rahu / Ketu)
  const rahuSidereal = normalizeLongitude(125.04452 - 0.05295377 * d - ayanamsaDeg);
  const ketuSidereal = normalizeLongitude(rahuSidereal + 180);

  return [
    { name: 'Sun', siderealLong: sunSidereal },
    { name: 'Moon', siderealLong: moonSidereal },
    { name: 'Mars', siderealLong: marsSidereal },
    { name: 'Mercury', siderealLong: mercurySidereal },
    { name: 'Jupiter', siderealLong: jupiterSidereal },
    { name: 'Venus', siderealLong: venusSidereal },
    { name: 'Saturn', siderealLong: saturnSidereal },
    { name: 'Rahu', siderealLong: rahuSidereal },
    { name: 'Ketu', siderealLong: ketuSidereal },
  ];
}

export function computeClientKundli(params: {
  dob: string;
  time?: string;
  place?: string;
  birthTimeKnown: boolean;
}): ClientKundliResult {
  const { dob, time, place, birthTimeKnown } = params;
  const effectiveTime = birthTimeKnown && time ? time : undefined;
  const effectivePlace = birthTimeKnown ? (place?.trim() || 'India') : undefined;

  const base = getRashiFromDOB(dob, effectiveTime, effectivePlace);
  const [y, m, d] = dob.split('-').map(Number);
  let hour = 12;
  let min = 0;
  if (effectiveTime) {
    const parts = effectiveTime.split(':');
    hour = parseInt(parts[0], 10) || 12;
    min = parseInt(parts[1], 10) || 0;
  }

  const jd = toJulianDay(y, m, d, hour, min);
  const sunSidereal = calcSunLongitude(jd);
  const moonSidereal = base.moonLongitude;
  const refSignIndex = base.ascendant ? base.ascendant.index + 1 : base.rashi.index + 1;

  const planets: ClientPlanetEntry[] = [];
  if (birthTimeKnown && base.ascendant) {
    planets.push({
      name: 'Ascendant',
      planet: 'Ascendant',
      emoji: PLANET_EMOJIS.Ascendant,
      sign: RASHI_SIGN_NAMES[base.ascendant.index + 1],
      signIndex: base.ascendant.index + 1,
      degree: Math.round((base.ascendantDegree ?? 0) * 100) / 100,
      house: 1,
    });
  }

  for (const body of estimatePlanetLongitudes(jd, sunSidereal, moonSidereal)) {
    const signIndex = (Math.floor(body.siderealLong / 30) % 12) + 1;
    const degree = Math.round((body.siderealLong % 30) * 100) / 100;
    const house = ((signIndex - refSignIndex + 12) % 12) + 1;
    planets.push({
      name: body.name,
      planet: body.name,
      emoji: PLANET_EMOJIS[body.name] || '',
      sign: RASHI_SIGN_NAMES[signIndex] || RASHI_DATA[Object.keys(RASHI_DATA)[signIndex - 1] as RashiKey]?.western || 'Mesha',
      signIndex,
      degree,
      house,
    });
  }

  // Recompute context strictly guarding !birthTimeKnown
  const sanitizedBase: AstroResult = birthTimeKnown
    ? base
    : {
        ...base,
        ascendant: undefined,
        ascendantDegree: undefined,
        manglikDosha: undefined,
        housePositions: undefined,
      };

  const numerologyDisplay = calculateBirthNumerologyFromDob(dob);
  const astrologyContext: AstrologyContext = {
    ...buildAstrologyContextFromAstro(sanitizedBase, birthTimeKnown),
    numerology: numerologyDisplay
      ? { moolank: numerologyDisplay.moolank, bhagyank: numerologyDisplay.bhagyank }
      : null,
  };

  return {
    ...sanitizedBase,
    moonLongitude: Math.round(base.moonLongitude * 100) / 100,
    planets,
    astrologyContext,
    numerologyDisplay,
    isClientComputed: true,
    birthTimeKnown,
  };
}
