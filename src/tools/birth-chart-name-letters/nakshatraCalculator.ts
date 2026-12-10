/**
 * Janma Nakshatra, Pada & Namakshar Astrological Calculation Engine
 * 100% Client-Side Astronomical Math & 108 Vedic Namaakshara Syllable Matrix
 */

import { CURATED_BLENDER_NAMES, BlenderNameRecord } from '@/lib/name-blender-data';
import {
  AstrologyContext,
  CUSP_PROXIMITY_DEG,
  detectPadaCusp,
  normalizeLongitude,
  normalizeUniqueStrings,
} from '@/lib/astrology-context';

export type { AstrologyContext };

export interface PadaInfo {
  padaNumber: 1 | 2 | 3 | 4;
  syllableLatin: string;
  syllableDevanagari: string;
  syllableBengali?: string;
  syllableTamil?: string;
  syllableTelugu?: string;
  syllableGujarati?: string;
  phoneticVibration: string;
  startDeg: number;
  endDeg: number;
}

export interface DetailedNakshatra {
  id: string;
  number: number;
  name: string;
  sanskrit: string;
  startDeg: number;
  endDeg: number;
  lord: string;
  deity: string;
  symbol: string;
  element: string;
  gana: 'Deva (Divine)' | 'Manushya (Human)' | 'Rakshasa (Fierce)';
  yoni: string;
  nadi: 'Adi (Vata)' | 'Madhya (Pitta)' | 'Antya (Kapha)';
  luckyGemstone: string;
  padas: [PadaInfo, PadaInfo, PadaInfo, PadaInfo];
}

export interface DetailedRashi {
  key: string;
  index: number;
  sanskrit: string;
  name: string;
  western: string;
  emoji: string;
  lord: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  quality: 'Cardinal' | 'Fixed' | 'Mutable';
  luckyColor: string;
  luckyDay: string;
  luckyNumber: number;
  luckyGemstone: string;
  allSyllables: string[];
}

export interface BirthChartResult {
  dob: string;
  timeStr: string;
  isApproximateTime: boolean;
  placeName: string;
  latitude: number;
  longitude: number;
  timezoneOffset: number;
  julianDay: number;
  siderealMoonLong: number;
  nakshatra: DetailedNakshatra;
  currentPada: PadaInfo;
  padaIndex: 1 | 2 | 3 | 4;
  rashi: DetailedRashi;
  primarySyllableLatin: string;
  primarySyllableDevanagari: string;
  secondaryRashiSyllables: string[];
  sunRashi: DetailedRashi;
  sunLongitude: number;
  ascendantRashi?: DetailedRashi;
  ascendantDeg?: number;
  dashaPeriods: { planet: string; startYear: number; endYear: number; years: number; color: string }[];
  matchingNames: BlenderNameRecord[];
  astrologyContext: AstrologyContext;
}

// 12 Zodiac Signs (Rashis)
export const RASHIS_DETAIL: DetailedRashi[] = [
  { key: 'mesha',      index: 0,  sanskrit: 'मेष',      name: 'Mesha',      western: 'Aries',       emoji: '♈', lord: 'Mars (Mangal)',    element: 'Fire',  quality: 'Cardinal', luckyColor: 'Crimson Red & Coral', luckyDay: 'Tuesday',  luckyNumber: 9, luckyGemstone: 'Red Coral (Moonga)', allSyllables: ['A', 'L', 'E', 'I', 'Chu', 'Che', 'Cho', 'La', 'Li', 'Lu', 'Le', 'Lo'] },
  { key: 'vrishabha',  index: 1,  sanskrit: 'वृषभ',     name: 'Vrishabha',  western: 'Taurus',      emoji: '♉', lord: 'Venus (Shukra)',   element: 'Earth', quality: 'Fixed',    luckyColor: 'Pearl White & Cream', luckyDay: 'Friday',   luckyNumber: 6, luckyGemstone: 'Diamond (Heera) / White Opal', allSyllables: ['B', 'V', 'U', 'W', 'Ee', 'U', 'Ea', 'O', 'Va', 'Vi', 'Vu', 'Ve', 'Vo'] },
  { key: 'mithuna',    index: 2,  sanskrit: 'मिथुन',    name: 'Mithuna',    western: 'Gemini',      emoji: '♊', lord: 'Mercury (Budh)',   element: 'Air',   quality: 'Mutable',  luckyColor: 'Emerald Green',       luckyDay: 'Wednesday',luckyNumber: 5, luckyGemstone: 'Emerald (Panna)', allSyllables: ['K', 'Ch', 'Gh', 'Ka', 'Ki', 'Ku', 'Gha', 'Chha', 'Ke', 'Ko', 'Ha', 'Hi'] },
  { key: 'karka',      index: 3,  sanskrit: 'कर्क',     name: 'Karka',      western: 'Cancer',      emoji: '♋', lord: 'Moon (Chandra)',   element: 'Water', quality: 'Cardinal', luckyColor: 'Silver & Milky White', luckyDay: 'Monday',   luckyNumber: 2, luckyGemstone: 'Pearl (Moti) / Moonstone', allSyllables: ['D', 'H', 'Hi', 'Hu', 'He', 'Ho', 'Da', 'Dee', 'Doo', 'De', 'Do'] },
  { key: 'simha',      index: 4,  sanskrit: 'सिंह',     name: 'Simha',      western: 'Leo',         emoji: '♌', lord: 'Sun (Surya)',       element: 'Fire',  quality: 'Fixed',    luckyColor: 'Royal Gold & Orange', luckyDay: 'Sunday',   luckyNumber: 1, luckyGemstone: 'Ruby (Manikya)', allSyllables: ['M', 'T', 'Ma', 'Mee', 'Moo', 'Me', 'Mo', 'Ta', 'Tee', 'Too', 'Te'] },
  { key: 'kanya',      index: 5,  sanskrit: 'कन्या',    name: 'Kanya',      western: 'Virgo',       emoji: '♍', lord: 'Mercury (Budh)',   element: 'Earth', quality: 'Mutable',  luckyColor: 'Jade Green & Olive',  luckyDay: 'Wednesday',luckyNumber: 5, luckyGemstone: 'Emerald (Panna)', allSyllables: ['P', 'Th', 'To', 'Pa', 'Pee', 'Pu', 'Sha', 'Na', 'Tha', 'Pe', 'Po'] },
  { key: 'tula',       index: 6,  sanskrit: 'तुला',     name: 'Tula',       western: 'Libra',       emoji: '♎', lord: 'Venus (Shukra)',   element: 'Air',   quality: 'Cardinal', luckyColor: 'Pastel Blue & Rose',  luckyDay: 'Friday',   luckyNumber: 6, luckyGemstone: 'Diamond / Blue Sapphire', allSyllables: ['R', 'T', 'Ra', 'Ree', 'Ru', 'Re', 'Ro', 'Taa', 'Ti', 'Tu', 'Te'] },
  { key: 'vrishchika', index: 7,  sanskrit: 'वृश्चिक',  name: 'Vrishchika', western: 'Scorpio',     emoji: '♏', lord: 'Mars (Mangal)',    element: 'Water', quality: 'Fixed',    luckyColor: 'Deep Maroon & Rust',  luckyDay: 'Tuesday',  luckyNumber: 9, luckyGemstone: 'Red Coral (Moonga)', allSyllables: ['N', 'Y', 'To', 'Na', 'Nee', 'Noo', 'Ne', 'No', 'Ya', 'Yee', 'Yoo'] },
  { key: 'dhanu',      index: 8,  sanskrit: 'धनु',      name: 'Dhanu',      western: 'Sagittarius', emoji: '♐', lord: 'Jupiter (Brihaspati)',element: 'Fire',quality: 'Mutable',  luckyColor: 'Bright Yellow & Gold',luckyDay: 'Thursday', luckyNumber: 3, luckyGemstone: 'Yellow Sapphire (Pukhraj)', allSyllables: ['Bh', 'Dh', 'Ph', 'Ye', 'Yo', 'Bha', 'Bhee', 'Bhoo', 'Dha', 'Pha', 'Dhaa', 'Bhe'] },
  { key: 'makara',     index: 9,  sanskrit: 'मकर',      name: 'Makara',     western: 'Capricorn',  emoji: '♑', lord: 'Saturn (Shani)',   element: 'Earth', quality: 'Cardinal', luckyColor: 'Midnight Blue & Black',luckyDay: 'Saturday', luckyNumber: 8, luckyGemstone: 'Blue Sapphire (Neelam)', allSyllables: ['Kh', 'J', 'Bho', 'Ja', 'Jee', 'Khee', 'Khoo', 'Khe', 'Kho', 'Ga', 'Gee'] },
  { key: 'kumbha',     index: 10, sanskrit: 'कुंभ',     name: 'Kumbha',     western: 'Aquarius',   emoji: '♒', lord: 'Saturn (Shani)',   element: 'Air',   quality: 'Fixed',    luckyColor: 'Electric Blue & Violet',luckyDay: 'Saturday',luckyNumber: 8, luckyGemstone: 'Blue Sapphire (Neelam)', allSyllables: ['G', 'S', 'Sh', 'Goo', 'Ge', 'Go', 'Sa', 'See', 'Soo', 'Se', 'So', 'Daa'] },
  { key: 'meena',      index: 11, sanskrit: 'मीन',      name: 'Meena',      western: 'Pisces',     emoji: '♓', lord: 'Jupiter (Brihaspati)',element: 'Water',quality: 'Mutable',  luckyColor: 'Golden Yellow & Seafoam',luckyDay: 'Thursday',luckyNumber: 3, luckyGemstone: 'Yellow Sapphire (Pukhraj)', allSyllables: ['D', 'Ch', 'Z', 'Th', 'Dee', 'Doo', 'Tha', 'Jha', 'Jna', 'De', 'Do', 'Chaa', 'Chee'] }
];

