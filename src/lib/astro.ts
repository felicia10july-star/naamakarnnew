import { CITY_COORDS, getCityCoordinates } from './cities';
import {
  AstrologyContext,
  CUSP_PROXIMITY_DEG,
  PADA_SPAN_DEG,
  calculateBirthNumerologyFromDob,
  detectPadaCusp,
  normalizeLongitude,
  normalizeUniqueStrings,
} from './astrology-context';

export type { AstrologyContext };
export { detectPadaCusp, CUSP_PROXIMITY_DEG, PADA_SPAN_DEG };

export type RashiKey =
  | 'mesha' | 'vrishabha' | 'mithuna' | 'karka'
  | 'simha' | 'kanya' | 'tula' | 'vrishchika'
  | 'dhanu' | 'makara' | 'kumbha' | 'meena';

export interface RashiData {
  key: RashiKey;
  sanskrit: string;
  western: string;
  emoji: string;
  syllables: string[];
  lord: string;
  element: string;
  index: number;
  quality: string;
  luckyColor: string;
  luckyDay: string;
  luckyNumber: number;
}

export interface NakshatraData {
  name: string;
  sanskrit: string;
  startDeg: number;
  endDeg: number;
  padas: [string, string, string, string];
  dashaLord: string;
  dashaYears: number;
  deity: string;
  symbol: string;
}

export interface DashaPeriod {
  planet: string;
  startYear: number;
  endYear: number;
  color: string;
  years: number;
}

export interface PlanetPosition {
  planet: string;
  sign: string;
  signIndex: number;
  house: number;
  degree: number;
  emoji: string;
}

export interface AstroResult {
  rashi: RashiData;
  nakshatra: NakshatraData;
  pada: 1 | 2 | 3 | 4;
  padaSyllable: string;
  moonLongitude: number;
  dasha: DashaPeriod[];
  ascendant?: RashiData;
  ascendantDegree?: number;
  sunSign?: RashiData;
  planets?: PlanetPosition[];
  manglikDosha?: boolean;
  housePositions?: Record<number, RashiKey>;
}

