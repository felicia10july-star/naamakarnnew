'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useAppContext, NameEntry } from '@/context/AppContext';
import cityDatabase from './cityDatabase.json';
import {
  calculateBirthChartNamaakshar,
  BirthChartResult,
  NAKSHATRAS_DETAIL,
  RASHIS_DETAIL
} from './nakshatraCalculator';

import en from './locales/en.json';

type LocaleDict = typeof en;
const LOCALE_LOADERS: Record<string, () => Promise<LocaleDict>> = {
  en: () => Promise.resolve(en),
  hi: () => import('./locales/hi.json').then((m) => m.default as LocaleDict),
  bn: () => import('./locales/bn.json').then((m) => m.default as LocaleDict),
  ta: () => import('./locales/ta.json').then((m) => m.default as LocaleDict),
  te: () => import('./locales/te.json').then((m) => m.default as LocaleDict),
  mr: () => import('./locales/mr.json').then((m) => m.default as LocaleDict),
  gu: () => import('./locales/gu.json').then((m) => m.default as LocaleDict),
  kn: () => import('./locales/kn.json').then((m) => m.default as LocaleDict),
  ml: () => import('./locales/ml.json').then((m) => m.default as LocaleDict),
  pa: () => import('./locales/pa.json').then((m) => m.default as LocaleDict),
};

const LOADED_LOCALES: Record<string, LocaleDict> = { en };

const LANG_CONFIG = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
  { code: 'bn', label: 'বাংলা', flag: '🇮🇳' },
  { code: 'ta', label: 'தமிழ்', flag: '🇮🇳' },
  { code: 'te', label: 'తెలుగు', flag: '🇮🇳' },
  { code: 'mr', label: 'मराठी', flag: '🇮🇳' },
  { code: 'gu', label: 'ગુજરાતી', flag: '🇮🇳' },
  { code: 'kn', label: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'ml', label: 'മലയാളം', flag: '🇮🇳' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
];

const QUICK_CITIES = [
  'New Delhi', 'Mumbai', 'Bengaluru (Bangalore)', 'Chennai (Madras)',
  'Hyderabad', 'Kolkata (Calcutta)', 'Pune', 'Ahmedabad', 'Jaipur',
  'Lucknow', 'Dubai', 'London', 'New York'
];