// Full 27 Nakshatras with complete 108 Padas and syllables
export const NAKSHATRAS_DETAIL: DetailedNakshatra[] = [
  {
    id: 'ashwini', number: 1, name: 'Ashwini', sanskrit: 'अश्विनी', startDeg: 0, endDeg: 13.333333,
    lord: 'Ketu', deity: 'Ashwini Kumaras (Divine Healers)', symbol: 'Horse\'s Head', element: 'Earth',
    gana: 'Deva (Divine)', yoni: 'Horse (Ashwa)', nadi: 'Adi (Vata)', luckyGemstone: 'Cat\'s Eye (Lehsunia)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Chu', syllableDevanagari: 'चु', syllableBengali: 'চু', syllableTamil: 'சு', syllableTelugu: 'చు', syllableGujarati: 'ચુ', phoneticVibration: 'Clear awakening tone', startDeg: 0, endDeg: 3.333333 },
      { padaNumber: 2, syllableLatin: 'Che', syllableDevanagari: 'चे', syllableBengali: 'চে', syllableTamil: 'சே', syllableTelugu: 'చే', syllableGujarati: 'ચે', phoneticVibration: 'Illuminating spark', startDeg: 3.333333, endDeg: 6.666667 },
      { padaNumber: 3, syllableLatin: 'Cho', syllableDevanagari: 'चो', syllableBengali: 'চো', syllableTamil: 'சோ', syllableTelugu: 'చో', syllableGujarati: 'ચો', phoneticVibration: 'Resolute momentum', startDeg: 6.666667, endDeg: 10 },
      { padaNumber: 4, syllableLatin: 'La', syllableDevanagari: 'ला', syllableBengali: 'লা', syllableTamil: 'லா', syllableTelugu: 'లా', syllableGujarati: 'લા', phoneticVibration: 'Harmonious grace', startDeg: 10, endDeg: 13.333333 }
    ]
  },
  {
    id: 'bharani', number: 2, name: 'Bharani', sanskrit: 'भरणी', startDeg: 13.333333, endDeg: 26.666667,
    lord: 'Venus', deity: 'Yama (God of Dharma & Justice)', symbol: 'Yoni (Vessel of Life)', element: 'Earth',
    gana: 'Manushya (Human)', yoni: 'Elephant (Gaja)', nadi: 'Madhya (Pitta)', luckyGemstone: 'Diamond (Heera)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Lee', syllableDevanagari: 'ली', syllableBengali: 'লী', syllableTamil: 'லீ', syllableTelugu: 'లీ', syllableGujarati: 'લી', phoneticVibration: 'Playful vital force', startDeg: 13.333333, endDeg: 16.666667 },
      { padaNumber: 2, syllableLatin: 'Lu', syllableDevanagari: 'लू', syllableBengali: 'লূ', syllableTamil: 'லூ', syllableTelugu: 'లూ', syllableGujarati: 'લૂ', phoneticVibration: 'Nurturing warmth', startDeg: 16.666667, endDeg: 20 },
      { padaNumber: 3, syllableLatin: 'Le', syllableDevanagari: 'ले', syllableBengali: 'লে', syllableTamil: 'லே', syllableTelugu: 'లే', syllableGujarati: 'લે', phoneticVibration: 'Magnetic presence', startDeg: 20, endDeg: 23.333333 },
      { padaNumber: 4, syllableLatin: 'Lo', syllableDevanagari: 'लो', syllableBengali: 'লো', syllableTamil: 'லோ', syllableTelugu: 'లో', syllableGujarati: 'લો', phoneticVibration: 'Vibrant radiance', startDeg: 23.333333, endDeg: 26.666667 }
    ]
  },
  {
    id: 'krittika', number: 3, name: 'Krittika', sanskrit: 'कृतिका', startDeg: 26.666667, endDeg: 40,
    lord: 'Sun', deity: 'Agni (Sacred Fire)', symbol: 'Flame / Razor', element: 'Fire',
    gana: 'Rakshasa (Fierce)', yoni: 'Sheep (Mesha)', nadi: 'Antya (Kapha)', luckyGemstone: 'Ruby (Manikya)',
    padas: [
      { padaNumber: 1, syllableLatin: 'A', syllableDevanagari: 'अ', syllableBengali: 'অ', syllableTamil: 'அ', syllableTelugu: 'అ', syllableGujarati: 'અ', phoneticVibration: 'Primordial cosmic origin', startDeg: 26.666667, endDeg: 30 },
      { padaNumber: 2, syllableLatin: 'Ee', syllableDevanagari: 'ई', syllableBengali: 'ঈ', syllableTamil: 'ஈ', syllableTelugu: 'ఈ', syllableGujarati: 'ઈ', phoneticVibration: 'Piercing insight', startDeg: 30, endDeg: 33.333333 },
      { padaNumber: 3, syllableLatin: 'U', syllableDevanagari: 'उ', syllableBengali: 'উ', syllableTamil: 'உ', syllableTelugu: 'ఉ', syllableGujarati: 'ઉ', phoneticVibration: 'Elevated aspiration', startDeg: 33.333333, endDeg: 36.666667 },
      { padaNumber: 4, syllableLatin: 'Ea', syllableDevanagari: 'ए', syllableBengali: 'এ', syllableTamil: 'ஏ', syllableTelugu: 'ఏ', syllableGujarati: 'એ', phoneticVibration: 'Refining brilliance', startDeg: 36.666667, endDeg: 40 }
    ]
  },
  {
    id: 'rohini', number: 4, name: 'Rohini', sanskrit: 'रोहिणी', startDeg: 40, endDeg: 53.333333,
    lord: 'Moon', deity: 'Brahma (The Creator)', symbol: 'Chariot / Temple', element: 'Earth',
    gana: 'Manushya (Human)', yoni: 'Serpent (Sarpa)', nadi: 'Antya (Kapha)', luckyGemstone: 'Pearl (Moti)',
    padas: [
      { padaNumber: 1, syllableLatin: 'O', syllableDevanagari: 'ओ', syllableBengali: 'ও', syllableTamil: 'ஓ', syllableTelugu: 'ఓ', syllableGujarati: 'ઓ', phoneticVibration: 'Resonant fullness', startDeg: 40, endDeg: 43.333333 },
      { padaNumber: 2, syllableLatin: 'Va', syllableDevanagari: 'वा', syllableBengali: 'বা', syllableTamil: 'வா', syllableTelugu: 'వా', syllableGujarati: 'વા', phoneticVibration: 'Flourishing beauty', startDeg: 43.333333, endDeg: 46.666667 },
      { padaNumber: 3, syllableLatin: 'Vi', syllableDevanagari: 'वी', syllableBengali: 'বী', syllableTamil: 'வீ', syllableTelugu: 'వీ', syllableGujarati: 'વી', phoneticVibration: 'Courageous wisdom', startDeg: 46.666667, endDeg: 50 },
      { padaNumber: 4, syllableLatin: 'Vu', syllableDevanagari: 'वू', syllableBengali: 'বূ', syllableTamil: 'வூ', syllableTelugu: 'వూ', syllableGujarati: 'વૂ', phoneticVibration: 'Abundant joy', startDeg: 50, endDeg: 53.333333 }
    ]
  },
  {
    id: 'mrigashira', number: 5, name: 'Mrigashira', sanskrit: 'मृगशिरा', startDeg: 53.333333, endDeg: 66.666667,
    lord: 'Mars', deity: 'Chandra (Soma / Nectar of Immortality)', symbol: 'Deer\'s Head', element: 'Earth',
    gana: 'Deva (Divine)', yoni: 'Serpent (Sarpa)', nadi: 'Madhya (Pitta)', luckyGemstone: 'Red Coral (Moonga)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Ve', syllableDevanagari: 'वे', syllableBengali: 'বে', syllableTamil: 'வே', syllableTelugu: 'వే', syllableGujarati: 'વે', phoneticVibration: 'Gentle searching intellect', startDeg: 53.333333, endDeg: 56.666667 },
      { padaNumber: 2, syllableLatin: 'Vo', syllableDevanagari: 'वो', syllableBengali: 'বো', syllableTamil: 'வோ', syllableTelugu: 'వో', syllableGujarati: 'વો', phoneticVibration: 'Expressive charm', startDeg: 56.666667, endDeg: 60 },
      { padaNumber: 3, syllableLatin: 'Ka', syllableDevanagari: 'का', syllableBengali: 'কা', syllableTamil: 'கா', syllableTelugu: 'కా', syllableGujarati: 'કા', phoneticVibration: 'Creative manifestation', startDeg: 60, endDeg: 63.333333 },
      { padaNumber: 4, syllableLatin: 'Ki', syllableDevanagari: 'की', syllableBengali: 'কী', syllableTamil: 'கீ', syllableTelugu: 'కీ', syllableGujarati: 'કી', phoneticVibration: 'Fame and glory', startDeg: 63.333333, endDeg: 66.666667 }
    ]
  },
  {
    id: 'ardra', number: 6, name: 'Ardra', sanskrit: 'आर्द्रा', startDeg: 66.666667, endDeg: 80,
    lord: 'Rahu', deity: 'Rudra (Storm & Transformation)', symbol: 'Teardrop / Diamond', element: 'Water',
    gana: 'Manushya (Human)', yoni: 'Dog (Shwan)', nadi: 'Adi (Vata)', luckyGemstone: 'Hessonite (Gomed)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Ku', syllableDevanagari: 'कु', syllableBengali: 'কু', syllableTamil: 'கு', syllableTelugu: 'కు', syllableGujarati: 'કુ', phoneticVibration: 'Deep transformative fire', startDeg: 66.666667, endDeg: 70 },
      { padaNumber: 2, syllableLatin: 'Gha', syllableDevanagari: 'घ', syllableBengali: 'ঘ', syllableTamil: 'க', syllableTelugu: 'ఘ', syllableGujarati: 'ઘ', phoneticVibration: 'Powerful resounding strength', startDeg: 70, endDeg: 73.333333 },
      { padaNumber: 3, syllableLatin: 'Ng', syllableDevanagari: 'ङ', syllableBengali: 'ঙ', syllableTamil: 'ங', syllableTelugu: 'ఙ', syllableGujarati: 'ઙ', phoneticVibration: 'Subtle mystical resonance', startDeg: 73.333333, endDeg: 76.666667 },
      { padaNumber: 4, syllableLatin: 'Chha', syllableDevanagari: 'छ', syllableBengali: 'ছ', syllableTamil: 'ச', syllableTelugu: 'ఛ', syllableGujarati: 'છ', phoneticVibration: 'Protective shield', startDeg: 76.666667, endDeg: 80 }
    ]
  },
  {
    id: 'punarvasu', number: 7, name: 'Punarvasu', sanskrit: 'पुनर्वसु', startDeg: 80, endDeg: 93.333333,
    lord: 'Jupiter', deity: 'Aditi (Mother of All Gods)', symbol: 'Bow & Quiver', element: 'Water',
    gana: 'Deva (Divine)', yoni: 'Cat (Marjara)', nadi: 'Adi (Vata)', luckyGemstone: 'Yellow Sapphire (Pukhraj)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Ke', syllableDevanagari: 'के', syllableBengali: 'কে', syllableTamil: 'கே', syllableTelugu: 'కే', syllableGujarati: 'કે', phoneticVibration: 'Returning light of goodness', startDeg: 80, endDeg: 83.333333 },
      { padaNumber: 2, syllableLatin: 'Ko', syllableDevanagari: 'को', syllableBengali: 'কো', syllableTamil: 'கோ', syllableTelugu: 'కో', syllableGujarati: 'કો', phoneticVibration: 'Benevolent hospitality', startDeg: 83.333333, endDeg: 86.666667 },
      { padaNumber: 3, syllableLatin: 'Ha', syllableDevanagari: 'हा', syllableBengali: 'হা', syllableTamil: 'ஹா', syllableTelugu: 'హా', syllableGujarati: 'હા', phoneticVibration: 'Joyful laughter and life', startDeg: 86.666667, endDeg: 90 },
      { padaNumber: 4, syllableLatin: 'Hi', syllableDevanagari: 'ही', syllableBengali: 'হী', syllableTamil: 'ஹீ', syllableTelugu: 'హీ', syllableGujarati: 'હી', phoneticVibration: 'Auspicious prosperity', startDeg: 90, endDeg: 93.333333 }
    ]
  },
  {
    id: 'pushya', number: 8, name: 'Pushya', sanskrit: 'पुष्य', startDeg: 93.333333, endDeg: 106.666667,
    lord: 'Saturn', deity: 'Brihaspati (Guru of the Devas)', symbol: 'Lotus / Cow\'s Udder / Wheel', element: 'Water',
    gana: 'Deva (Divine)', yoni: 'Sheep (Mesha)', nadi: 'Madhya (Pitta)', luckyGemstone: 'Blue Sapphire (Neelam)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Hu', syllableDevanagari: 'हु', syllableBengali: 'হু', syllableTamil: 'ஹு', syllableTelugu: 'హు', syllableGujarati: 'હુ', phoneticVibration: 'Sacred oblation and pure offering', startDeg: 93.333333, endDeg: 96.666667 },
      { padaNumber: 2, syllableLatin: 'He', syllableDevanagari: 'हे', syllableBengali: 'হে', syllableTamil: 'ஹே', syllableTelugu: 'హే', syllableGujarati: 'હે', phoneticVibration: 'Guiding wisdom and light', startDeg: 96.666667, endDeg: 100 },
      { padaNumber: 3, syllableLatin: 'Ho', syllableDevanagari: 'हो', syllableBengali: 'হো', syllableTamil: 'ஹோ', syllableTelugu: 'హో', syllableGujarati: 'હો', phoneticVibration: 'Universal nourishment', startDeg: 100, endDeg: 103.333333 },
      { padaNumber: 4, syllableLatin: 'Da', syllableDevanagari: 'डा', syllableBengali: 'ডা', syllableTamil: 'ட', syllableTelugu: 'డ', syllableGujarati: 'ડા', phoneticVibration: 'Spiritual steadfastness', startDeg: 103.333333, endDeg: 106.666667 }
    ]
  },
  {
    id: 'ashlesha', number: 9, name: 'Ashlesha', sanskrit: 'आश्लेषा', startDeg: 106.666667, endDeg: 120,
    lord: 'Mercury', deity: 'Nagas / Sarpas (Serpent Kings)', symbol: 'Coiled Snake', element: 'Water',
    gana: 'Rakshasa (Fierce)', yoni: 'Cat (Marjara)', nadi: 'Antya (Kapha)', luckyGemstone: 'Emerald (Panna)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Dee', syllableDevanagari: 'डी', syllableBengali: 'ডী', syllableTamil: 'டீ', syllableTelugu: 'డీ', syllableGujarati: 'ડી', phoneticVibration: 'Deep intuitive embrace', startDeg: 106.666667, endDeg: 110 },
      { padaNumber: 2, syllableLatin: 'Doo', syllableDevanagari: 'डू', syllableBengali: 'ডূ', syllableTamil: 'டூ', syllableTelugu: 'డూ', syllableGujarati: 'ડૂ', phoneticVibration: 'Mystical wisdom depth', startDeg: 110, endDeg: 113.333333 },
      { padaNumber: 3, syllableLatin: 'De', syllableDevanagari: 'डे', syllableBengali: 'ডে', syllableTamil: 'டே', syllableTelugu: 'డే', syllableGujarati: 'ડે', phoneticVibration: 'Hypnotic strategic charm', startDeg: 113.333333, endDeg: 116.666667 },
      { padaNumber: 4, syllableLatin: 'Do', syllableDevanagari: 'डो', syllableBengali: 'ডো', syllableTamil: 'டோ', syllableTelugu: 'డో', syllableGujarati: 'ડો', phoneticVibration: 'Kundalini awakening', startDeg: 116.666667, endDeg: 120 }
    ]
  },
  {
    id: 'magha', number: 10, name: 'Magha', sanskrit: 'मघा', startDeg: 120, endDeg: 133.333333,
    lord: 'Ketu', deity: 'Pitrs (Ancestral Guardians)', symbol: 'Royal Throne Room / Palanquin', element: 'Water',
    gana: 'Rakshasa (Fierce)', yoni: 'Rat (Mooshika)', nadi: 'Antya (Kapha)', luckyGemstone: 'Cat\'s Eye (Lehsunia)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Ma', syllableDevanagari: 'मा', syllableBengali: 'মা', syllableTamil: 'மா', syllableTelugu: 'మా', syllableGujarati: 'મા', phoneticVibration: 'Royal lineage and maternal majesty', startDeg: 120, endDeg: 123.333333 },
      { padaNumber: 2, syllableLatin: 'Mee', syllableDevanagari: 'मी', syllableBengali: 'মী', syllableTamil: 'மீ', syllableTelugu: 'మీ', syllableGujarati: 'મી', phoneticVibration: 'Graceful authority', startDeg: 123.333333, endDeg: 126.666667 },
      { padaNumber: 3, syllableLatin: 'Moo', syllableDevanagari: 'मू', syllableBengali: 'মূ', syllableTamil: 'மூ', syllableTelugu: 'మూ', syllableGujarati: 'મૂ', phoneticVibration: 'Rooted legacy of honor', startDeg: 126.666667, endDeg: 130 },
      { padaNumber: 4, syllableLatin: 'Me', syllableDevanagari: 'मे', syllableBengali: 'মে', syllableTamil: 'மே', syllableTelugu: 'మే', syllableGujarati: 'મે', phoneticVibration: 'Generous leadership', startDeg: 130, endDeg: 133.333333 }
    ]
  },
  {
    id: 'poorva-phalguni', number: 11, name: 'Poorva Phalguni', sanskrit: 'पूर्व फाल्गुनी', startDeg: 133.333333, endDeg: 146.666667,
    lord: 'Venus', deity: 'Bhaga (God of Fortune & Prosperity)', symbol: 'Front Legs of Bed / Hammock', element: 'Fire',
    gana: 'Manushya (Human)', yoni: 'Rat (Mooshika)', nadi: 'Madhya (Pitta)', luckyGemstone: 'Diamond (Heera)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Mo', syllableDevanagari: 'मो', syllableBengali: 'মো', syllableTamil: 'மோ', syllableTelugu: 'మో', syllableGujarati: 'મો', phoneticVibration: 'Charming prosperity and joy', startDeg: 133.333333, endDeg: 136.666667 },
      { padaNumber: 2, syllableLatin: 'Ta', syllableDevanagari: 'टा', syllableBengali: 'টা', syllableTamil: 'டா', syllableTelugu: 'టా', syllableGujarati: 'ટા', phoneticVibration: 'Creative artistic expression', startDeg: 136.666667, endDeg: 140 },
      { padaNumber: 3, syllableLatin: 'Tee', syllableDevanagari: 'टी', syllableBengali: 'টী', syllableTamil: 'டீ', syllableTelugu: 'టీ', syllableGujarati: 'ટી', phoneticVibration: 'Sweet festive celebration', startDeg: 140, endDeg: 143.333333 },
      { padaNumber: 4, syllableLatin: 'Too', syllableDevanagari: 'टू', syllableBengali: 'টূ', syllableTamil: 'டூ', syllableTelugu: 'టూ', syllableGujarati: 'ટૂ', phoneticVibration: 'Harmonious relationship bond', startDeg: 143.333333, endDeg: 146.666667 }
    ]
  },
  {
    id: 'uttara-phalguni', number: 12, name: 'Uttara Phalguni', sanskrit: 'उत्तरा फाल्गुनी', startDeg: 146.666667, endDeg: 160,
    lord: 'Sun', deity: 'Aryaman (God of Friendship & Noble Vows)', symbol: 'Back Legs of Bed', element: 'Fire',
    gana: 'Manushya (Human)', yoni: 'Cow (Gau)', nadi: 'Adi (Vata)', luckyGemstone: 'Ruby (Manikya)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Te', syllableDevanagari: 'टे', syllableBengali: 'টে', syllableTamil: 'டே', syllableTelugu: 'టే', syllableGujarati: 'ટે', phoneticVibration: 'Noble dedication and honor', startDeg: 146.666667, endDeg: 150 },
      { padaNumber: 2, syllableLatin: 'To', syllableDevanagari: 'टो', syllableBengali: 'টো', syllableTamil: 'டோ', syllableTelugu: 'టో', syllableGujarati: 'ટો', phoneticVibration: 'Steadfast loyal companionship', startDeg: 150, endDeg: 153.333333 },
      { padaNumber: 3, syllableLatin: 'Pa', syllableDevanagari: 'पा', syllableBengali: 'পা', syllableTamil: 'பா', syllableTelugu: 'పా', syllableGujarati: 'પા', phoneticVibration: 'Paternal protection', startDeg: 153.333333, endDeg: 156.666667 },
      { padaNumber: 4, syllableLatin: 'Pee', syllableDevanagari: 'पी', syllableBengali: 'পী', syllableTamil: 'பீ', syllableTelugu: 'పీ', syllableGujarati: 'પી', phoneticVibration: 'Radiant generosity', startDeg: 156.666667, endDeg: 160 }
    ]
  },
  {
    id: 'hasta', number: 13, name: 'Hasta', sanskrit: 'हस्त', startDeg: 160, endDeg: 173.333333,
    lord: 'Moon', deity: 'Savitar (The Golden Sun / Life-Giver)', symbol: 'Open Hand of Blessing', element: 'Fire',
    gana: 'Deva (Divine)', yoni: 'Buffalo (Mahisha)', nadi: 'Adi (Vata)', luckyGemstone: 'Pearl (Moti)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Pu', syllableDevanagari: 'पू', syllableBengali: 'পূ', syllableTamil: 'பூ', syllableTelugu: 'పూ', syllableGujarati: 'પૂ', phoneticVibration: 'Purifying craftsmanship and craft', startDeg: 160, endDeg: 163.333333 },
      { padaNumber: 2, syllableLatin: 'Sha', syllableDevanagari: 'ष', syllableBengali: 'ষ', syllableTamil: 'ஷ', syllableTelugu: 'ష', syllableGujarati: 'ષ', phoneticVibration: 'Sacred precision', startDeg: 163.333333, endDeg: 166.666667 },
      { padaNumber: 3, syllableLatin: 'Na', syllableDevanagari: 'ण', syllableBengali: 'ণ', syllableTamil: 'ண', syllableTelugu: 'ణ', syllableGujarati: 'ણ', phoneticVibration: 'Healing touch of compassion', startDeg: 166.666667, endDeg: 170 },
      { padaNumber: 4, syllableLatin: 'Tha', syllableDevanagari: 'ठ', syllableBengali: 'ঠ', syllableTamil: 'ட', syllableTelugu: 'ఠ', syllableGujarati: 'ઠ', phoneticVibration: 'Steady skill and mastery', startDeg: 170, endDeg: 173.333333 }
    ]
  },
  {
    id: 'chitra', number: 14, name: 'Chitra', sanskrit: 'चित्रा', startDeg: 173.333333, endDeg: 186.666667,
    lord: 'Mars', deity: 'Tvashtar / Vishwakarma (Divine Architect)', symbol: 'Brilliant Pearl / Shining Jewel', element: 'Fire',
    gana: 'Rakshasa (Fierce)', yoni: 'Tiger (Vyaghra)', nadi: 'Madhya (Pitta)', luckyGemstone: 'Red Coral (Moonga)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Pe', syllableDevanagari: 'पे', syllableBengali: 'পে', syllableTamil: 'பே', syllableTelugu: 'పే', syllableGujarati: 'પે', phoneticVibration: 'Artistic architectural vision', startDeg: 173.333333, endDeg: 176.666667 },
      { padaNumber: 2, syllableLatin: 'Po', syllableDevanagari: 'पो', syllableBengali: 'পো', syllableTamil: 'போ', syllableTelugu: 'పో', syllableGujarati: 'પો', phoneticVibration: 'Polished gem beauty', startDeg: 176.666667, endDeg: 180 },
      { padaNumber: 3, syllableLatin: 'Ra', syllableDevanagari: 'रा', syllableBengali: 'রা', syllableTamil: 'ரா', syllableTelugu: 'రా', syllableGujarati: 'રા', phoneticVibration: 'Royal splendor and dazzle', startDeg: 180, endDeg: 183.333333 },
      { padaNumber: 4, syllableLatin: 'Ree', syllableDevanagari: 'री', syllableBengali: 'রী', syllableTamil: 'ரீ', syllableTelugu: 'రీ', syllableGujarati: 'રી', phoneticVibration: 'Inventive brilliance', startDeg: 183.333333, endDeg: 186.666667 }
    ]
  },
  {
    id: 'swati', number: 15, name: 'Swati', sanskrit: 'स्वाति', startDeg: 186.666667, endDeg: 200,
    lord: 'Rahu', deity: 'Vayu (Lord of Wind & Breath / Prana)', symbol: 'Young Shoot Bending in Wind / Coral / Sword', element: 'Fire',
    gana: 'Deva (Divine)', yoni: 'Buffalo (Mahisha)', nadi: 'Antya (Kapha)', luckyGemstone: 'Hessonite (Gomed)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Ru', syllableDevanagari: 'रू', syllableBengali: 'রূ', syllableTamil: 'ரூ', syllableTelugu: 'రూ', syllableGujarati: 'રૂ', phoneticVibration: 'Free-spirited independence', startDeg: 186.666667, endDeg: 190 },
      { padaNumber: 2, syllableLatin: 'Re', syllableDevanagari: 'रे', syllableBengali: 'রে', syllableTamil: 'ரே', syllableTelugu: 'రే', syllableGujarati: 'રે', phoneticVibration: 'Adaptive balance and diplomacy', startDeg: 190, endDeg: 193.333333 },
      { padaNumber: 3, syllableLatin: 'Ro', syllableDevanagari: 'रो', syllableBengali: 'রো', syllableTamil: 'ரோ', syllableTelugu: 'రో', syllableGujarati: 'રો', phoneticVibration: 'Radiant growth and expansion', startDeg: 193.333333, endDeg: 196.666667 },
      { padaNumber: 4, syllableLatin: 'Taa', syllableDevanagari: 'ता', syllableBengali: 'তা', syllableTamil: 'தா', syllableTelugu: 'తా', syllableGujarati: 'તા', phoneticVibration: 'Compassionate harmony', startDeg: 196.666667, endDeg: 200 }
    ]
  },
  {
    id: 'vishakha', number: 16, name: 'Vishakha', sanskrit: 'विशाखा', startDeg: 200, endDeg: 213.333333,
    lord: 'Jupiter', deity: 'Indra & Agni (The Dual Power of Triumph)', symbol: 'Triumphal Arch / Potter\'s Wheel', element: 'Fire',
    gana: 'Rakshasa (Fierce)', yoni: 'Tiger (Vyaghra)', nadi: 'Antya (Kapha)', luckyGemstone: 'Yellow Sapphire (Pukhraj)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Ti', syllableDevanagari: 'ती', syllableBengali: 'তী', syllableTamil: 'தீ', syllableTelugu: 'తీ', syllableGujarati: 'તી', phoneticVibration: 'Unstoppable goal orientation', startDeg: 200, endDeg: 203.333333 },
      { padaNumber: 2, syllableLatin: 'Tu', syllableDevanagari: 'तू', syllableBengali: 'তূ', syllableTamil: 'தூ', syllableTelugu: 'తూ', syllableGujarati: 'તૂ', phoneticVibration: 'Triumphant zeal', startDeg: 203.333333, endDeg: 206.666667 },
      { padaNumber: 3, syllableLatin: 'Te', syllableDevanagari: 'ते', syllableBengali: 'তে', syllableTamil: 'தே', syllableTelugu: 'తే', syllableGujarati: 'તે', phoneticVibration: 'Radiant determination', startDeg: 206.666667, endDeg: 210 },
      { padaNumber: 4, syllableLatin: 'To', syllableDevanagari: 'तो', syllableBengali: 'তো', syllableTamil: 'தோ', syllableTelugu: 'తో', syllableGujarati: 'તો', phoneticVibration: 'Victorious celebration', startDeg: 210, endDeg: 213.333333 }
    ]
  },
  {
    id: 'anuradha', number: 17, name: 'Anuradha', sanskrit: 'अनुराधा', startDeg: 213.333333, endDeg: 226.666667,
    lord: 'Saturn', deity: 'Mitra (God of Friendship & Universal Fellowship)', symbol: 'Lotus Flower / Staff', element: 'Fire',
    gana: 'Deva (Divine)', yoni: 'Deer (Mriga)', nadi: 'Madhya (Pitta)', luckyGemstone: 'Blue Sapphire (Neelam)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Na', syllableDevanagari: 'ना', syllableBengali: 'না', syllableTamil: 'நா', syllableTelugu: 'నా', syllableGujarati: 'ના', phoneticVibration: 'Devoted lifelong friendship', startDeg: 213.333333, endDeg: 216.666667 },
      { padaNumber: 2, syllableLatin: 'Nee', syllableDevanagari: 'नी', syllableBengali: 'নী', syllableTamil: 'நீ', syllableTelugu: 'నీ', syllableGujarati: 'ની', phoneticVibration: 'Steadfast moral leadership', startDeg: 216.666667, endDeg: 220 },
      { padaNumber: 3, syllableLatin: 'Noo', syllableDevanagari: 'नू', syllableBengali: 'নূ', syllableTamil: 'நூ', syllableTelugu: 'నూ', syllableGujarati: 'નૂ', phoneticVibration: 'Mystical exploration and wisdom', startDeg: 220, endDeg: 223.333333 },
      { padaNumber: 4, syllableLatin: 'Ne', syllableDevanagari: 'ने', syllableBengali: 'নে', syllableTamil: 'நே', syllableTelugu: 'నే', syllableGujarati: 'ને', phoneticVibration: 'Loving universal fellowship', startDeg: 223.333333, endDeg: 226.666667 }
    ]
  },
  {
    id: 'jyeshtha', number: 18, name: 'Jyeshtha', sanskrit: 'ज्येष्ठा', startDeg: 226.666667, endDeg: 240,
    lord: 'Mercury', deity: 'Indra (King of the Gods)', symbol: 'Circular Amulet / Earring / Umbrella', element: 'Air',
    gana: 'Rakshasa (Fierce)', yoni: 'Deer (Mriga)', nadi: 'Adi (Vata)', luckyGemstone: 'Emerald (Panna)',
    padas: [
      { padaNumber: 1, syllableLatin: 'No', syllableDevanagari: 'नो', syllableBengali: 'নো', syllableTamil: 'நோ', syllableTelugu: 'నో', syllableGujarati: 'નો', phoneticVibration: 'Elderly authority and dignity', startDeg: 226.666667, endDeg: 230 },
      { padaNumber: 2, syllableLatin: 'Ya', syllableDevanagari: 'या', syllableBengali: 'যা', syllableTamil: 'யா', syllableTelugu: 'యా', syllableGujarati: 'યા', phoneticVibration: 'Courageous warrior heart', startDeg: 230, endDeg: 233.333333 },
      { padaNumber: 3, syllableLatin: 'Yee', syllableDevanagari: 'यी', syllableBengali: 'য়ী', syllableTamil: 'யீ', syllableTelugu: 'యీ', syllableGujarati: 'યી', phoneticVibration: 'Protective sovereignty', startDeg: 233.333333, endDeg: 236.666667 },
      { padaNumber: 4, syllableLatin: 'Yoo', syllableDevanagari: 'यू', syllableBengali: 'য়ূ', syllableTamil: 'யூ', syllableTelugu: 'యూ', syllableGujarati: 'યૂ', phoneticVibration: 'Kingly majesty', startDeg: 236.666667, endDeg: 240 }
    ]
  },
  {
    id: 'moola', number: 19, name: 'Moola', sanskrit: 'मूल', startDeg: 240, endDeg: 253.333333,
    lord: 'Ketu', deity: 'Nirriti (Goddess of Deep Roots & Dissolution)', symbol: 'Tied Bundle of Roots', element: 'Air',
    gana: 'Rakshasa (Fierce)', yoni: 'Dog (Shwan)', nadi: 'Adi (Vata)', luckyGemstone: 'Cat\'s Eye (Lehsunia)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Ye', syllableDevanagari: 'ये', syllableBengali: 'য়ে', syllableTamil: 'யே', syllableTelugu: 'యే', syllableGujarati: 'યે', phoneticVibration: 'Inquisitive root inquiry', startDeg: 240, endDeg: 243.333333 },
      { padaNumber: 2, syllableLatin: 'Yo', syllableDevanagari: 'यो', syllableBengali: 'যো', syllableTamil: 'யோ', syllableTelugu: 'యో', syllableGujarati: 'યો', phoneticVibration: 'Profound philosophical depth', startDeg: 243.333333, endDeg: 246.666667 },
      { padaNumber: 3, syllableLatin: 'Bha', syllableDevanagari: 'भा', syllableBengali: 'ভা', syllableTamil: 'பா', syllableTelugu: 'భా', syllableGujarati: 'ભા', phoneticVibration: 'Radiant resurgence and grit', startDeg: 246.666667, endDeg: 250 },
      { padaNumber: 4, syllableLatin: 'Bhee', syllableDevanagari: 'भी', syllableBengali: 'ভী', syllableTamil: 'பீ', syllableTelugu: 'భీ', syllableGujarati: 'ભી', phoneticVibration: 'Courageous transformation', startDeg: 250, endDeg: 253.333333 }
    ]
  },
  {
    id: 'purvashada', number: 20, name: 'Purvashada', sanskrit: 'पूर्वाषाढ़ा', startDeg: 253.333333, endDeg: 266.666667,
    lord: 'Venus', deity: 'Apas (Cosmic Waters of Life)', symbol: 'Elephant\'s Tusk / Winnowing Basket', element: 'Air',
    gana: 'Manushya (Human)', yoni: 'Monkey (Vanara)', nadi: 'Madhya (Pitta)', luckyGemstone: 'Diamond (Heera)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Bhoo', syllableDevanagari: 'भू', syllableBengali: 'ভূ', syllableTamil: 'பூ', syllableTelugu: 'భూ', syllableGujarati: 'ભૂ', phoneticVibration: 'Undefeated invigorating confidence', startDeg: 253.333333, endDeg: 256.666667 },
      { padaNumber: 2, syllableLatin: 'Dha', syllableDevanagari: 'धा', syllableBengali: 'ধা', syllableTamil: 'தா', syllableTelugu: 'ధా', syllableGujarati: 'ધા', phoneticVibration: 'Generous stream of nourishment', startDeg: 256.666667, endDeg: 260 },
      { padaNumber: 3, syllableLatin: 'Pha', syllableDevanagari: 'फा', syllableBengali: 'ফা', syllableTamil: 'பா', syllableTelugu: 'ఫా', syllableGujarati: 'ફા', phoneticVibration: 'Fulfilling fruit of victory', startDeg: 260, endDeg: 263.333333 },
      { padaNumber: 4, syllableLatin: 'Dhaa', syllableDevanagari: 'ढा', syllableBengali: 'ঢা', syllableTamil: 'டா', syllableTelugu: 'ఢా', syllableGujarati: 'ઢા', phoneticVibration: 'Steadfast protective shelter', startDeg: 263.333333, endDeg: 266.666667 }
    ]
  },
  {
    id: 'uttarashada', number: 21, name: 'Uttarashada', sanskrit: 'उत्तराषाढ़ा', startDeg: 266.666667, endDeg: 280,
    lord: 'Sun', deity: 'Vishvedevas (Universal Cosmic Principles)', symbol: 'Elephant\'s Tusk / Small Cot', element: 'Air',
    gana: 'Manushya (Human)', yoni: 'Mongoose (Nakula)', nadi: 'Antya (Kapha)', luckyGemstone: 'Ruby (Manikya)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Bhe', syllableDevanagari: 'भे', syllableBengali: 'ভে', syllableTamil: 'பே', syllableTelugu: 'భే', syllableGujarati: 'ભે', phoneticVibration: 'Unshakable universal righteousness', startDeg: 266.666667, endDeg: 270 },
      { padaNumber: 2, syllableLatin: 'Bho', syllableDevanagari: 'भो', syllableBengali: 'ভো', syllableTamil: 'போ', syllableTelugu: 'భో', syllableGujarati: 'ભો', phoneticVibration: 'Enduring moral triumph', startDeg: 270, endDeg: 273.333333 },
      { padaNumber: 3, syllableLatin: 'Ja', syllableDevanagari: 'जा', syllableBengali: 'জা', syllableTamil: 'ஜா', syllableTelugu: 'జా', syllableGujarati: 'જા', phoneticVibration: 'Noble birth and virtue', startDeg: 273.333333, endDeg: 276.666667 },
      { padaNumber: 4, syllableLatin: 'Jee', syllableDevanagari: 'जी', syllableBengali: 'জী', syllableTamil: 'ஜீ', syllableTelugu: 'జీ', syllableGujarati: 'જી', phoneticVibration: 'Everlasting life and honor', startDeg: 276.666667, endDeg: 280 }
    ]
  },
  {
    id: 'shravana', number: 22, name: 'Shravana', sanskrit: 'श्रवण', startDeg: 280, endDeg: 293.333333,
    lord: 'Moon', deity: 'Vishnu (The All-Pervading Preserver)', symbol: 'Ear / Three Footsteps', element: 'Air',
    gana: 'Deva (Divine)', yoni: 'Monkey (Vanara)', nadi: 'Antya (Kapha)', luckyGemstone: 'Pearl (Moti)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Khee', syllableDevanagari: 'खी', syllableBengali: 'খী', syllableTamil: 'கீ', syllableTelugu: 'ఖీ', syllableGujarati: 'ખી', phoneticVibration: 'Attentive deep sacred listening', startDeg: 280, endDeg: 283.333333 },
      { padaNumber: 2, syllableLatin: 'Khoo', syllableDevanagari: 'खू', syllableBengali: 'খূ', syllableTamil: 'கூ', syllableTelugu: 'ఖూ', syllableGujarati: 'ખૂ', phoneticVibration: 'Scholarship and oral tradition', startDeg: 283.333333, endDeg: 286.666667 },
      { padaNumber: 3, syllableLatin: 'Khe', syllableDevanagari: 'खे', syllableBengali: 'খে', syllableTamil: 'கே', syllableTelugu: 'ఖే', syllableGujarati: 'ખે', phoneticVibration: 'Spiritual understanding', startDeg: 286.666667, endDeg: 290 },
      { padaNumber: 4, syllableLatin: 'Kho', syllableDevanagari: 'खो', syllableBengali: 'খো', syllableTamil: 'கோ', syllableTelugu: 'ఖో', syllableGujarati: 'ખો', phoneticVibration: 'Wise council and counsel', startDeg: 290, endDeg: 293.333333 }
    ]
  },
  {
    id: 'dhanishtha', number: 23, name: 'Dhanishtha', sanskrit: 'धनिष्ठा', startDeg: 293.333333, endDeg: 306.666667,
    lord: 'Mars', deity: 'Ashta Vasus (The Eight Elemental Gods of Abundance)', symbol: 'Drum (Damaru) / Musical Flute', element: 'Ether',
    gana: 'Rakshasa (Fierce)', yoni: 'Lion (Simha)', nadi: 'Madhya (Pitta)', luckyGemstone: 'Red Coral (Moonga)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Ga', syllableDevanagari: 'गा', syllableBengali: 'গা', syllableTamil: 'கா', syllableTelugu: 'గా', syllableGujarati: 'ગા', phoneticVibration: 'Rhythmic music of cosmic wealth', startDeg: 293.333333, endDeg: 296.666667 },
      { padaNumber: 2, syllableLatin: 'Gee', syllableDevanagari: 'गी', syllableBengali: 'গী', syllableTamil: 'கீ', syllableTelugu: 'గీ', syllableGujarati: 'ગી', phoneticVibration: 'Melodic fame and celebration', startDeg: 296.666667, endDeg: 300 },
      { padaNumber: 3, syllableLatin: 'Goo', syllableDevanagari: 'गू', syllableBengali: 'গূ', syllableTamil: 'கூ', syllableTelugu: 'గూ', syllableGujarati: 'ગૂ', phoneticVibration: 'Magnetic social grace', startDeg: 300, endDeg: 303.333333 },
      { padaNumber: 4, syllableLatin: 'Ge', syllableDevanagari: 'गे', syllableBengali: 'গে', syllableTamil: 'கே', syllableTelugu: 'గే', syllableGujarati: 'ગે', phoneticVibration: 'Generous royal opulence', startDeg: 303.333333, endDeg: 306.666667 }
    ]
  },
  {
    id: 'shatabhisha', number: 24, name: 'Shatabhisha', sanskrit: 'शतभिषा', startDeg: 306.666667, endDeg: 320,
    lord: 'Rahu', deity: 'Varuna (Lord of Cosmic Waters & Truth)', symbol: 'Empty Circle / Hundred Physicians / 100 Stars', element: 'Ether',
    gana: 'Rakshasa (Fierce)', yoni: 'Horse (Ashwa)', nadi: 'Adi (Vata)', luckyGemstone: 'Hessonite (Gomed)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Go', syllableDevanagari: 'गो', syllableBengali: 'গো', syllableTamil: 'கோ', syllableTelugu: 'గో', syllableGujarati: 'ગો', phoneticVibration: 'Hundredfold healing mystery', startDeg: 306.666667, endDeg: 310 },
      { padaNumber: 2, syllableLatin: 'Sa', syllableDevanagari: 'सा', syllableBengali: 'সা', syllableTamil: 'சா', syllableTelugu: 'సా', syllableGujarati: 'સા', phoneticVibration: 'Silent visionary intuition', startDeg: 310, endDeg: 313.333333 },
      { padaNumber: 3, syllableLatin: 'See', syllableDevanagari: 'सी', syllableBengali: 'সী', syllableTamil: 'சீ', syllableTelugu: 'సీ', syllableGujarati: 'સી', phoneticVibration: 'Mystical boundary breaker', startDeg: 313.333333, endDeg: 316.666667 },
      { padaNumber: 4, syllableLatin: 'Soo', syllableDevanagari: 'सू', syllableBengali: 'সূ', syllableTamil: 'சூ', syllableTelugu: 'సూ', syllableGujarati: 'સૂ', phoneticVibration: 'Infinite spiritual recovery', startDeg: 316.666667, endDeg: 320 }
    ]
  },
  {
    id: 'purva-bhadrapada', number: 25, name: 'Purva Bhadrapada', sanskrit: 'पूर्व भाद्रपद', startDeg: 320, endDeg: 333.333333,
    lord: 'Jupiter', deity: 'Aja Ekapada (The Cosmic Fire Serpent / One-Footed Goat)', symbol: 'Sword / Two-Faced Man / Front of Funeral Cot', element: 'Ether',
    gana: 'Manushya (Human)', yoni: 'Lion (Simha)', nadi: 'Adi (Vata)', luckyGemstone: 'Yellow Sapphire (Pukhraj)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Se', syllableDevanagari: 'से', syllableBengali: 'সে', syllableTamil: 'சே', syllableTelugu: 'సే', syllableGujarati: 'સે', phoneticVibration: 'Ascetic spiritual fire', startDeg: 320, endDeg: 323.333333 },
      { padaNumber: 2, syllableLatin: 'So', syllableDevanagari: 'सो', syllableBengali: 'সো', syllableTamil: 'சோ', syllableTelugu: 'సో', syllableGujarati: 'સો', phoneticVibration: 'Profound mystical devotion', startDeg: 323.333333, endDeg: 326.666667 },
      { padaNumber: 3, syllableLatin: 'Daa', syllableDevanagari: 'दा', syllableBengali: 'দা', syllableTamil: 'தா', syllableTelugu: 'దా', syllableGujarati: 'દા', phoneticVibration: 'Charitable sacrificial heart', startDeg: 326.666667, endDeg: 330 },
      { padaNumber: 4, syllableLatin: 'Dee', syllableDevanagari: 'दी', syllableBengali: 'দী', syllableTamil: 'தீ', syllableTelugu: 'దీ', syllableGujarati: 'દી', phoneticVibration: 'Radiant mystical flame', startDeg: 330, endDeg: 333.333333 }
    ]
  },
  {
    id: 'uttara-bhadrapada', number: 26, name: 'Uttara Bhadrapada', sanskrit: 'उत्तर भाद्रपद', startDeg: 333.333333, endDeg: 346.666667,
    lord: 'Saturn', deity: 'Ahir Budhnya (Serpent of the Cosmic Ocean Depths)', symbol: 'Twin / Back of Funeral Cot / Snake in Water', element: 'Ether',
    gana: 'Manushya (Human)', yoni: 'Cow (Gau)', nadi: 'Madhya (Pitta)', luckyGemstone: 'Blue Sapphire (Neelam)',
    padas: [
      { padaNumber: 1, syllableLatin: 'Doo', syllableDevanagari: 'दू', syllableBengali: 'দূ', syllableTamil: 'தூ', syllableTelugu: 'దూ', syllableGujarati: 'દૂ', phoneticVibration: 'Calm ocean-deep wisdom', startDeg: 333.333333, endDeg: 336.666667 },
      { padaNumber: 2, syllableLatin: 'Tha', syllableDevanagari: 'थ', syllableBengali: 'থ', syllableTamil: 'த', syllableTelugu: 'థ', syllableGujarati: 'થ', phoneticVibration: 'Patient endurance and peace', startDeg: 336.666667, endDeg: 340 },
      { padaNumber: 3, syllableLatin: 'Jha', syllableDevanagari: 'झ', syllableBengali: 'ঝ', syllableTamil: 'ஜ', syllableTelugu: 'ఝ', syllableGujarati: 'ઝ', phoneticVibration: 'Flowing cascade of compassion', startDeg: 340, endDeg: 343.333333 },
      { padaNumber: 4, syllableLatin: 'Jna', syllableDevanagari: 'ञ', syllableBengali: 'ঞ', syllableTamil: 'ஞ', syllableTelugu: 'ఞ', syllableGujarati: 'ઞ', phoneticVibration: 'Silent yogic tranquility', startDeg: 343.333333, endDeg: 346.666667 }
    ]
  },
  {
    id: 'revati', number: 27, name: 'Revati', sanskrit: 'रेवती', startDeg: 346.666667, endDeg: 360,
    lord: 'Mercury', deity: 'Pushan (Nourisher of Travelers & Herds)', symbol: 'Pair of Fish / Drum (Mridanga)', element: 'Ether',
    gana: 'Deva (Divine)', yoni: 'Elephant (Gaja)', nadi: 'Antya (Kapha)', luckyGemstone: 'Emerald (Panna)',
    padas: [
      { padaNumber: 1, syllableLatin: 'De', syllableDevanagari: 'दे', syllableBengali: 'দে', syllableTamil: 'தே', syllableTelugu: 'దే', syllableGujarati: 'દે', phoneticVibration: 'Safe guidance and gentle fortune', startDeg: 346.666667, endDeg: 350 },
      { padaNumber: 2, syllableLatin: 'Do', syllableDevanagari: 'दो', syllableBengali: 'দো', syllableTamil: 'தோ', syllableTelugu: 'దో', syllableGujarati: 'દો', phoneticVibration: 'Generous hospitable shelter', startDeg: 350, endDeg: 353.333333 },
      { padaNumber: 3, syllableLatin: 'Chaa', syllableDevanagari: 'चा', syllableBengali: 'চা', syllableTamil: 'சா', syllableTelugu: 'చా', syllableGujarati: 'ચા', phoneticVibration: 'Spiritual liberation & journey', startDeg: 353.333333, endDeg: 356.666667 },
      { padaNumber: 4, syllableLatin: 'Chee', syllableDevanagari: 'ची', syllableBengali: 'চী', syllableTamil: 'சீ', syllableTelugu: 'చీ', syllableGujarati: 'ચી', phoneticVibration: 'Blissful culmination of knowledge', startDeg: 356.666667, endDeg: 360 }
    ]
  }
];