export const RASHI_DATA: Record<RashiKey, RashiData> = {
  mesha:      { key: 'mesha',      index: 0,  sanskrit: 'मेष',      western: 'Mesha (Aries)',       emoji: '♈', syllables: ['A','L','E','I'],       lord: 'Mars',    element: 'Fire',  quality: 'Cardinal', luckyColor: 'Red',    luckyDay: 'Tuesday',  luckyNumber: 9  },
  vrishabha:  { key: 'vrishabha',  index: 1,  sanskrit: 'वृषभ',     western: 'Vrishabha (Taurus)',  emoji: '♉', syllables: ['B','V','U','W'],       lord: 'Venus',   element: 'Earth', quality: 'Fixed',    luckyColor: 'White',  luckyDay: 'Friday',   luckyNumber: 6  },
  mithuna:    { key: 'mithuna',    index: 2,  sanskrit: 'मिथुन',    western: 'Mithuna (Gemini)',    emoji: '♊', syllables: ['K','Ch','Gh'],         lord: 'Mercury', element: 'Air',   quality: 'Mutable',  luckyColor: 'Green',  luckyDay: 'Wednesday',luckyNumber: 5  },
  karka:      { key: 'karka',      index: 3,  sanskrit: 'कर्क',     western: 'Karka (Cancer)',      emoji: '♋', syllables: ['D','H'],               lord: 'Moon',    element: 'Water', quality: 'Cardinal', luckyColor: 'Silver', luckyDay: 'Monday',   luckyNumber: 2  },
  simha:      { key: 'simha',      index: 4,  sanskrit: 'सिंह',     western: 'Simha (Leo)',         emoji: '♌', syllables: ['M','T'],               lord: 'Sun',     element: 'Fire',  quality: 'Fixed',    luckyColor: 'Gold',   luckyDay: 'Sunday',   luckyNumber: 1  },
  kanya:      { key: 'kanya',      index: 5,  sanskrit: 'कन्या',    western: 'Kanya (Virgo)',       emoji: '♍', syllables: ['P','Th'],              lord: 'Mercury', element: 'Earth', quality: 'Mutable',  luckyColor: 'Navy',   luckyDay: 'Wednesday',luckyNumber: 5  },
  tula:       { key: 'tula',       index: 6,  sanskrit: 'तुला',     western: 'Tula (Libra)',        emoji: '♎', syllables: ['R','T'],               lord: 'Venus',   element: 'Air',   quality: 'Cardinal', luckyColor: 'Pink',   luckyDay: 'Friday',   luckyNumber: 6  },
  vrishchika: { key: 'vrishchika', index: 7,  sanskrit: 'वृश्चिक',  western: 'Vrishchika (Scorpio)',emoji: '♏', syllables: ['N','Y'],               lord: 'Mars',    element: 'Water', quality: 'Fixed',    luckyColor: 'Maroon', luckyDay: 'Tuesday',  luckyNumber: 9  },
  dhanu:      { key: 'dhanu',      index: 8,  sanskrit: 'धनु',      western: 'Dhanu (Sagittarius)', emoji: '♐', syllables: ['Bh','Dh','Ph'],        lord: 'Jupiter', element: 'Fire',  quality: 'Mutable',  luckyColor: 'Yellow', luckyDay: 'Thursday', luckyNumber: 3  },
  makara:     { key: 'makara',     index: 9,  sanskrit: 'मकर',      western: 'Makara (Capricorn)',  emoji: '♑', syllables: ['Kh','J'],              lord: 'Saturn',  element: 'Earth', quality: 'Cardinal', luckyColor: 'Black',  luckyDay: 'Saturday', luckyNumber: 8  },
  kumbha:     { key: 'kumbha',     index: 10, sanskrit: 'कुंभ',     western: 'Kumbha (Aquarius)',   emoji: '♒', syllables: ['G','S','Sh'],          lord: 'Saturn',  element: 'Air',   quality: 'Fixed',    luckyColor: 'Blue',   luckyDay: 'Saturday', luckyNumber: 8  },
  meena:      { key: 'meena',      index: 11, sanskrit: 'मीन',      western: 'Meena (Pisces)',      emoji: '♓', syllables: ['D','Ch','Z','Th'],     lord: 'Jupiter', element: 'Water', quality: 'Mutable',  luckyColor: 'Indigo', luckyDay: 'Thursday', luckyNumber: 3  },
};

export const RASHI_LIST = Object.values(RASHI_DATA);

const DASHA_SEQUENCE: { planet: string; years: number; color: string }[] = [
  { planet: 'Ketu',    years: 7,  color: '#8B5CF6' },
  { planet: 'Venus',   years: 20, color: '#EC4899' },
  { planet: 'Sun',     years: 6,  color: '#F97316' },
  { planet: 'Moon',    years: 10, color: '#94A3B8' },
  { planet: 'Mars',    years: 7,  color: '#EF4444' },
  { planet: 'Rahu',    years: 18, color: '#06B6D4' },
  { planet: 'Jupiter', years: 16, color: '#EAB308' },
  { planet: 'Saturn',  years: 19, color: '#3B82F6' },
  { planet: 'Mercury', years: 17, color: '#22C55E' },
];