export default function BirthDetailsNameFinder({
  initialLocale,
  initialDict,
}: {
  initialLocale?: string;
  initialDict?: LocaleDict;
}) {
  const { language: contextLang, addToShortlist, removeFromShortlist, isShortlisted, setAstrologyContext } = useAppContext();

  // Active locale — initialized deterministically from route param; SSR passes initialDict so first byte is localized
  const [locale, setLocale] = useState<string>(() => {
    if (initialLocale && LOCALE_LOADERS[initialLocale]) return initialLocale;
    return LOCALE_LOADERS[contextLang] ? contextLang : 'en';
  });
  const [activeDict, setActiveDict] = useState<LocaleDict>(() => {
    if (initialDict && initialLocale) {
      LOADED_LOCALES[initialLocale] = initialDict;
      return initialDict;
    }
    return LOADED_LOCALES[locale] || en;
  });

  useEffect(() => {
    let cancelled = false;
    if (LOADED_LOCALES[locale]) {
      setActiveDict(LOADED_LOCALES[locale]);
      return;
    }
    const loader = LOCALE_LOADERS[locale];
    if (!loader) return;
    loader()
      .then((dict) => {
        LOADED_LOCALES[locale] = dict;
        if (!cancelled) setActiveDict(dict);
      })
      .catch(() => {
        if (!cancelled) setActiveDict(en);
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const t: LocaleDict = activeDict || en;

  const handleLocaleChange = (code: string) => {
    setLocale(code);
    if (typeof window !== 'undefined') {
      localStorage.setItem('naamakaran_dob_tool_lang', code);
    }
  };

  // Form State
  const [dob, setDob] = useState<string>(() => {
    const now = new Date();
    return now.toISOString().split('T')[0];
  });

  const [birthHour, setBirthHour] = useState<string>('10');
  const [birthMinute, setBirthMinute] = useState<string>('30');
  const [birthAmPm, setBirthAmPm] = useState<'AM' | 'PM'>('AM');
  const [isApproximate, setIsApproximate] = useState<boolean>(false);

  // City Search State (debounced for snappy mobile typing)
  const [citySearch, setCitySearch] = useState<string>('New Delhi');
  const [debouncedCitySearch, setDebouncedCitySearch] = useState<string>('New Delhi');
  const [selectedCity, setSelectedCity] = useState<(typeof cityDatabase)[0]>(cityDatabase[0]);
  const [showCityDropdown, setShowCityDropdown] = useState<boolean>(false);
  const cityInputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedCitySearch(citySearch), 180);
    return () => window.clearTimeout(timer);
  }, [citySearch]);

  // Gender State
  const [gender, setGender] = useState<'Boy' | 'Girl' | 'Any'>('Any');

  // Results State
  const [result, setResult] = useState<BirthChartResult | null>(null);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [selectedSyllableFilter, setSelectedSyllableFilter] = useState<string>('');

  // Filtered Cities (using debounced query)
  const filteredCities = useMemo(() => {
    if (!debouncedCitySearch.trim()) return cityDatabase.slice(0, 10);
    const q = debouncedCitySearch.toLowerCase();
    return cityDatabase
      .filter(c => c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q) || c.country.toLowerCase().includes(q))
      .slice(0, 15);
  }, [debouncedCitySearch]);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (cityInputRef.current && !cityInputRef.current.contains(event.target as Node)) {
        setShowCityDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute Initial Results on load
  useEffect(() => {
    handleCalculate();
  }, []);

  const handleCalculate = () => {
    setIsCalculating(true);

    // Format 24-hour time
    let h = parseInt(birthHour, 10) || 12;
    if (birthAmPm === 'PM' && h < 12) h += 12;
    if (birthAmPm === 'AM' && h === 12) h = 0;
    const timeFormatted = `${String(h).padStart(2, '0')}:${String(birthMinute).padStart(2, '0')}`;

    setTimeout(() => {
      const res = calculateBirthChartNamaakshar(
        dob,
        timeFormatted,
        isApproximate,
        selectedCity.name,
        selectedCity.lat,
        selectedCity.lng,
        selectedCity.tz,
        gender
      );
      setResult(res);
      setAstrologyContext(res.astrologyContext);
      setSelectedSyllableFilter(res.primarySyllableLatin);
      setIsCalculating(false);
    }, 250);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Text-To-Speech pronunciation
  const speakSyllable = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85;
      utterance.pitch = 1.1;
      utterance.lang = locale === 'en' ? 'en-IN' : `${locale}-IN`;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Copy Full Birth Report
  const copyBirthReport = () => {
    if (!result) return;
    const text = `🕉️ Naamakaran Astrological Birth Summary
━━━━━━━━━━━━━━━━━━━━━━━━━━
👶 Date of Birth: ${result.dob} (${result.isApproximateTime ? 'Approximate Time' : result.timeStr})
📍 Place of Birth: ${result.placeName}

⭐ Janma Nakshatra: ${result.nakshatra.name} (${result.nakshatra.sanskrit}) — Pada ${result.padaIndex}
🌙 Moon Sign (Rashi): ${result.rashi.name} (${result.rashi.sanskrit})
🪐 Ruling Planet: ${result.nakshatra.lord}
✨ Nakshatra Deity: ${result.nakshatra.deity}

🎯 Auspicious Starting Letter (Namaakshara):
👉 ${result.primarySyllableLatin} / ${result.primarySyllableDevanagari} (${result.currentPada.phoneticVibration})

🔤 Compatible Rashi Letters: ${result.secondaryRashiSyllables.join(', ')}
💎 Lucky Gemstone: ${result.rashi.luckyGemstone}
🎨 Lucky Colors: ${result.rashi.luckyColor}

Calculated on Naamakaran.com: https://naamakaran.com/${locale}/name-starting-letter-by-dob-time`;

    navigator.clipboard.writeText(text);
    showToast(t.btnCopied);
  };

  // WhatsApp Share
  const shareOnWhatsApp = () => {
    if (!result) return;
    const text = `🕉️ *Baby Birth Horoscope & Auspicious Letters*
━━━━━━━━━━━━━━━━━━━━━━━━━━
👶 *Date of Birth:* ${result.dob}
📍 *Place:* ${result.placeName}

⭐ *Janma Nakshatra:* ${result.nakshatra.name} (Pada ${result.padaIndex})
🌙 *Moon Rashi:* ${result.rashi.name} (${result.rashi.sanskrit})
🪐 *Lord:* ${result.nakshatra.lord}

🎯 *Recommended Starting Letter (Namaakshara):*
*${result.primarySyllableLatin} / ${result.primarySyllableDevanagari}*

🔤 *Alternative Rashi Letters:* ${result.secondaryRashiSyllables.join(', ')}
💎 *Lucky Gemstone:* ${result.rashi.luckyGemstone}

Find baby names starting with ${result.primarySyllableLatin}:
https://naamakaran.com/${locale}/name-starting-letter-by-dob-time`;

    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  // Filtered names based on selected syllable
  const displayedNames = useMemo(() => {
    if (!result) return [];
    if (!selectedSyllableFilter) return result.matchingNames;
    const sylLow = selectedSyllableFilter.toLowerCase();
    return result.matchingNames.filter(n => {
      const nameLow = n.name.toLowerCase();
      return nameLow.startsWith(sylLow) || (sylLow.length >= 2 && nameLow.startsWith(sylLow.slice(0, 2)));
    });
  }, [result, selectedSyllableFilter]);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 font-outfit">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#3d0c02] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-orange-400/30 animate-bounce">
          <span>✨</span>
          <span className="text-sm font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Language Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-orange-200/80">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-100 via-amber-50 to-rose-100 border border-orange-300/80 px-3.5 py-1.5 rounded-full text-xs font-bold text-[#9e3c00] shadow-xs">
          <span>{t.badge}</span>
        </div>

        <div className="flex items-center gap-1.5 bg-white/90 p-1.5 rounded-2xl border border-orange-200 shadow-sm flex-wrap">
          <span className="text-xs font-bold text-stone-600 px-2 flex items-center gap-1">
            🌐 <span>Language:</span>
          </span>
          {LANG_CONFIG.map(lang => (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleLocaleChange(lang.code)}
              className={`text-xs font-bold px-2.5 py-1 rounded-xl transition-all duration-200 border-none cursor-pointer flex items-center gap-1 ${locale === lang.code
                  ? 'bg-gradient-to-r from-[#c84300] to-[#9e3500] text-white shadow-xs'
                  : 'bg-stone-50 hover:bg-orange-100 text-[#5a2200]'
                }`}
              title={lang.label}
            >
              <span>{lang.flag}</span>
              <span>{lang.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Header Section */}
      <div className="text-center mb-8 relative">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#3d0c02] tracking-tight mb-3">
          {t.title}
        </h1>
        <p className="text-base sm:text-lg text-[#5a2200] max-w-2xl mx-auto leading-relaxed">
          {t.subtitle}
        </p>
      </div>

      {/* Main Input Form */}
      <section aria-label={t.formTitle} className="bg-gradient-to-br from-white via-orange-50/40 to-amber-50/50 rounded-3xl p-5 sm:p-8 border-2 border-orange-200/90 shadow-xl mb-8 relative overflow-hidden backdrop-blur-md">
        <div className="absolute -top-16 -left-16 w-48 h-48 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-orange-200/40 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
          {/* Date of Birth */}
          <div className="md:col-span-4 bg-white/95 rounded-2xl p-4 border border-orange-200 shadow-sm hover:border-orange-400 transition-all">
            <label htmlFor="dob-input" className="block text-xs font-bold text-[#9e3c00] uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <span>📅</span> {t.labelDob}
            </label>
            <input
              id="dob-input"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full text-base font-extrabold text-[#3d0c02] bg-transparent outline-none py-1 border-b-2 border-orange-100 focus:border-orange-500 transition-colors cursor-pointer"
            />
          </div>

          {/* Time of Birth */}
          <div className="md:col-span-4 bg-white/95 rounded-2xl p-4 border border-orange-200 shadow-sm hover:border-orange-400 transition-all">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#9e3c00] uppercase tracking-wider flex items-center gap-1">
                <span>⏰</span> {t.labelTob}
              </span>
              <label htmlFor="dob-time-approx" className="flex items-center gap-1 text-[11px] font-semibold text-stone-600 cursor-pointer select-none">
                <input
                  id="dob-time-approx"
                  type="checkbox"
                  checked={isApproximate}
                  onChange={(e) => setIsApproximate(e.target.checked)}
                  className="rounded text-[#9e3c00] accent-[#9e3c00] h-3.5 w-3.5"
                />
                <span>Approximate</span>
              </label>
            </div>

            {!isApproximate ? (
              <div className="flex items-center gap-2">
                <select
                  value={birthHour}
                  onChange={(e) => setBirthHour(e.target.value)}
                  className="text-base font-extrabold text-[#3d0c02] bg-transparent border-b-2 border-orange-100 focus:border-orange-500 outline-none py-1 cursor-pointer"
                  aria-label="Hour"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
                    <option key={h} value={String(h)}>{String(h).padStart(2, '0')}</option>
                  ))}
                </select>
                <span className="font-extrabold text-stone-600">:</span>
                <select
                  value={birthMinute}
                  onChange={(e) => setBirthMinute(e.target.value)}
                  className="text-base font-extrabold text-[#3d0c02] bg-transparent border-b-2 border-orange-100 focus:border-orange-500 outline-none py-1 cursor-pointer"
                  aria-label="Minute"
                >
                  {Array.from({ length: 60 }, (_, i) => i).map(m => (
                    <option key={m} value={String(m)}>{String(m).padStart(2, '0')}</option>
                  ))}
                </select>
                <div className="flex items-center bg-orange-50 rounded-lg p-0.5 ml-auto border border-orange-200">
                  <button
                    type="button"
                    onClick={() => setBirthAmPm('AM')}
                    className={`px-2.5 py-1 text-xs font-bold rounded border-none cursor-pointer transition-all ${birthAmPm === 'AM' ? 'bg-[#9e3c00] text-white' : 'bg-transparent text-stone-700'
                      }`}
                  >
                    AM
                  </button>
                  <button
                    type="button"
                    onClick={() => setBirthAmPm('PM')}
                    className={`px-2.5 py-1 text-xs font-bold rounded border-none cursor-pointer transition-all ${birthAmPm === 'PM' ? 'bg-[#9e3c00] text-white' : 'bg-transparent text-stone-700'
                      }`}
                  >
                    PM
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-xs font-semibold text-stone-500 py-1.5 italic">
                {t.approxTimeHelp}
              </div>
            )}
          </div>

          {/* Place of Birth */}
          <div ref={cityInputRef} className="md:col-span-4 bg-white/95 rounded-2xl p-4 border border-orange-200 shadow-sm hover:border-orange-400 transition-all relative">
            <label htmlFor="pob-input" className="block text-xs font-bold text-[#9e3c00] uppercase tracking-wider mb-1.5 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1"><span>📍</span> {t.labelPob}</span>
              <span className="text-[10px] font-semibold normal-case tracking-normal text-[#5a2200] bg-orange-50 border border-orange-200 px-1.5 py-0.5 rounded-full">
                UTC{selectedCity.tz >= 0 ? '+' : ''}{selectedCity.tz}
                {selectedCity.tz === 5.5 ? ' (IST)' : ''}
              </span>
            </label>
            <input
              id="pob-input"
              type="text"
              value={citySearch}
              onFocus={(e) => {
                setShowCityDropdown(true);
                e.currentTarget.scrollIntoView({ block: 'center', behavior: 'smooth' });
              }}
              onChange={(e) => {
                setCitySearch(e.target.value);
                setShowCityDropdown(true);
              }}
              placeholder={t.placeholderPob}
              autoComplete="off"
              className="w-full text-base font-extrabold text-[#3d0c02] bg-transparent outline-none py-1 border-b-2 border-orange-100 focus:border-orange-500 transition-colors"
            />

            {/* City Autocomplete Dropdown */}
            {showCityDropdown && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border-2 border-orange-200 shadow-2xl z-50 max-h-56 overflow-y-auto p-1.5">
                {filteredCities.map((city, idx) => (
                  <button
                    key={`${city.name}-${idx}`}
                    type="button"
                    onClick={() => {
                      setSelectedCity(city);
                      setCitySearch(city.name);
                      setDebouncedCitySearch(city.name);
                      setShowCityDropdown(false);
                    }}
                    className="w-full min-h-[44px] text-left px-3 py-2 rounded-xl text-xs font-bold text-[#3d0c02] hover:bg-orange-50 flex items-center justify-between gap-2 border-none bg-transparent cursor-pointer transition-colors"
                  >
                    <span>{city.name}</span>
                    <span className="text-[11px] text-stone-600">{city.state}, {city.country}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick City Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-stone-500 font-semibold mr-1">Popular Cities:</span>
          {QUICK_CITIES.map(cName => (
            <button
              key={cName}
              type="button"
              onClick={() => {
                const found = cityDatabase.find(c => c.name === cName) || cityDatabase[0];
                setSelectedCity(found);
                setCitySearch(found.name);
              }}
              className={`text-[11px] font-bold px-2.5 py-1 rounded-full border transition-all cursor-pointer ${selectedCity.name === cName
                  ? 'bg-[#9e3c00] text-white border-[#9e3c00] shadow-xs'
                  : 'bg-white/80 hover:bg-orange-50 text-[#5a2200] border-orange-200'
                }`}
            >
              {cName.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Gender & Calculate CTA */}
        <div className="mt-6 pt-5 border-t border-orange-200/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-stone-500 uppercase">{t.labelGender}:</span>
            <div className="inline-flex bg-orange-100/60 p-1 rounded-xl border border-orange-200">
              <button
                type="button"
                onClick={() => setGender('Boy')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border-none cursor-pointer transition-all ${gender === 'Boy' ? 'bg-sky-600 text-white shadow-xs' : 'bg-transparent text-stone-700 hover:text-sky-800'
                  }`}
              >
                {t.genderBoy}
              </button>
              <button
                type="button"
                onClick={() => setGender('Girl')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border-none cursor-pointer transition-all ${gender === 'Girl' ? 'bg-rose-600 text-white shadow-xs' : 'bg-transparent text-stone-700 hover:text-rose-800'
                  }`}
              >
                {t.genderGirl}
              </button>
              <button
                type="button"
                onClick={() => setGender('Any')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border-none cursor-pointer transition-all ${gender === 'Any' ? 'bg-[#9e3c00] text-white shadow-xs' : 'bg-transparent text-stone-700 hover:text-[#9e3c00]'
                  }`}
              >
                {t.genderAny}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCalculate}
            disabled={isCalculating}
            className="w-full sm:w-auto bg-gradient-to-r from-[#c84300] to-[#9e3500] hover:from-[#a83800] hover:to-[#7a2800] text-white font-extrabold text-sm sm:text-base px-8 py-3.5 rounded-2xl shadow-lg hover:shadow-xl hover:scale-102 active:scale-98 transition-all duration-200 border-none cursor-pointer flex items-center justify-center gap-2"
          >
            <span>{isCalculating ? t.calculating : t.btnCalculate}</span>
          </button>
        </div>
      </section>

      {/* Results Dashboard */}
      {result && (
        <div className="space-y-8 animate-fadeIn">
          {/* Primary Recommended Syllable Hero Card */}
          <div className="bg-gradient-to-br from-amber-500 via-[#ff5e00] to-rose-600 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider mb-2">
                  <span>🎯</span>
                  <span>{t.primaryLetterTitle}</span>
                </span>
                <p className="text-white/90 text-sm max-w-xl mb-4">
                  {t.primaryLetterSubtitle}: <strong className="text-amber-200">{result.nakshatra.name} (Pada {result.padaIndex})</strong>
                </p>

                <div className="flex items-center gap-4 flex-wrap">
                  <div className="bg-white text-[#3d0c02] px-6 py-4 rounded-2xl shadow-xl flex items-center gap-4 border-2 border-amber-300">
                    <div className="text-4xl sm:text-5xl font-black text-[#cc5200] tracking-tight">
                      {result.primarySyllableLatin}
                    </div>
                    <div className="text-3xl sm:text-4xl font-black text-rose-600 border-l border-stone-200 pl-4">
                      {result.primarySyllableDevanagari}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakSyllable(result.primarySyllableLatin)}
                      className="p-2.5 rounded-full bg-orange-100 hover:bg-orange-200 text-[#cc5200] border-none cursor-pointer transition-transform active:scale-95"
                      title="Listen to pronunciation sound"
                    >
                      🔊
                    </button>
                  </div>

                  <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3.5 border border-white/20 text-xs">
                    <div className="font-bold text-amber-200 uppercase mb-1">
                      {t.vibrationLabel}:
                    </div>
                    <div className="text-white font-semibold">
                      {result.currentPada.phoneticVibration}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0 w-full md:w-auto">
                <button
                  type="button"
                  onClick={shareOnWhatsApp}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs px-5 py-3 rounded-xl border-none shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>💬</span>
                  <span>{t.btnShareWhatsApp}</span>
                </button>
                <button
                  type="button"
                  onClick={copyBirthReport}
                  className="bg-white/90 hover:bg-white text-[#3d0c02] font-extrabold text-xs px-5 py-3 rounded-xl border-none shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>📋</span>
                  <span>{t.btnCopyReport}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bg-black/25 hover:bg-black/40 text-white font-extrabold text-xs px-5 py-3 rounded-xl border border-white/30 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>🖨️</span>
                  <span>{t.btnPrintCard}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Secondary Compatible Rashi Letters */}
          <div className="bg-white/90 rounded-2xl p-5 sm:p-6 border border-orange-200 shadow-sm">
            <h2 className="text-base font-extrabold text-[#3d0c02] mb-1 flex items-center gap-2">
              <span>🔤</span>
              <span>{t.rashiFallbackTitle} ({result.rashi.name} / {result.rashi.sanskrit}):</span>
            </h2>
            <p className="text-xs text-stone-700 mb-3 leading-relaxed">
              {t.rashiFallbackDesc}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSyllableFilter(result.primarySyllableLatin)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all border-none cursor-pointer ${selectedSyllableFilter === result.primarySyllableLatin
                    ? 'bg-[#9e3c00] text-white shadow-md'
                    : 'bg-orange-100 text-[#9e3c00] hover:bg-orange-200'
                  }`}
              >
                ★ Primary: {result.primarySyllableLatin} ({result.primarySyllableDevanagari})
              </button>
              {result.secondaryRashiSyllables.map((syl) => (
                <button
                  key={syl}
                  type="button"
                  onClick={() => setSelectedSyllableFilter(syl)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border-none cursor-pointer ${selectedSyllableFilter === syl
                      ? 'bg-[#9e3c00] text-white shadow-sm'
                      : 'bg-stone-100 text-stone-800 hover:bg-orange-50 hover:text-[#9e3c00]'
                    }`}
                >
                  {syl}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedSyllableFilter('')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border-none cursor-pointer ${!selectedSyllableFilter ? 'bg-[#3d0c02] text-white' : 'bg-stone-100 text-stone-700'
                  }`}
              >
                All Letters
              </button>
            </div>
          </div>

          {/* Astrological Profile (Kundli Overview) */}
          <div className="bg-white/95 rounded-3xl p-6 sm:p-8 border-2 border-orange-200/80 shadow-md">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#3d0c02] tracking-tight mb-5 pb-3 border-b border-orange-100 flex items-center justify-between">
              <span>{t.chartSummaryTitle}</span>
              <span className="text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
                Lahiri Ayanamsha (Chitra Paksha)
              </span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              <div className="bg-orange-50/70 p-4 rounded-2xl border border-orange-200/80">
                <span className="text-[11px] font-bold text-stone-700 uppercase block mb-1">{t.fieldNakshatra}</span>
                <span className="text-lg font-black text-[#9e3c00] block">{result.nakshatra.name}</span>
                <span className="text-xs font-bold text-stone-700">{result.nakshatra.sanskrit} (Pada {result.padaIndex})</span>
              </div>

              <div className="bg-rose-50/70 p-4 rounded-2xl border border-rose-200/80">
                <span className="text-[11px] font-bold text-stone-700 uppercase block mb-1">{t.fieldRashi}</span>
                <span className="text-lg font-black text-rose-800 block">{result.rashi.name} {result.rashi.emoji}</span>
                <span className="text-xs font-bold text-stone-700">{result.rashi.sanskrit} ({result.rashi.element} Element)</span>
              </div>

              <div className="bg-sky-50/70 p-4 rounded-2xl border border-sky-200/80">
                <span className="text-[11px] font-bold text-stone-700 uppercase block mb-1">{t.fieldGraha}</span>
                <span className="text-lg font-black text-sky-900 block">{result.nakshatra.lord}</span>
                <span className="text-xs font-bold text-stone-700">Rashi Lord: {result.rashi.lord}</span>
              </div>

              <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200/80">
                <span className="text-[11px] font-bold text-stone-700 uppercase block mb-1">{t.fieldDeity}</span>
                <span className="text-sm font-black text-amber-900 block">{result.nakshatra.deity}</span>
                <span className="text-xs font-semibold text-stone-700">{result.nakshatra.symbol}</span>
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <span className="text-[11px] font-bold text-stone-700 uppercase block mb-1">{t.fieldGana}</span>
                <span className="text-sm font-extrabold text-[#3d0c02] block">{result.nakshatra.gana}</span>
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <span className="text-[11px] font-bold text-stone-700 uppercase block mb-1">{t.fieldYoni}</span>
                <span className="text-sm font-extrabold text-[#3d0c02] block">{result.nakshatra.yoni}</span>
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <span className="text-[11px] font-bold text-stone-700 uppercase block mb-1">{t.fieldNadi}</span>
                <span className="text-sm font-extrabold text-[#3d0c02] block">{result.nakshatra.nadi}</span>
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <span className="text-[11px] font-bold text-stone-700 uppercase block mb-1">{t.fieldLuckyGemstone}</span>
                <span className="text-xs font-extrabold text-[#9e3c00] block">{result.rashi.luckyGemstone}</span>
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <span className="text-[11px] font-bold text-stone-500 uppercase block mb-1">{t.fieldLuckyDay}</span>
                <span className="text-sm font-extrabold text-[#3d0c02] block">{result.rashi.luckyDay}</span>
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <span className="text-[11px] font-bold text-stone-500 uppercase block mb-1">{t.fieldLuckyColor}</span>
                <span className="text-xs font-extrabold text-[#3d0c02] block">{result.rashi.luckyColor}</span>
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <span className="text-[11px] font-bold text-stone-500 uppercase block mb-1">{t.fieldLuckyNumber}</span>
                <span className="text-sm font-extrabold text-[#3d0c02] block">{result.rashi.luckyNumber}</span>
              </div>

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <span className="text-[11px] font-bold text-stone-500 uppercase block mb-1">Sun Sign (Surya)</span>
                <span className="text-sm font-extrabold text-amber-800 block">{result.sunRashi.name} {result.sunRashi.emoji}</span>
              </div>
            </div>

            {/* Dasha Sequence */}
            <div className="mt-6 pt-5 border-t border-orange-100">
              <div className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-2">
                {t.dashaTitle} ({t.dashaSubtitle}):
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {result.dashaPeriods.slice(0, 6).map((d, i) => (
                  <div key={d.planet} className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 text-center">
                    <span className="w-2.5 h-2.5 rounded-full inline-block mr-1.5" style={{ backgroundColor: d.color }} />
                    <strong className="text-xs text-[#3d0c02]">{d.planet}</strong>
                    <div className="text-[10px] text-stone-500 mt-0.5">{d.startYear} – {d.endYear}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Names Explorer */}
          <div className="bg-white/95 rounded-3xl p-6 sm:p-8 border-2 border-orange-200/80 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-orange-100">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#3d0c02] tracking-tight">
                  {t.namesExplorerTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[#5a2200]">
                  {t.namesExplorerSubtitle} (Letter: <strong>{selectedSyllableFilter || 'All'}</strong>)
                </p>
              </div>
              <Link
                href={`/en/rashi/${result.rashi.key}`}
                className="bg-orange-50 hover:bg-orange-100 text-[#9e3c00] font-extrabold text-xs px-4 py-2 rounded-xl border border-orange-300 no-underline transition-all"
              >
                {t.btnExploreAllNames}
              </Link>
            </div>

            {displayedNames.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayedNames.map((nameItem) => {
                  const isSaved = isShortlisted(nameItem.name);
                  return (
                    <div
                      key={nameItem.name}
                      className="bg-white rounded-2xl p-4 border border-orange-200 shadow-xs hover:shadow-lg hover:border-orange-400 transition-all duration-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <div>
                            <span className="text-xl font-extrabold text-[#3d0c02] tracking-tight hover:text-[#9e3c00]">
                              {nameItem.name}
                            </span>
                            {nameItem.name_native && (
                              <span className="ml-2 text-sm font-bold text-[#9e3c00]">
                                {nameItem.name_native}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const entry: NameEntry = {
                                id: `nakshatra-${nameItem.name.toLowerCase()}`,
                                name_latin: nameItem.name,
                                name_native: nameItem.name_native || nameItem.name,
                                meaning: nameItem.meaning,
                                gender: nameItem.gender,
                                rashi: result.rashi.key as any,
                                classification: 'Modern'
                              };
                              if (isSaved) {
                                removeFromShortlist(entry.id);
                              } else {
                                addToShortlist(entry);
                                showToast(`Saved ${nameItem.name} to favorites!`);
                              }
                            }}
                            className="bg-transparent border-none cursor-pointer text-lg p-1 transition-transform active:scale-90"
                            title="Save to shortlist"
                          >
                            {isSaved ? '❤️' : '🤍'}
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1 mb-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${nameItem.gender === 'Boy' ? 'bg-sky-100 text-sky-800' : nameItem.gender === 'Girl' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                            {nameItem.gender}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-[#cc5200] border border-orange-200">
                            {nameItem.origin}
                          </span>
                        </div>

                        <p className="text-xs text-[#5a2200] leading-relaxed line-clamp-2 mb-3">
                          {nameItem.meaning}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(`${nameItem.name} (${nameItem.name_native || ''}) — ${nameItem.meaning}`);
                            showToast(`Copied ${nameItem.name}!`);
                          }}
                          className="text-stone-500 hover:text-[#cc5200] bg-transparent border-none font-bold cursor-pointer"
                        >
                          📋 Copy
                        </button>
                        {nameItem.pronunciation && (
                          <span className="text-[11px] text-stone-400 font-medium">
                            🗣️ {nameItem.pronunciation}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-stone-600 text-sm">
                No names found starting with &quot;{selectedSyllableFilter}&quot;. Try selecting &quot;All Letters&quot;.
              </div>
            )}
          </div>
        </div>
      )}

      {/* In-Depth Educational Guide & FAQs (always server-rendered across all locales) */}
      <div className="mt-10 space-y-8">
        <div className="bg-gradient-to-br from-white via-orange-50/50 to-amber-50/40 rounded-3xl p-6 sm:p-8 border border-orange-200 shadow-sm">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#3d0c02] mb-4 pb-2 border-b border-orange-200 flex items-center gap-2">
            <span>📖</span>
            <span>{t.guideHeading}</span>
          </h2>
          <div className="space-y-4 text-sm text-[#5a2200] leading-relaxed">
            <p>{t.guideP1}</p>
            <p>{t.guideP2}</p>
            <p>{t.guideP3}</p>
          </div>
        </div>

        {/* Multilingual FAQ Accordion */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-orange-200 shadow-sm">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#3d0c02] mb-6 pb-2 border-b border-orange-200 flex items-center gap-2">
            <span>❓</span>
            <span>{t.faqTitle}</span>
          </h2>
          <div className="space-y-4">
            {[
              { q: t.faq1Q, a: t.faq1A },
              { q: t.faq2Q, a: t.faq2A },
              { q: t.faq3Q, a: t.faq3A },
              { q: t.faq4Q, a: t.faq4A },
              { q: t.faq5Q, a: t.faq5A },
            ].map((faq, idx) => (
              <details
                key={idx}
                className="group bg-orange-50/40 rounded-2xl p-4 border border-orange-100 open:bg-orange-50/80 transition-all cursor-pointer"
              >
                <summary className="text-sm font-extrabold text-[#3d0c02] list-none flex items-center justify-between gap-3">
                  <h3 className="m-0 text-sm font-extrabold text-[#3d0c02]">{faq.q}</h3>
                  <span className="text-[#9e3c00] font-bold text-base group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="text-xs sm:text-sm text-[#5a2200] leading-relaxed mt-2.5 pt-2 border-t border-orange-200/60">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