// Vimshottari Dasha Sequence
const DASHA_SYSTEM = [
  { planet: 'Ketu',    years: 7,  color: '#8B5CF6' },
  { planet: 'Venus',   years: 20, color: '#EC4899' },
  { planet: 'Sun',     years: 6,  color: '#F97316' },
  { planet: 'Moon',    years: 10, color: '#38BDF8' },
  { planet: 'Mars',    years: 7,  color: '#EF4444' },
  { planet: 'Rahu',    years: 18, color: '#06B6D4' },
  { planet: 'Jupiter', years: 16, color: '#EAB308' },
  { planet: 'Saturn',  years: 19, color: '#3B82F6' },
  { planet: 'Mercury', years: 17, color: '#22C55E' },
];

/**
 * Convert Local Date, Time, and Timezone Offset into Astronomical Julian Day
 */
export function computeJulianDay(year: number, month: number, day: number, hour = 12, min = 0, tzOffsetHours = 5.5): number {
  // Convert local hour & min to Universal Time (UTC)
  let utcDecimalHours = (hour + min / 60) - tzOffsetHours;
  let d = day;
  let m = month;
  let y = year;

  if (utcDecimalHours < 0) {
    utcDecimalHours += 24;
    d -= 1;
    if (d < 1) {
      m -= 1;
      if (m < 1) {
        m = 12;
        y -= 1;
      }
      d = new Date(y, m, 0).getDate();
    }
  } else if (utcDecimalHours >= 24) {
    utcDecimalHours -= 24;
    d += 1;
    const maxDays = new Date(y, m, 0).getDate();
    if (d > maxDays) {
      d = 1;
      m += 1;
      if (m > 12) {
        m = 1;
        y += 1;
      }
    }
  }

  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);

  return Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    d + B - 1524.5 +
    utcDecimalHours / 24;
}