export const NAKSHATRA_DATA: NakshatraData[] = [
  { name:'Ashwini',          sanskrit:'अश्विनी',         startDeg:0,       endDeg:13.333,  padas:['Chu','Che','Cho','La'],  dashaLord:'Ketu',    dashaYears:7,  deity:'Ashwini Kumaras', symbol:'Horse head'   },
  { name:'Bharani',          sanskrit:'भरणी',            startDeg:13.333,  endDeg:26.667,  padas:['Lee','Lu','Le','Lo'],    dashaLord:'Venus',   dashaYears:20, deity:'Yama',            symbol:'Yoni'         },
  { name:'Krittika',         sanskrit:'कृतिका',          startDeg:26.667,  endDeg:40,      padas:['Aa','Ee','U','E'],       dashaLord:'Sun',     dashaYears:6,  deity:'Agni',            symbol:'Razor/Flame'  },
  { name:'Rohini',           sanskrit:'रोहिणी',          startDeg:40,      endDeg:53.333,  padas:['O','Va','Vi','Vu'],      dashaLord:'Moon',    dashaYears:10, deity:'Brahma',          symbol:'Chariot'      },
  { name:'Mrigashira',       sanskrit:'मृगशिरा',         startDeg:53.333,  endDeg:66.667,  padas:['Ve','Vo','Ka','Ki'],     dashaLord:'Mars',    dashaYears:7,  deity:'Chandra',         symbol:'Deer head'    },
  { name:'Ardra',            sanskrit:'आर्द्रा',         startDeg:66.667,  endDeg:80,      padas:['Ku','Gha','Na','Chha'],  dashaLord:'Rahu',    dashaYears:18, deity:'Rudra',           symbol:'Teardrop'     },
  { name:'Punarvasu',        sanskrit:'पुनर्वसु',        startDeg:80,      endDeg:93.333,  padas:['Ke','Ko','Ha','Hi'],     dashaLord:'Jupiter', dashaYears:16, deity:'Aditi',           symbol:'Bow & quiver' },
  { name:'Pushya',           sanskrit:'पुष्य',           startDeg:93.333,  endDeg:106.667, padas:['Hu','He','Ho','Da'],     dashaLord:'Saturn',  dashaYears:19, deity:'Brihaspati',      symbol:'Lotus/Circle' },
  { name:'Ashlesha',         sanskrit:'आश्लेषा',         startDeg:106.667, endDeg:120,     padas:['Di','Du','De','Do'],     dashaLord:'Mercury', dashaYears:17, deity:'Sarpa',           symbol:'Coiled snake' },
  { name:'Magha',            sanskrit:'मघा',             startDeg:120,     endDeg:133.333, padas:['Ma','Mi','Mu','Me'],     dashaLord:'Ketu',    dashaYears:7,  deity:'Pitrs',           symbol:'Throne'       },
  { name:'Poorva Phalguni',  sanskrit:'पूर्व फाल्गुनी', startDeg:133.333, endDeg:146.667, padas:['Mo','Ta','Ti','Tu'],     dashaLord:'Venus',   dashaYears:20, deity:'Bhaga',           symbol:'Hammock'      },
  { name:'Uttara Phalguni',  sanskrit:'उत्तरा फाल्गुनी',startDeg:146.667, endDeg:160,     padas:['Te','To','Pa','Pe'],     dashaLord:'Sun',     dashaYears:6,  deity:'Aryaman',         symbol:'Bed'          },
  { name:'Hasta',            sanskrit:'हस्त',            startDeg:160,     endDeg:173.333, padas:['Pu','Sha','Na','Tha'],   dashaLord:'Moon',    dashaYears:10, deity:'Savitar',         symbol:'Hand'         },
  { name:'Chitra',           sanskrit:'चित्रा',          startDeg:173.333, endDeg:186.667, padas:['Pe','Po','Ra','Re'],     dashaLord:'Mars',    dashaYears:7,  deity:'Tvashtar',        symbol:'Pearl/Gem'    },
  { name:'Swati',            sanskrit:'स्वाति',          startDeg:186.667, endDeg:200,     padas:['Ru','Re','Ro','Taa'],    dashaLord:'Rahu',    dashaYears:18, deity:'Vayu',            symbol:'Coral/Sword'  },
  { name:'Vishakha',         sanskrit:'विशाखा',          startDeg:200,     endDeg:213.333, padas:['Ti','Tu','Te','To'],     dashaLord:'Jupiter', dashaYears:16, deity:'Indra-Agni',      symbol:'Triumphal arch'},
  { name:'Anuradha',         sanskrit:'अनुराधा',         startDeg:213.333, endDeg:226.667, padas:['Na','Ni','Nu','Ne'],     dashaLord:'Saturn',  dashaYears:19, deity:'Mitra',           symbol:'Lotus'        },
  { name:'Jyeshtha',         sanskrit:'ज्येष्ठा',        startDeg:226.667, endDeg:240,     padas:['No','Ya','Yi','Yu'],     dashaLord:'Mercury', dashaYears:17, deity:'Indra',           symbol:'Earring'      },
  { name:'Moola',            sanskrit:'मूल',             startDeg:240,     endDeg:253.333, padas:['Ye','Yo','Ba','Bi'],     dashaLord:'Ketu',    dashaYears:7,  deity:'Nirriti',         symbol:'Bundle of roots'},
  { name:'Purvashada',       sanskrit:'पूर्वाषाढ़ा',     startDeg:253.333, endDeg:266.667, padas:['Bhu','Dha','Pha','Dha'], dashaLord:'Venus',   dashaYears:20, deity:'Apas',            symbol:'Elephant tusk'},
  { name:'Uttarashada',      sanskrit:'उत्तराषाढ़ा',     startDeg:266.667, endDeg:280,     padas:['Be','Bo','Ja','Ji'],     dashaLord:'Sun',     dashaYears:6,  deity:'Vishvedevas',     symbol:'Tusk/Bed'     },
  { name:'Shravana',         sanskrit:'श्रवण',           startDeg:280,     endDeg:293.333, padas:['Khi','Khu','Khe','Kho'], dashaLord:'Moon',    dashaYears:10, deity:'Vishnu',          symbol:'Ear/Trident'  },
  { name:'Dhanishtha',       sanskrit:'धनिष्ठा',         startDeg:293.333, endDeg:306.667, padas:['Ga','Gi','Gu','Ge'],     dashaLord:'Mars',    dashaYears:7,  deity:'Ashta Vasus',     symbol:'Drum/Flute'   },
  { name:'Shatabhisha',      sanskrit:'शतभिषा',          startDeg:306.667, endDeg:320,     padas:['Go','Sa','Si','Su'],     dashaLord:'Rahu',    dashaYears:18, deity:'Varuna',          symbol:'Empty circle' },
  { name:'Purva Bhadrapada', sanskrit:'पूर्व भाद्रपद',  startDeg:320,     endDeg:333.333, padas:['Se','So','Da','Di'],     dashaLord:'Jupiter', dashaYears:16, deity:'Aja Ekapad',      symbol:'Sword/Man'    },
  { name:'Uttara Bhadrapada',sanskrit:'उत्तर भाद्रपद',  startDeg:333.333, endDeg:346.667, padas:['Du','Tha','Jha','Tr'],   dashaLord:'Saturn',  dashaYears:19, deity:'Ahir Budhnya',    symbol:'Snake/Twin'   },
  { name:'Revati',           sanskrit:'रेवती',           startDeg:346.667, endDeg:360,     padas:['De','Do','Cha','Chi'],   dashaLord:'Mercury', dashaYears:17, deity:'Pushan',          symbol:'Fish/Drum'    },
];