/**
 * High-precision calculation of Moon's Sidereal Longitude using Lahiri Ayanamsha (Chitra Paksha)
 */
export function computeSiderealMoonLongitude(jd: number): number {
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

  const tropicalMoon = ((L0 + dL / 1000000) % 360 + 360) % 360;

  // Lahiri Ayanamsha (Chitra Paksha)
  const ayanamsha = 23.856 + (T * 50.29) / 3600;
  return ((tropicalMoon - ayanamsha) % 360 + 360) % 360;
}

/**
 * Calculate Sidereal Sun Longitude
 */
export function computeSiderealSunLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525;
  const L0 = 280.46646 + 36000.76983 * T;
  const M = 357.52911 + 35999.05029 * T;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const C = (1.914602 - 0.004817 * T) * Math.sin(toRad(M)) +
            0.019993 * Math.sin(toRad(2 * M)) +
            0.000289 * Math.sin(toRad(3 * M));
  const tropicalSun = L0 + C;
  const ayanamsha = 23.856 + (T * 50.29) / 3600;
  return ((tropicalSun - ayanamsha) % 360 + 360) % 360;
}

/**
 * Calculate Ascendant (Lagna)
 */
export function computeAscendant(jd: number, latDeg: number, lonDeg: number): number {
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
  const tropicalAsc = ((toDeg(ascRad) + 360) % 360);
  const ayanamsha = 23.856 + (T * 50.29) / 3600;
  return ((tropicalAsc - ayanamsha) % 360 + 360) % 360;
}

/**
 * Main Astrological Calculation Function for Birth Details
 */
export function calculateBirthChartNamaakshar(
  dob: string,
  timeStr = '12:00',
  isApproximate = false,
  placeName = 'New Delhi',
  lat = 28.6139,
  lng = 77.2090,
  tzOffset = 5.5,
  genderFilter: 'Boy' | 'Girl' | 'Any' = 'Any'
): BirthChartResult {
  const [y, m, d] = dob.split('-').map(Number);
  let hour = 12;
  let min = 0;

  if (timeStr && !isApproximate) {
    const parts = timeStr.split(':');
    hour = parseInt(parts[0], 10) || 12;
    min = parseInt(parts[1], 10) || 0;
  }

  const jd = computeJulianDay(y, m, d, hour, min, tzOffset);
  const moonLong = computeSiderealMoonLongitude(jd);
  const sunLong = computeSiderealSunLongitude(jd);

  // 1. Determine Moon Rashi (30 degrees each)
  const rashiIndex = Math.floor(moonLong / 30) % 12;
  const rashi = RASHIS_DETAIL[rashiIndex];

  // 2. Determine Sun Rashi
  const sunRashiIndex = Math.floor(sunLong / 30) % 12;
  const sunRashi = RASHIS_DETAIL[sunRashiIndex];

  // 3. Determine Nakshatra (13°20' = 13.333333° each)
  const nakshatraSpan = 360 / 27; // 13.333333°
  const nakshatraIndex = Math.min(26, Math.floor(moonLong / nakshatraSpan));
  const nakshatra = NAKSHATRAS_DETAIL[nakshatraIndex];

  // 4. Determine Pada (3°20' = 3.333333° each)
  const padaSpan = nakshatraSpan / 4; // 3.333333°
  const posInNakshatra = moonLong - nakshatra.startDeg;
  const padaIdx = Math.min(3, Math.max(0, Math.floor(posInNakshatra / padaSpan)));
  const padaNumber = (padaIdx + 1) as 1 | 2 | 3 | 4;
  const currentPada = nakshatra.padas[padaIdx];

  // 5. Ascendant (Lagna) — ONLY valid when birth time is known
  let ascendantRashi: DetailedRashi | undefined;
  let ascendantDeg: number | undefined;
  if (!isApproximate && lat && lng) {
    const asc = computeAscendant(jd, lat, lng);
    const ascRashiIdx = Math.floor(asc / 30) % 12;
    ascendantRashi = RASHIS_DETAIL[ascRashiIdx];
    ascendantDeg = asc % 30;
  }

  // 6. Vimshottari Dasha Balance
  const dashaLord = nakshatra.lord;
  const dashaIdx = DASHA_SYSTEM.findIndex(d => d.planet.toLowerCase() === dashaLord.toLowerCase());
  const fractionElapsed = Math.min(1, Math.max(0, posInNakshatra / nakshatraSpan));
  const firstDashaBalance = DASHA_SYSTEM[dashaIdx].years * (1 - fractionElapsed);

  const dashaPeriods: { planet: string; startYear: number; endYear: number; years: number; color: string }[] = [];
  let currentYear = y;

  if (firstDashaBalance > 0.2) {
    const d = DASHA_SYSTEM[dashaIdx];
    dashaPeriods.push({
      planet: d.planet,
      startYear: Math.round(currentYear),
      endYear: Math.round(currentYear + firstDashaBalance),
      years: Math.round(firstDashaBalance * 10) / 10,
      color: d.color
    });
    currentYear += firstDashaBalance;
  }

  for (let i = 1; i <= 6; i++) {
    const idx = (dashaIdx + i) % 9;
    const d = DASHA_SYSTEM[idx];
    dashaPeriods.push({
      planet: d.planet,
      startYear: Math.round(currentYear),
      endYear: Math.round(currentYear + d.years),
      years: d.years,
      color: d.color
    });
    currentYear += d.years;
  }

  // 7. Find Matching Baby Names
  const syllableLatin = currentPada.syllableLatin.toLowerCase();
  const rashiSyllables = rashi.allSyllables;

  // Filter curated database
  const matchingNames: BlenderNameRecord[] = [];
  const addedNames = new Set<string>();

  // Priority 1: Exact Nakshatra Pada syllable start
  for (const nameRec of CURATED_BLENDER_NAMES) {
    if (genderFilter !== 'Any' && nameRec.gender.toLowerCase() !== genderFilter.toLowerCase() && nameRec.gender !== 'Unisex') {
      continue;
    }
    const nameLow = nameRec.name.toLowerCase();
    if (nameLow.startsWith(syllableLatin) || (syllableLatin.length >= 2 && nameLow.startsWith(syllableLatin.slice(0, 2)))) {
      if (!addedNames.has(nameLow)) {
        addedNames.add(nameLow);
        matchingNames.push(nameRec);
      }
    }
  }

  // Priority 2: Fallback Rashi syllables if fewer than 24 names found
  if (matchingNames.length < 24) {
    for (const nameRec of CURATED_BLENDER_NAMES) {
      if (genderFilter !== 'Any' && nameRec.gender.toLowerCase() !== genderFilter.toLowerCase() && nameRec.gender !== 'Unisex') {
        continue;
      }
      const nameLow = nameRec.name.toLowerCase();
      const matchesRashi = rashiSyllables.some(s => nameLow.startsWith(s.toLowerCase()));
      if (matchesRashi && !addedNames.has(nameLow)) {
        addedNames.add(nameLow);
        matchingNames.push(nameRec);
      }
      if (matchingNames.length >= 36) break;
    }
  }

  const baseResult: Omit<BirthChartResult, 'astrologyContext'> = {
    dob,
    timeStr,
    isApproximateTime: isApproximate,
    placeName,
    latitude: lat,
    longitude: lng,
    timezoneOffset: tzOffset,
    julianDay: jd,
    siderealMoonLong: moonLong,
    nakshatra,
    currentPada,
    padaIndex: padaNumber,
    rashi,
    primarySyllableLatin: currentPada.syllableLatin,
    primarySyllableDevanagari: currentPada.syllableDevanagari,
    secondaryRashiSyllables: rashi.allSyllables.filter(s => s.toLowerCase() !== syllableLatin),
    sunRashi,
    sunLongitude: sunLong,
    ascendantRashi,
    ascendantDeg,
    dashaPeriods,
    matchingNames
  };

  return {
    ...baseResult,
    astrologyContext: buildAstrologyContextFromBirthChart(baseResult),
  };
}