export function computeDasha(nakshatra: NakshatraData, moonLongitude: number, birthYear: number): DashaPeriod[] {
  const lordName = nakshatra.dashaLord;
  const startIndex = DASHA_SEQUENCE.findIndex(d => d.planet === lordName);
  const nakshatraSpan = nakshatra.endDeg - nakshatra.startDeg;
  const posInNakshatra = moonLongitude - nakshatra.startDeg;
  const fractionElapsed = Math.min(1, Math.max(0, posInNakshatra / nakshatraSpan));
  const firstDashaBalance = DASHA_SEQUENCE[startIndex].years * (1 - fractionElapsed);

  const periods: DashaPeriod[] = [];
  let currentYear = birthYear;

  if (firstDashaBalance > 0.1) {
    const d = DASHA_SEQUENCE[startIndex];
    periods.push({ planet: d.planet, startYear: Math.round(currentYear), endYear: Math.round(currentYear + firstDashaBalance), color: d.color, years: Math.round(firstDashaBalance * 10) / 10 });
    currentYear += firstDashaBalance;
  }

  for (let i = 1; i <= 6; i++) {
    const idx = (startIndex + i) % 9;
    const d = DASHA_SEQUENCE[idx];
    periods.push({ planet: d.planet, startYear: Math.round(currentYear), endYear: Math.round(currentYear + d.years), color: d.color, years: d.years });
    currentYear += d.years;
  }

  return periods;
}

export function toJulianDay(year: number, month: number, day: number, hour = 12, min = 0): number {
  if (month <= 2) { year -= 1; month += 12; }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) +
    day + B - 1524.5 +
    (hour + min / 60) / 24;
}

export function calcMoonLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525;
  const L0 = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  const M_moon = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
  const M_sun = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T;
  const F = 93.2720950 + 483202.0175233 * T - 0.0036539 * T * T;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dL =
    6288774 * Math.sin(toRad(M_moon)) +
    1274027 * Math.sin(toRad(2 * L0 - M_moon)) +
    658314  * Math.sin(toRad(2 * L0)) +
    213618  * Math.sin(toRad(2 * M_moon)) -
    185116  * Math.sin(toRad(M_sun)) -
    114332  * Math.sin(toRad(2 * F)) +
    58793   * Math.sin(toRad(2 * L0 - 2 * M_moon)) +
    57066   * Math.sin(toRad(2 * L0 - M_sun - M_moon)) +
    53322   * Math.sin(toRad(2 * L0 + M_moon)) +
    45758   * Math.sin(toRad(2 * L0 - M_sun)) -
    40923   * Math.sin(toRad(M_moon - 2 * F)) -
    34720   * Math.sin(toRad(L0)) -
    30383   * Math.sin(toRad(M_sun + M_moon));
  const moonLong = ((L0 + dL / 1000000) % 360 + 360) % 360;
  const ayanamsaDeg = 23.85 + (T * 50.3) / 3600;
  return ((moonLong - ayanamsaDeg) % 360 + 360) % 360;
}

export function calcSunLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525;
  const L0 = 280.46646 + 36000.76983 * T;
  const M = 357.52911 + 35999.05029 * T;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const C = (1.914602 - 0.004817 * T) * Math.sin(toRad(M)) +
            0.019993 * Math.sin(toRad(2 * M)) +
            0.000289 * Math.sin(toRad(3 * M));
  const sunLong = L0 + C;
  const ayanamsaDeg = 23.85 + (T * 50.3) / 3600;
  return ((sunLong - ayanamsaDeg) % 360 + 360) % 360;
}

export function calcAscendant(jd: number, latDeg: number, lonDeg: number): number {
  const T = (jd - 2451545.0) / 36525;
  const GMST = 280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T;
  const LMST = ((GMST + lonDeg) % 360 + 360) % 360;
  const eps = 23.4393 - 0.013 * T;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const ascRad = Math.atan2(
    Math.cos(toRad(LMST)),
    -Math.sin(toRad(LMST)) * Math.cos(toRad(eps)) - Math.tan(toRad(latDeg)) * Math.sin(toRad(eps))
  );
  const asc = ((toDeg(ascRad) + 360) % 360);
  const ayanamsaDeg = 23.85 + (T * 50.3) / 3600;
  return ((asc - ayanamsaDeg) % 360 + 360) % 360;
}

export { CITY_COORDS };

export function getCityCoords(place: string): [number, number] {
  return getCityCoordinates(place);
}

export function getRashiFromDate(year: number, month: number, day: number, hour = 12, min = 0, place?: string): AstroResult {
  const jd = toJulianDay(year, month, day, hour, min);
  const moonLong = calcMoonLongitude(jd);
  const sunLong = calcSunLongitude(jd);

  const rashiIndex = Math.floor(moonLong / 30) % 12;
  const rashiKeys = Object.keys(RASHI_DATA) as RashiKey[];
  const rashiKey = rashiKeys[rashiIndex];
  const rashi = RASHI_DATA[rashiKey];

  const sunRashiIndex = Math.floor(sunLong / 30) % 12;
  const sunSign = RASHI_DATA[rashiKeys[sunRashiIndex]];

  const nakshatraIndex = Math.min(26, Math.floor(moonLong / (360 / 27)));
  const nakshatra = NAKSHATRA_DATA[nakshatraIndex];
  const padaSpan = 360 / 27 / 4;
  const posInNakshatra = moonLong - nakshatra.startDeg;
  const padaIndex = Math.min(3, Math.floor(posInNakshatra / padaSpan));
  const pada = (padaIndex + 1) as 1 | 2 | 3 | 4;
  const padaSyllable = nakshatra.padas[padaIndex];
  const dasha = computeDasha(nakshatra, moonLong, year);

  let ascendant: RashiData | undefined;
  let ascendantDegree: number | undefined;
  let housePositions: Record<number, RashiKey> | undefined;
  let manglikDosha: boolean | undefined;

  if (place !== undefined) {
    const [lat, lon] = getCityCoords(place);
    const ascDeg = calcAscendant(jd, lat, lon);
    const ascRashiIndex = Math.floor(ascDeg / 30) % 12;
    ascendant = RASHI_DATA[rashiKeys[ascRashiIndex]];
    ascendantDegree = ascDeg % 30;

    // Build house positions (whole-sign system)
    housePositions = {} as Record<number, RashiKey>;
    for (let h = 1; h <= 12; h++) {
      const hRashiIdx = (ascRashiIndex + h - 1) % 12;
      housePositions[h] = rashiKeys[hRashiIdx];
    }

    // Manglik Dosha: Mars in houses 1, 2, 4, 7, 8, or 12
    // Simplified: based on Moon+Sun position relative to Ascendant
    const marsManglikHouses = [1, 2, 4, 7, 8, 12];
    // Approximate Mars position: offset from sun by ~45 degrees (simplified)
    const marsApproxDeg = ((sunLong + 45) % 360 + 360) % 360;
    const marsRashiIdx = Math.floor(marsApproxDeg / 30) % 12;
    const marsHouse = ((marsRashiIdx - ascRashiIndex + 12) % 12) + 1;
    manglikDosha = marsManglikHouses.includes(marsHouse);
  }

  return {
    rashi,
    nakshatra,
    pada,
    padaSyllable,
    moonLongitude: moonLong,
    dasha,
    ascendant,
    ascendantDegree,
    sunSign,
    manglikDosha,
    housePositions,
  };
}