/**
 * Builds the non-identifying `AstrologyContext` from a 108-Syllable birth chart calculation.
 * Strictly sets `lagna: null` when `isApproximateTime === true`.
 */
export function buildAstrologyContextFromBirthChart(
  result: Omit<BirthChartResult, 'astrologyContext'>
): AstrologyContext {
  const birthTimeKnown = !result.isApproximateTime;
  const padas108 = NAKSHATRAS_DETAIL.flatMap((n) => n.padas.map((p) => p.syllableLatin));
  const normLong = normalizeLongitude(result.siderealMoonLong);
  const cusp = detectPadaCusp(normLong, padas108, CUSP_PROXIMITY_DEG);
  const firstDasha = result.dashaPeriods?.[0];

  return {
    moonLongitude: Math.round(normLong * 10000) / 10000,
    rashi: `${result.rashi.name} (${result.rashi.western})`,
    nakshatra: result.nakshatra.name,
    pada: result.padaIndex,
    namaakshara: normalizeUniqueStrings([result.primarySyllableLatin]),
    rashiFallbackLetters: normalizeUniqueStrings(result.rashi.allSyllables),
    lagna:
      birthTimeKnown && result.ascendantRashi
        ? `${result.ascendantRashi.name} (${result.ascendantRashi.western})`
        : null,
    activeDasha: firstDasha
      ? `${firstDasha.planet} (${firstDasha.startYear}–${firstDasha.endYear})`
      : null,
    manglikStatus: null,
    birthTimeKnown,
    isCuspBorderline: cusp.isCuspBorderline,
    adjacentPadaSyllables: cusp.adjacentPadaSyllables,
  };
}