export function getRashiFromDOB(dob: string, timeStr?: string, place?: string): AstroResult {
  const [y, m, d] = dob.split('-').map(Number);
  let hour = 12, min = 0;
  if (timeStr) {
    const parts = timeStr.split(':');
    hour = parseInt(parts[0]) || 12;
    min = parseInt(parts[1]) || 0;
  }
  return getRashiFromDate(y, m, d, hour, min, place);
}

// ==========================================
// COMPATIBILITY ANALYSIS UTILITY
// ==========================================

export interface CompatibilityResult {
  score: number; // 0 to 100
  rating: 'Exceptional' | 'Excellent' | 'Good' | 'Fair' | 'Challenging';
  elementMatch: { element1: string; element2: string; compatible: boolean; description: string };
  lordMatch: { lord1: string; lord2: string; relationship: 'Friends' | 'Neutral' | 'Enemies'; description: string };
  gunaScore: number; // Estimated out of 36 points
  summary: string;
  recommendations: string[];
}

const PLANET_FRIENDSHIPS: Record<string, { friends: string[]; neutral: string[]; enemies: string[] }> = {
  'Sun': { friends: ['Moon', 'Mars', 'Jupiter'], neutral: ['Mercury'], enemies: ['Venus', 'Saturn'] },
  'Moon': { friends: ['Sun', 'Mercury'], neutral: ['Mars', 'Jupiter', 'Venus', 'Saturn'], enemies: [] },
  'Mars': { friends: ['Sun', 'Moon', 'Jupiter'], neutral: ['Venus', 'Saturn'], enemies: ['Mercury'] },
  'Mercury': { friends: ['Sun', 'Venus'], neutral: ['Mars', 'Jupiter', 'Saturn'], enemies: ['Moon'] },
  'Jupiter': { friends: ['Sun', 'Moon', 'Mars'], neutral: ['Saturn'], enemies: ['Mercury', 'Venus'] },
  'Venus': { friends: ['Mercury', 'Saturn'], neutral: ['Mars', 'Jupiter'], enemies: ['Sun', 'Moon'] },
  'Saturn': { friends: ['Mercury', 'Venus'], neutral: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'] },
};

export function calcCompatibility(
  rashi1Key: RashiKey,
  rashi2Key: RashiKey,
  _nakshatra1?: string,
  _nakshatra2?: string
): CompatibilityResult {
  const r1 = RASHI_DATA[rashi1Key];
  const r2 = RASHI_DATA[rashi2Key];

  if (!r1 || !r2) {
    throw new Error('Invalid Rashi keys provided for compatibility analysis');
  }

  // 1. Element Analysis
  const el1 = r1.element;
  const el2 = r2.element;
  let elementCompatible = false;
  let elementDesc = '';

  if (el1 === el2) {
    elementCompatible = true;
    elementDesc = `Both belong to the ${el1} element, sharing innate temperamental resonance and mutual intuitive understanding.`;
  } else if ((el1 === 'Fire' && el2 === 'Air') || (el1 === 'Air' && el2 === 'Fire')) {
    elementCompatible = true;
    elementDesc = 'Fire and Air create dynamic synergy; Air fuels Fire\'s inspiration, while Fire brings warmth to Air\'s intellect.';
  } else if ((el1 === 'Earth' && el2 === 'Water') || (el1 === 'Water' && el2 === 'Earth')) {
    elementCompatible = true;
    elementDesc = 'Earth and Water form a deeply nourishing bond; Water softens Earth, while Earth provides stability to Water.';
  } else {
    elementCompatible = false;
    elementDesc = `${el1} and ${el2} represent contrasting elemental energies, requiring conscious patience and mutual compromise.`;
  }

  // 2. Lord Friendship Analysis
  const lord1 = r1.lord;
  const lord2 = r2.lord;
  let lordRel: 'Friends' | 'Neutral' | 'Enemies' = 'Neutral';
  let lordDesc = '';

  if (lord1 === lord2) {
    lordRel = 'Friends';
    lordDesc = `Both Rashis are ruled by ${lord1}, establishing strong planetary harmony and shared values.`;
  } else {
    const p1Rules = PLANET_FRIENDSHIPS[lord1];
    if (p1Rules?.friends.includes(lord2)) {
      lordRel = 'Friends';
      lordDesc = `${lord1} and ${lord2} are natural astrological allies, promoting mutual respect and easy collaboration.`;
    } else if (p1Rules?.enemies.includes(lord2)) {
      lordRel = 'Enemies';
      lordDesc = `${lord1} and ${lord2} have conflicting planetary energies, calling for active communication.`;
    } else {
      lordRel = 'Neutral';
      lordDesc = `${lord1} and ${lord2} maintain a balanced, neutral relationship without inherent friction.`;
    }
  }

  // 3. Distance / Bhakoot Score (Rashi interval)
  const diff = Math.abs(r1.index - r2.index);
  const distance = Math.min(diff, 12 - diff);
  let baseScore = 65;

  if (distance === 0) baseScore += 25; // Same sign
  else if (distance === 4) baseScore += 20; // 5/9 Trine (Trikona - most auspicious)
  else if (distance === 2) baseScore += 15; // 3/11 Friendly
  else if (distance === 3) baseScore += 10; // 4/10 Kendra
  else if (distance === 5) baseScore -= 10; // 6/8 Shadashtak
  else if (distance === 1) baseScore -= 5;  // 2/12 Dwirdwadash

  if (elementCompatible) baseScore += 10;
  if (lordRel === 'Friends') baseScore += 10;
  if (lordRel === 'Enemies') baseScore -= 15;

  const score = Math.max(25, Math.min(98, baseScore));
  const gunaScore = Math.round((score / 100) * 36);

  let rating: 'Exceptional' | 'Excellent' | 'Good' | 'Fair' | 'Challenging' = 'Good';
  if (score >= 88) rating = 'Exceptional';
  else if (score >= 75) rating = 'Excellent';
  else if (score >= 60) rating = 'Good';
  else if (score >= 45) rating = 'Fair';
  else rating = 'Challenging';

  const recommendations = [
    `Honor ${r1.lord}'s and ${r2.lord}'s favorable days (${r1.luckyDay} & ${r2.luckyDay}) for auspicious beginnings.`,
    `Harmonize color energies using ${r1.luckyColor} and ${r2.luckyColor} palettes in shared environments.`,
    elementCompatible
      ? 'Leverage your natural elemental synergy to build shared creative and domestic goals.'
      : 'Practice mindful active listening to bridge elemental communication style differences.'
  ];

  return {
    score,
    rating,
    elementMatch: { element1: el1, element2: el2, compatible: elementCompatible, description: elementDesc },
    lordMatch: { lord1, lord2, relationship: lordRel, description: lordDesc },
    gunaScore,
    summary: `${r1.sanskrit} (${r1.western}) and ${r2.sanskrit} (${r2.western}) exhibit ${rating.toLowerCase()} compatibility (${score}/100, ~${gunaScore}/36 Gunas). ${elementDesc}`,
    recommendations,
  };
}

export function nakshatraToSlug(name: string): string {
  return name.toLowerCase().replace(/[\s_]+/g, '-');
}

export function slugToNakshatra(slug: string): NakshatraData | undefined {
  return NAKSHATRA_DATA.find((n) => nakshatraToSlug(n.name) === slug);
}

export const CHALDEAN_TABLE: Record<string, number> = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 8, G: 3, H: 5, I: 1, J: 1, K: 2, L: 3, M: 4,
  N: 5, O: 7, P: 8, Q: 1, R: 2, S: 3, T: 4, U: 6, V: 6, W: 6, X: 5, Y: 1, Z: 7,
};

export function computeChaldeanBreakdown(nameLatin: string): {
  pairs: { letter: string; value: number }[];
  total: number;
  root: number;
} {
  const letters = nameLatin.toUpperCase().replace(/[^A-Z]/g, '').split('');
  const pairs = letters
    .map((letter) => ({ letter, value: CHALDEAN_TABLE[letter] || 0 }))
    .filter((x) => x.value > 0);
  const total = pairs.reduce((acc, cur) => acc + cur.value, 0);
  let root = total;
  while (root > 9 && root !== 11 && root !== 22 && root !== 33) {
    root = String(root).split('').reduce((a, d) => a + Number(d), 0);
  }
  return { pairs, total, root };
}

/**
 * Builds the non-identifying `AstrologyContext` payload from a computed `AstroResult`.
 * Enforces `lagna = null` and `manglikStatus = null` whenever `birthTimeKnown` is false.
 */
export function buildAstrologyContextFromAstro(
  result: AstroResult,
  birthTimeKnown: boolean
): AstrologyContext {
  const normLong = normalizeLongitude(result.moonLongitude);
  const padas108 = NAKSHATRA_DATA.flatMap((n) => n.padas);
  const cusp = detectPadaCusp(normLong, padas108, CUSP_PROXIMITY_DEG);
  const firstDasha = result.dasha?.[0];

  return {
    moonLongitude: Math.round(normLong * 10000) / 10000,
    rashi: result.rashi.western,
    nakshatra: result.nakshatra.name,
    pada: result.pada,
    namaakshara: normalizeUniqueStrings([result.padaSyllable]),
    rashiFallbackLetters: normalizeUniqueStrings(result.rashi.syllables),
    lagna: birthTimeKnown && result.ascendant ? result.ascendant.western : null,
    activeDasha: firstDasha
      ? `${firstDasha.planet} (${firstDasha.startYear}–${firstDasha.endYear})`
      : null,
    manglikStatus:
      birthTimeKnown && typeof result.manglikDosha === 'boolean'
        ? result.manglikDosha
          ? 'Manglik indication (simplified Whole-Sign check)'
          : 'Non-Manglik (simplified Whole-Sign check)'
        : null,
    birthTimeKnown,
    isCuspBorderline: cusp.isCuspBorderline,
    adjacentPadaSyllables: cusp.adjacentPadaSyllables,
  };
}

/**
 * Computes Rashi/Nakshatra chart and non-identifying `AstrologyContext` strictly in-memory.
 * When `birthTimeKnown` is false, defaults to midday (12:00) Moon calculation and omits place/Lagna.
 */
export function getAstrologyContextFromDOB(
  dob: string,
  timeStr?: string,
  place?: string,
  birthTimeKnown: boolean = Boolean(timeStr && timeStr.trim())
): { result: AstroResult; context: AstrologyContext } {
  const effectiveTime = birthTimeKnown && timeStr ? timeStr : undefined;
  const effectivePlace = birthTimeKnown ? place : undefined;
  const result = getRashiFromDOB(dob, effectiveTime, effectivePlace);
  const num = calculateBirthNumerologyFromDob(dob);
  return {
    result,
    context: {
      ...buildAstrologyContextFromAstro(result, birthTimeKnown),
      numerology: num ? { moolank: num.moolank, bhagyank: num.bhagyank } : null,
    },
  };
}
