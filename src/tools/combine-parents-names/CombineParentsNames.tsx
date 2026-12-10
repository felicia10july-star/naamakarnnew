'use client';

import React, { useState, useMemo, useEffect, useTransition } from 'react';
import { useAppContext } from '@/context/AppContext';
import {
  combineParentsNames,
  CombinedNameResult,
  calculateLetterBreakdown,
  calculateChaldeanNumber,
  getLocalizedNativeScript,
  SupportedLocale,
} from './nameCombinerEngine';

// Import localized JSON dictionaries
import enDict from './locales/en.json';
import hiDict from './locales/hi.json';
import bnDict from './locales/bn.json';
import taDict from './locales/ta.json';
import teDict from './locales/te.json';
import mrDict from './locales/mr.json';
import guDict from './locales/gu.json';

const DICTIONARIES: Record<SupportedLocale, Record<string, string>> = {
  en: enDict as Record<string, string>,
  hi: hiDict as Record<string, string>,
  bn: bnDict as Record<string, string>,
  ta: taDict as Record<string, string>,
  te: teDict as Record<string, string>,
  mr: mrDict as Record<string, string>,
  gu: guDict as Record<string, string>,
};

const LANGUAGE_OPTIONS: { code: SupportedLocale; name: string; nativeName: string; flag: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', flag: '🇮🇳' },
];

const PRESETS = [
  { dad: 'Rahul', mom: 'Priya', tag: 'Classic' },
  { dad: 'Virat', mom: 'Anushka', tag: 'Celebrity' },
  { dad: 'Ranbir', mom: 'Alia', tag: 'Bollywood' },
  { dad: 'Rohan', mom: 'Sneha', tag: 'Modern' },
  { dad: 'Kabir', mom: 'Tara', tag: 'Trendy' },
  { dad: 'Aditya', mom: 'Sanjana', tag: 'Vedic' },
];

const ALPHABET = [
  'All', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V', 'W', 'Y', 'Z'
];

interface CombineParentsNamesProps {
  initialLocale?: string;
}

export default function CombineParentsNames({ initialLocale = 'en' }: CombineParentsNamesProps) {
  const { shortlist, addToShortlist, removeFromShortlist, isShortlisted } = useAppContext();
  const [, startTransition] = useTransition();

  // Language state — initialized deterministically from route param for SSR hydration consistency
  const [currentLocale, setCurrentLocale] = useState<SupportedLocale>(() => {
    const supported: SupportedLocale[] = ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu'];
    return supported.includes(initialLocale as SupportedLocale) ? (initialLocale as SupportedLocale) : 'en';
  });

  const t = (key: string, params?: Record<string, string | number>): string => {
    const dict = DICTIONARIES[currentLocale] || DICTIONARIES.en;
    let str = dict[key] || DICTIONARIES.en[key] || key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        str = str.replace(new RegExp(`{{${k}}}`, 'g'), String(v));
      });
    }
    return str;
  };

  const handleLanguageChange = (locale: SupportedLocale) => {
    setCurrentLocale(locale);
    if (typeof window !== 'undefined') {
      localStorage.setItem('naamakaran_combiner_lang', locale);
    }
  };

  // Form state
  const [fatherName, setFatherName] = useState('Rahul');
  const [motherName, setMotherName] = useState('Priya');

  // Filter state
  const [genderFilter, setGenderFilter] = useState<'all' | 'boy' | 'girl' | 'unisex'>('all');
  const [originFilter, setOriginFilter] = useState<string>('all');
  const [letterFilter, setLetterFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyVerified, setOnlyVerified] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'score' | 'balance' | 'alpha' | 'length'>('score');

  // View state
  const [activeTab, setActiveTab] = useState<'all' | 'saved'>('all');
  const [visibleCount, setVisibleCount] = useState<number>(24);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Local storage favorites state
  const [savedNames, setSavedNames] = useState<CombinedNameResult[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('naamakaran_blender_saved');
      if (stored) {
        setSavedNames(JSON.parse(stored));
      }
    } catch {
      // Ignore localStorage parse errors
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Blending calculation
  const allResults = useMemo(() => {
    return combineParentsNames(fatherName, motherName, currentLocale);
  }, [fatherName, motherName, currentLocale]);

  // Filtering & sorting
  const filteredResults = useMemo(() => {
    let list = [...allResults];

    if (genderFilter !== 'all') {
      list = list.filter(item => item.gender === genderFilter || item.gender === 'unisex');
    }

    if (originFilter !== 'all') {
      list = list.filter(item => item.origin.toLowerCase().includes(originFilter.toLowerCase()));
    }

    if (letterFilter !== 'All') {
      list = list.filter(item => item.name.toUpperCase().startsWith(letterFilter.toUpperCase()));
    }

    if (onlyVerified) {
      list = list.filter(item => item.isVerified);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(item =>
        item.name.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.devanagari.toLowerCase().includes(q) ||
        item.nativeScript.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'score') {
      list.sort((a, b) => b.score - a.score);
    } else if (sortBy === 'balance') {
      list.sort((a, b) => {
        const balA = Math.abs(a.fatherContributionPercent - a.motherContributionPercent);
        const balB = Math.abs(b.fatherContributionPercent - b.motherContributionPercent);
        return balA - balB;
      });
    } else if (sortBy === 'alpha') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'length') {
      list.sort((a, b) => a.name.length - b.name.length);
    }

    return list;
  }, [allResults, genderFilter, originFilter, letterFilter, onlyVerified, searchQuery, sortBy]);

  const displayedResults = useMemo(() => {
    return filteredResults.slice(0, visibleCount);
  }, [filteredResults, visibleCount]);

  // Quick preset apply
  const applyPreset = (dad: string, mom: string) => {
    startTransition(() => {
      setFatherName(dad);
      setMotherName(mom);
      setVisibleCount(24);
    });
  };

  // Swap parents
  const handleSwap = () => {
    const temp = fatherName;
    setFatherName(motherName);
    setMotherName(temp);
  };

  // Favorites toggle
  const toggleFavorite = (item: CombinedNameResult) => {
    const isSaved = savedNames.some(s => s.name.toLowerCase() === item.name.toLowerCase()) || isShortlisted(item.id);
    let updated: CombinedNameResult[];
    if (isSaved) {
      updated = savedNames.filter(s => s.name.toLowerCase() !== item.name.toLowerCase() && s.id !== item.id);
      removeFromShortlist(item.id);
      showToast(`Removed "${item.name}" from saved list`);
    } else {
      updated = [item, ...savedNames];
      addToShortlist({
        id: item.id,
        name_latin: item.name,
        name_native: item.nativeScript || item.devanagari || item.name,
        meaning: item.meaning,
        gender: item.gender === 'boy' ? 'Boy' : item.gender === 'girl' ? 'Girl' : 'Unisex',
        rashi: 'mesha',
        classification: item.isVerified ? 'Modern' : 'Traditional',
        chaldean_destiny: item.numerology.number,
      });
      showToast(`Saved "${item.name}" to favorites ❤️`);
    }
    setSavedNames(updated);
    try {
      localStorage.setItem('naamakaran_blender_saved', JSON.stringify(updated));
    } catch {
      // Ignore quota errors
    }
  };

  // Copy name to clipboard
  const copyToClipboard = (item: CombinedNameResult) => {
    const text = `${item.name} (${item.nativeScript || item.devanagari}) - ${item.meaning} [${item.gender.toUpperCase()} | Origin: ${item.origin}] • Blended from ${fatherName} + ${motherName} via naamakaran.com`;
    navigator.clipboard.writeText(text);
    showToast(t('copiedToast', { name: item.name }));
  };

  // Share via WhatsApp
  const shareWhatsApp = (item: CombinedNameResult) => {
    const text = `✨ *${item.name}* (${item.nativeScript || item.devanagari})\n📖 *Meaning:* ${item.meaning}\n🧬 *Origin:* ${item.origin} (${item.fatherContributionPercent}% ${fatherName} + ${item.motherContributionPercent}% ${motherName})\n🔮 *Destiny Number:* ${item.numerology.number}\n\nWe found this baby name combining our names on Naamkaran: https://naamakaran.com/en/combine-parents-names`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  // Text-to-Speech audio pronunciation
  const speakName = (name: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(name);
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Print shortlist
  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 font-outfit">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-[#3d0c02] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-sm font-bold border border-orange-400 animate-bounce"
        >
          <span>✨</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header & Language Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-orange-200/80">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-100 via-amber-50 to-rose-100 border border-orange-300/80 px-3.5 py-1.5 rounded-full text-xs font-bold text-[#9e3c00] shadow-xs">
          <span>{t('badge')}</span>
        </div>

        {/* Multilingual Selector */}
        <div className="flex items-center gap-1.5 bg-white/90 p-1.5 rounded-2xl border border-orange-200 shadow-sm flex-wrap">
          <span className="text-xs font-bold text-stone-600 px-2 flex items-center gap-1">
            🌐 <span>Language:</span>
          </span>
          {LANGUAGE_OPTIONS.map((lang) => {
            const isActive = currentLocale === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={`text-xs font-bold px-2.5 py-1 rounded-xl transition-all duration-200 border-none cursor-pointer flex items-center gap-1 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#c84300] to-[#9e3500] text-white shadow-xs'
                    : 'bg-stone-50 hover:bg-orange-100 text-[#5a2200]'
                }`}
                title={lang.name}
              >
                <span>{lang.flag}</span>
                <span>{lang.nativeName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Title & Tagline */}
      <div className="text-center mb-8 relative">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#3d0c02] tracking-tight mb-3">
          {t('title')}
        </h1>
        <p className="text-base sm:text-lg text-[#5a2200] max-w-2xl mx-auto leading-relaxed">
          {t('subtitle')}
        </p>

        {/* Quick Example Chips */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-stone-500 font-semibold mr-1">{t('quickExamples')}</span>
          {PRESETS.map((preset) => (
            <button
              key={`${preset.dad}-${preset.mom}`}
              onClick={() => applyPreset(preset.dad, preset.mom)}
              className="bg-white/90 hover:bg-orange-50 text-[#5a2200] hover:text-[#9e3c00] border border-orange-200 hover:border-orange-400 font-semibold px-3 py-1.5 rounded-full transition-all duration-200 shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <span>{preset.dad} + {preset.mom}</span>
              <span className="text-[10px] bg-orange-100 text-[#9e3c00] px-1.5 py-0.2 rounded-full font-bold">
                {preset.tag}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Dual Parent Input Card */}
      <section
        aria-label="Parent Name Input Form"
        className="bg-gradient-to-br from-white via-orange-50/40 to-amber-50/50 rounded-3xl p-5 sm:p-8 border-2 border-orange-200/90 shadow-xl mb-8 relative overflow-hidden backdrop-blur-md"
      >
        <div className="absolute -top-16 -left-16 w-48 h-48 bg-sky-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-rose-200/40 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
          {/* Father Input */}
          <div className="md:col-span-5 bg-white/95 rounded-2xl p-4 sm:p-5 border-2 border-sky-200 shadow-sm hover:border-sky-400 transition-all">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="father-name-input" className="text-xs font-bold text-sky-900 uppercase tracking-wider flex items-center gap-1.5">
                <span className="text-lg">👨</span> {t('fatherLabel')}
              </label>
              <span className="text-[11px] font-semibold text-sky-800 bg-sky-50 px-2 py-0.5 rounded-full">
                {t('fatherOriginBadge')}
              </span>
            </div>
            <div className="relative">
              <input
                id="father-name-input"
                type="text"
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                placeholder={t('fatherPlaceholder')}
                className="w-full text-lg sm:text-xl font-extrabold text-[#3d0c02] placeholder:text-stone-500 bg-transparent outline-none py-1 pr-9 border-b-2 border-sky-100 focus:border-sky-600 transition-colors"
                maxLength={25}
              />
              {fatherName && (
                <button
                  type="button"
                  onClick={() => setFatherName('')}
                  className="absolute right-0 top-0.5 min-w-[28px] min-h-[28px] inline-flex items-center justify-center text-stone-600 hover:text-stone-800 font-bold p-1.5 text-sm bg-transparent border-none cursor-pointer"
                  title={t('clearTitle')}
                  aria-label="Clear father's name"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Swap Button */}
          <div className="md:col-span-1 flex justify-center py-1">
            <button
              type="button"
              onClick={handleSwap}
              className="bg-white hover:bg-orange-50 border-2 border-orange-300 hover:border-orange-500 text-[#9e3c00] hover:text-[#5a2200] w-12 h-12 rounded-full flex items-center justify-center shadow-md hover:shadow-lg hover:rotate-180 transition-all duration-300 cursor-pointer"
              title={t('swapTitle')}
              aria-label="Swap Father and Mother names"
            >
              <span className="text-xl">⇄</span>
            </button>
          </div>

          {/* Mother Input */}
          <div className="md:col-span-5 bg-white/95 rounded-2xl p-4 sm:p-5 border-2 border-rose-200 shadow-sm hover:border-rose-400 transition-all">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="mother-name-input" className="text-xs font-bold text-rose-900 uppercase tracking-wider flex items-center gap-1.5">
                <span className="text-lg">👩</span> {t('motherLabel')}
              </label>
              <span className="text-[11px] font-semibold text-rose-800 bg-rose-50 px-2 py-0.5 rounded-full">
                {t('motherOriginBadge')}
              </span>
            </div>
            <div className="relative">
              <input
                id="mother-name-input"
                type="text"
                value={motherName}
                onChange={(e) => setMotherName(e.target.value)}
                placeholder={t('motherPlaceholder')}
                className="w-full text-lg sm:text-xl font-extrabold text-[#3d0c02] placeholder:text-stone-500 bg-transparent outline-none py-1 pr-9 border-b-2 border-rose-100 focus:border-rose-600 transition-colors"
                maxLength={25}
              />
              {motherName && (
                <button
                  type="button"
                  onClick={() => setMotherName('')}
                  className="absolute right-0 top-0.5 min-w-[28px] min-h-[28px] inline-flex items-center justify-center text-stone-600 hover:text-stone-800 font-bold p-1.5 text-sm bg-transparent border-none cursor-pointer"
                  title={t('clearTitle')}
                  aria-label="Clear mother's name"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live Status Bar */}
        <div className="mt-5 pt-4 border-t border-orange-200/70 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-[#5a2200]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              {t('blendingStatus')}{' '}
              <strong className="text-sky-700">{fatherName || '...'}</strong> {t('and')}{' '}
              <strong className="text-rose-700">{motherName || '...'}</strong>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-stone-500">
              {t('generatedCount', { count: filteredResults.length })}
            </span>
          </div>
        </div>
      </section>

      {/* Section H2 before result cards to preserve clean h1 -> h2 -> h3 hierarchy */}
      <h2 className="text-xl sm:text-2xl font-extrabold text-[#3d0c02] mb-3">
        Combined Baby Name Results
      </h2>

      {/* Tabs: All Results vs Saved Shortlist */}
      <div className="flex items-center justify-between border-b border-orange-200 mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('all')}
            className={`pb-3 font-extrabold text-sm sm:text-base border-b-2 transition-all cursor-pointer bg-transparent border-none ${
              activeTab === 'all'
                ? 'border-[#9e3c00] text-[#9e3c00]'
                : 'border-transparent text-stone-600 hover:text-stone-800'
            }`}
          >
            {t('allBlendedTab', { count: filteredResults.length })}
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`pb-3 font-extrabold text-sm sm:text-base border-b-2 transition-all cursor-pointer bg-transparent border-none flex items-center gap-1.5 ${
              activeTab === 'saved'
                ? 'border-[#9e3c00] text-[#9e3c00]'
                : 'border-transparent text-stone-600 hover:text-stone-800'
            }`}
          >
            {t('savedBlendsTab', { count: savedNames.length })}
          </button>
        </div>

        {activeTab === 'saved' && savedNames.length > 0 && (
          <button
            onClick={handlePrint}
            className="mb-2 text-xs font-bold bg-white hover:bg-orange-50 text-[#9e3c00] border border-orange-300 rounded-xl px-3 py-1.5 shadow-xs cursor-pointer flex items-center gap-1"
          >
            {t('printSavedList')}
          </button>
        )}
      </div>

      {activeTab === 'all' ? (
        <div>
          {/* Filters Bar */}
          <div className="bg-white/90 rounded-2xl p-4 sm:p-5 border border-orange-200/90 shadow-sm mb-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Gender Chips */}
              <div className="flex items-center gap-1.5 bg-orange-50/80 p-1 rounded-xl border border-orange-200/60">
                {(['all', 'boy', 'girl', 'unisex'] as const).map((gender) => {
                  const isActive = genderFilter === gender;
                  return (
                    <button
                      key={gender}
                      onClick={() => setGenderFilter(gender)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border-none ${
                        isActive
                          ? 'bg-white text-[#9e3c00] shadow-xs'
                          : 'text-stone-700 hover:text-[#9e3c00] bg-transparent'
                      }`}
                    >
                      {gender === 'all' && t('genderAll')}
                      {gender === 'boy' && t('genderBoy')}
                      {gender === 'girl' && t('genderGirl')}
                      {gender === 'unisex' && t('genderUnisex')}
                    </button>
                  );
                })}
              </div>

              {/* Verified Meaning Checkbox */}
              <label htmlFor="combine-verified-checkbox" className="flex items-center gap-2 text-xs font-bold text-[#5a2200] cursor-pointer select-none bg-amber-50/60 px-3 py-2 rounded-xl border border-amber-200 hover:bg-amber-100/60 transition-colors">
                <input
                  id="combine-verified-checkbox"
                  type="checkbox"
                  checked={onlyVerified}
                  onChange={(e) => setOnlyVerified(e.target.checked)}
                  className="rounded text-[#9e3c00] focus:ring-orange-400 h-4 w-4 accent-[#9e3c00]"
                />
                <span>{t('onlyVerified')}</span>
              </label>
            </div>

            {/* Dropdowns & Search */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Origin Dropdown */}
              <div>
                <label htmlFor="combine-origin-select" className="block text-[11px] font-bold uppercase text-stone-600 mb-1">
                  {t('originLabel')}
                </label>
                <select
                  id="combine-origin-select"
                  value={originFilter}
                  onChange={(e) => setOriginFilter(e.target.value)}
                  className="w-full text-xs font-bold text-[#3d0c02] bg-stone-50 border border-orange-200 rounded-xl p-2.5 outline-none focus:border-orange-400 cursor-pointer"
                >
                  <option value="all">All Cultures &amp; Origins</option>
                  <option value="Hindu">🕉️ Hindu / Vedic</option>
                  <option value="Sanskrit">📜 Sanskrit Classic</option>
                  <option value="Muslim">🌙 Muslim / Arabic</option>
                  <option value="Sikh">☬ Sikh / Punjabi</option>
                  <option value="Christian">✝️ Christian / Global</option>
                  <option value="Modern">✨ Modern / Universal</option>
                </select>
              </div>

              {/* Sort Dropdown */}
              <div>
                <label htmlFor="combine-sort-select" className="block text-[11px] font-bold uppercase text-stone-600 mb-1">
                  {t('sortLabel')}
                </label>
                <select
                  id="combine-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full text-xs font-bold text-[#3d0c02] bg-stone-50 border border-orange-200 rounded-xl p-2.5 outline-none focus:border-orange-400 cursor-pointer"
                >
                  <option value="score">{t('sortScore')}</option>
                  <option value="balance">{t('sortBalance')}</option>
                  <option value="alpha">{t('sortAlpha')}</option>
                  <option value="length">{t('sortLength')}</option>
                </select>
              </div>

              {/* Live Search Input */}
              <div>
                <label htmlFor="combine-search-input" className="block text-[11px] font-bold uppercase text-stone-600 mb-1">
                  {t('searchLabel')}
                </label>
                <div className="relative">
                  <input
                    id="combine-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('searchPlaceholder')}
                    className="w-full text-xs font-semibold text-[#3d0c02] bg-stone-50 border border-orange-200 rounded-xl p-2.5 pl-8 outline-none focus:border-orange-400 placeholder:text-stone-500"
                  />
                  <span className="absolute left-2.5 top-2.5 text-stone-500 text-xs" aria-hidden="true">🔍</span>
                </div>
              </div>
            </div>

            {/* Starting Letter Filter */}
            <div>
              <div className="text-[11px] font-bold uppercase text-stone-500 mb-1.5 flex items-center justify-between">
                <span>{t('preferredLetter')}</span>
                {letterFilter !== 'All' && (
                  <button
                    onClick={() => setLetterFilter('All')}
                    className="text-[#cc5200] hover:underline text-[10px] font-bold bg-transparent border-none cursor-pointer"
                  >
                    {t('resetLetter')}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                {ALPHABET.map((ltr) => {
                  const isActive = letterFilter === ltr;
                  return (
                    <button
                      key={ltr}
                      onClick={() => setLetterFilter(ltr)}
                      className={`text-xs font-bold h-7 min-w-[28px] px-1.5 rounded-lg transition-all cursor-pointer border-none ${
                        isActive
                          ? 'bg-[#9e3c00] text-white shadow-xs'
                          : 'bg-stone-100 hover:bg-orange-100 text-[#5a2200]'
                      }`}
                    >
                      {ltr}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Results Grid */}
          {displayedResults.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedResults.map((item) => {
                const isFav = savedNames.some(s => s.name.toLowerCase() === item.name.toLowerCase()) || isShortlisted(item.id);
                return (
                  <div
                    key={item.id}
                    className="bg-white/95 rounded-2xl p-5 border border-orange-200/90 shadow-sm hover:shadow-xl hover:border-orange-400 transition-all duration-300 flex flex-col justify-between relative group"
                  >
                    {/* Top Row: Name, Native Script, Pronunciation & Heart */}
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <h3 className="text-2xl font-extrabold text-[#3d0c02] tracking-tight group-hover:text-[#9e3c00] transition-colors">
                              {item.name}
                            </h3>
                            <span className="text-base font-bold text-[#9e3c00]">
                              {item.nativeScript || item.devanagari}
                            </span>
                          </div>
                          {item.pronunciation && (
                            <div className="flex items-center gap-1.5 text-xs text-stone-500 mt-0.5">
                              <span>🗣️ {item.pronunciation}</span>
                              <button
                                onClick={() => speakName(item.name)}
                                className="p-1 rounded-full text-xs transition-colors bg-transparent border-none cursor-pointer text-stone-400 hover:text-stone-700"
                                title={t('listenPronunciation')}
                                aria-label="Listen to pronunciation"
                              >
                                🔊
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Favorite Button */}
                        <button
                          onClick={() => toggleFavorite(item)}
                          className={`p-2 rounded-full transition-transform active:scale-90 bg-transparent border-none cursor-pointer text-lg ${
                            isFav ? 'text-rose-500' : 'text-stone-300 hover:text-rose-400'
                          }`}
                          title={isFav ? t('removeFavorite') : t('saveFavorite')}
                          aria-label="Save to favorites"
                        >
                          {isFav ? '❤️' : '🤍'}
                        </button>
                      </div>

                      {/* Letter-by-Letter Visualizer */}
                      <div className="my-3 bg-stone-50/80 p-2.5 rounded-xl border border-stone-200/60">
                        <div className="flex items-center justify-between text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                          <span>{t('letterBreakdown')}</span>
                          <span>
                            {t('dadContribution', { percent: item.fatherContributionPercent })} •{' '}
                            {t('momContribution', { percent: item.motherContributionPercent })}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          {item.letters.map((ltr, idx) => {
                            let badgeStyle = 'bg-stone-200 text-stone-700 border-stone-300';
                            if (ltr.source === 'father') {
                              badgeStyle = 'bg-sky-100 text-sky-900 border-sky-300 font-extrabold';
                            } else if (ltr.source === 'mother') {
                              badgeStyle = 'bg-rose-100 text-rose-900 border-rose-300 font-extrabold';
                            } else if (ltr.source === 'both') {
                              badgeStyle = 'bg-amber-100 text-amber-900 border-amber-300 font-extrabold';
                            }

                            return (
                              <span
                                key={idx}
                                title={ltr.tooltip}
                                className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs border uppercase cursor-help shadow-2xs ${badgeStyle}`}
                              >
                                {ltr.char}
                              </span>
                            );
                          })}
                        </div>

                        {/* Dual-Tone Contribution Progress Bar */}
                        <div className="w-full bg-stone-200 rounded-full h-1.5 mt-2.5 flex overflow-hidden">
                          <div
                            className="bg-sky-500 h-full transition-all duration-500"
                            style={{ width: `${item.fatherContributionPercent}%` }}
                            title={`Father: ${item.fatherContributionPercent}%`}
                          />
                          <div
                            className="bg-rose-500 h-full transition-all duration-500"
                            style={{ width: `${item.motherContributionPercent}%` }}
                            title={`Mother: ${item.motherContributionPercent}%`}
                          />
                        </div>
                      </div>

                      {/* Badges: Gender, Origin, Numerology, Verified */}
                      <div className="flex flex-wrap gap-1.5 my-2">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                            item.gender === 'boy'
                              ? 'bg-sky-100 text-sky-800 border-sky-200'
                              : item.gender === 'girl'
                              ? 'bg-rose-100 text-rose-800 border-rose-200'
                              : 'bg-amber-100 text-amber-800 border-amber-200'
                          }`}
                        >
                          {item.gender === 'boy' ? '👦 Boy' : item.gender === 'girl' ? '👧 Girl' : '✨ Unisex'}
                        </span>

                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-[#9e3c00] border border-orange-200">
                          {item.origin}
                        </span>

                        {item.isVerified && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-0.5">
                            {t('verifiedBadge')}
                          </span>
                        )}

                        <span
                          className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200"
                          title={`Chaldean Destiny: ${item.numerology.meaning}`}
                        >
                          {t('destinyBadge', { num: item.numerology.number })}
                        </span>
                      </div>

                      {/* Meaning Text */}
                      <p className="text-xs text-[#5a2200] leading-relaxed my-2 line-clamp-3">
                        {item.meaning}
                      </p>
                    </div>

                    {/* Bottom Action Buttons */}
                    <div className="mt-3 pt-3 border-t border-orange-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => copyToClipboard(item)}
                          className="text-xs font-semibold text-stone-600 hover:text-[#cc5200] bg-stone-50 hover:bg-orange-50 border border-stone-200 hover:border-orange-300 rounded-lg px-2.5 py-1.5 transition-all flex items-center gap-1 cursor-pointer"
                          title="Copy Name & Meaning"
                        >
                          {t('copyBtn')}
                        </button>
                        <button
                          onClick={() => {
                            if (navigator.share) {
                              navigator.share({
                                title: `${item.name} - Baby Name`,
                                text: `${item.name} (${item.nativeScript || item.devanagari}): ${item.meaning}`,
                                url: window.location.href,
                              });
                            } else {
                              copyToClipboard(item);
                            }
                          }}
                          className="text-xs font-semibold text-stone-600 hover:text-sky-700 bg-stone-50 hover:bg-sky-50 border border-stone-200 hover:border-sky-300 rounded-lg px-2 py-1.5 transition-all cursor-pointer"
                          title={t('shareBtn')}
                        >
                          🔗
                        </button>
                      </div>

                      <button
                        onClick={() => shareWhatsApp(item)}
                        className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg px-3 py-1.5 transition-all flex items-center gap-1 cursor-pointer"
                        title="Share via WhatsApp"
                      >
                        <span>{t('whatsAppBtn')}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-white/80 rounded-3xl border border-orange-200 p-8 shadow-sm">
              <span className="text-5xl">🔍</span>
              <h3 className="text-xl font-extrabold text-[#3d0c02] mt-3">
                {t('noResultsTitle')}
              </h3>
              <p className="text-sm text-[#5a2200] mt-1 max-w-md mx-auto">
                {t('noResultsDesc')}
              </p>
              <button
                onClick={() => {
                  setGenderFilter('all');
                  setOriginFilter('all');
                  setLetterFilter('All');
                  setSearchQuery('');
                  setOnlyVerified(false);
                }}
                className="mt-4 bg-[#ff5e00] text-white font-bold text-xs px-5 py-2.5 rounded-full hover:bg-orange-600 transition-all border-none cursor-pointer"
              >
                {t('resetFilters')}
              </button>
            </div>
          )}

          {/* Load More Button */}
          {visibleCount < filteredResults.length && (
            <div className="mt-8 text-center">
              <button
                onClick={() => setVisibleCount((prev) => prev + 24)}
                className="bg-white hover:bg-orange-50 text-[#cc5200] hover:text-[#ff5e00] border-2 border-orange-300 hover:border-orange-400 font-extrabold text-sm px-6 py-3 rounded-full transition-all shadow-sm hover:shadow-md cursor-pointer"
              >
                {t('loadMore', { count: filteredResults.length - visibleCount })}
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Saved Shortlist View */
        <div>
          {savedNames.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedNames.map((item) => (
                <div
                  key={item.id}
                  className="bg-white/95 rounded-2xl p-5 border border-orange-200/90 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <h3 className="text-2xl font-extrabold text-[#3d0c02]">{item.name}</h3>
                          <span className="text-base font-bold text-[#ff9933]">{item.nativeScript || item.devanagari}</span>
                        </div>
                        {item.pronunciation && (
                          <div className="text-xs text-stone-500 mt-0.5">🗣️ {item.pronunciation}</div>
                        )}
                      </div>
                      <button
                        onClick={() => toggleFavorite(item)}
                        className="p-2 rounded-full bg-transparent border-none cursor-pointer text-lg text-rose-500"
                        title={t('removeFavorite')}
                      >
                        ❤️
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 my-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                        {item.gender.toUpperCase()}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-[#cc5200] border border-orange-200">
                        {item.origin}
                      </span>
                    </div>

                    <p className="text-xs text-[#5a2200] my-2">{item.meaning}</p>
                  </div>

                  <div className="mt-3 pt-3 border-t border-orange-100 flex items-center justify-between">
                    <button
                      onClick={() => copyToClipboard(item)}
                      className="text-xs font-semibold text-stone-600 hover:text-[#cc5200] bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1.5 cursor-pointer"
                    >
                      {t('copyBtn')}
                    </button>
                    <button
                      onClick={() => shareWhatsApp(item)}
                      className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-300 rounded-lg px-3 py-1.5 cursor-pointer"
                    >
                      {t('whatsAppBtn')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white/80 rounded-3xl border border-orange-200 p-8 shadow-sm">
              <span className="text-5xl">❤️</span>
              <h3 className="text-xl font-extrabold text-[#3d0c02] mt-3">{t('noSavedTitle')}</h3>
              <p className="text-sm text-[#5a2200] mt-1 max-w-md mx-auto">{t('noSavedDesc')}</p>
              <button
                onClick={() => setActiveTab('all')}
                className="mt-4 bg-[#ff5e00] text-white font-bold text-xs px-5 py-2.5 rounded-full hover:bg-orange-600 transition-all border-none cursor-pointer"
              >
                {t('browseNames')}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Comprehensive Programmatic & Educational Guide Section */}
      <section className="mt-16 bg-white/95 rounded-3xl p-6 sm:p-10 border border-orange-200/90 shadow-sm space-y-12">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase text-[#9e3c00] tracking-wider bg-orange-50 px-3.5 py-1.5 rounded-full border border-orange-200">
            {t('guideTag')}
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#3d0c02] mt-3">
            {t('guideTitle')}
          </h2>
          <p className="text-sm sm:text-base text-[#5a2200] mt-2 leading-relaxed">
            {t('guideSubtitle')}
          </p>
        </div>

        {/* 3 Core Pillar Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-orange-50/60 rounded-2xl p-6 border border-orange-200/70 shadow-xs hover:border-orange-300 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#9e3c00] text-white flex items-center justify-center font-black text-xl mb-4 shadow-sm">
              1
            </div>
            <h3 className="font-extrabold text-lg text-[#3d0c02] mb-2">
              {t('feature1Title')}
            </h3>
            <p className="text-xs sm:text-sm text-[#5a2200] leading-relaxed">
              {t('feature1Desc')}
            </p>
          </div>

          <div className="bg-orange-50/60 rounded-2xl p-6 border border-orange-200/70 shadow-xs hover:border-orange-300 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-rose-700 text-white flex items-center justify-center font-black text-xl mb-4 shadow-sm">
              2
            </div>
            <h3 className="font-extrabold text-lg text-[#3d0c02] mb-2">
              {t('feature2Title')}
            </h3>
            <p className="text-xs sm:text-sm text-[#5a2200] leading-relaxed">
              {t('feature2Desc')}
            </p>
          </div>

          <div className="bg-orange-50/60 rounded-2xl p-6 border border-orange-200/70 shadow-xs hover:border-orange-300 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-amber-800 text-white flex items-center justify-center font-black text-xl mb-4 shadow-sm">
              3
            </div>
            <h3 className="font-extrabold text-lg text-[#3d0c02] mb-2">
              {t('feature3Title')}
            </h3>
            <p className="text-xs sm:text-sm text-[#5a2200] leading-relaxed">
              {t('feature3Desc')}
            </p>
          </div>
        </div>

        {/* Detailed Programmatic Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-orange-100">
          <div className="space-y-4">
            <h3 className="text-xl font-extrabold text-[#3d0c02] flex items-center gap-2">
              <span>🧬</span> How the Parent Name Combiner Engine Works
            </h3>
            <p className="text-xs sm:text-sm text-[#5a2200] leading-relaxed">
              Our <strong>baby name generator using parents&apos; names</strong> splits parental names into phonemic segments (prefixes, onset syllables, vowels, and suffixes). By checking consonant-vowel transitions (*Sandhi*) against our Sanskrit and Indian lexicon, the engine forms structured portmanteau blends rather than random letter anagrams.
            </p>
            <p className="text-xs sm:text-sm text-[#5a2200] leading-relaxed">
              Matches are looked up against our curated dictionary of Indian and global names so you can inspect documented meanings, gender labels, parent letter-contribution percentages, and Chaldean digit totals.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-extrabold text-[#3d0c02] flex items-center gap-2">
              <span>👦👧</span> Mixing Names for Baby Boy & Baby Girl
            </h3>
            <p className="text-xs sm:text-sm text-[#5a2200] leading-relaxed">
              When you <strong>mix mother and father names for baby boy</strong> results, the tool highlights classical and modern roots (such as *Reyansh*, *Rohansh*, or *Aarav*) alongside their letter overlap.
            </p>
            <p className="text-xs sm:text-sm text-[#5a2200] leading-relaxed">
              For parents wanting to <strong>mix mother and father names for baby girl</strong> profiles, filters surface names with traditional feminine endings such as <em>-a</em>, <em>-ya</em>, <em>-ika</em>, and <em>-ini</em> (such as *Roniya*, *Anvika*, or *Kashvi*).
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-extrabold text-[#3d0c02] flex items-center gap-2">
              <span>🕉️</span> Traditional Hindu & Indian Naamkaran Strategies
            </h3>
            <p className="text-xs sm:text-sm text-[#5a2200] leading-relaxed">
              In traditional Namkaran Sanskar custom, families often look for blended names that retain a preferred Nakshatra starting syllable alongside clear meaning:
            </p>
            <ul className="text-xs sm:text-sm text-[#5a2200] space-y-1.5 list-disc pl-5">
              <li><strong>Nakshatra Filtering:</strong> Filter results by the first letter suggested by your child&apos;s Moon Sign (*Namaakshara*).</li>
              <li><strong>Meaning Inspection:</strong> Review dictionary-referenced Sanskrit meanings before adding candidates to your shortlist.</li>
              <li><strong>Phonetic Balance:</strong> Compare blended options with native Devanagari or regional scripts for family legibility.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-extrabold text-[#3d0c02] flex items-center gap-2">
              <span>💍</span> Husband and Wife Name Blending for Couples
            </h3>
            <p className="text-xs sm:text-sm text-[#5a2200] leading-relaxed">
              Looking to <strong>mix name for couple</strong> monikers, joint wedding hashtags (e.g. #VirUshka, #DeepVeer), home nameplates, or baby ideas? Our combiner groups father-first and mother-first blends with syllable overlap percentages in one click.
            </p>
          </div>
        </div>

        {/* Real-World Case Studies Data Table */}
        <div className="pt-6 border-t border-orange-100">
          <div className="mb-4">
            <h3 className="text-lg sm:text-xl font-extrabold text-[#3d0c02] flex items-center gap-2">
              <span>📊</span> Example Parent Name Blend Breakdown
            </h3>
            <p className="text-xs text-[#5a2200] mt-1">
              Explore how phonetic fragments extract prefixes and suffixes from parent names to form combined baby names:
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-orange-200 shadow-xs">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-gradient-to-r from-orange-100 via-amber-100 to-rose-100 text-[#3d0c02] font-extrabold">
                <tr>
                  <th className="p-3 sm:p-3.5 border-b border-orange-200">Father Name</th>
                  <th className="p-3 sm:p-3.5 border-b border-orange-200">Mother Name</th>
                  <th className="p-3 sm:p-3.5 border-b border-orange-200">Gender</th>
                  <th className="p-3 sm:p-3.5 border-b border-orange-200">Combined Output</th>
                  <th className="p-3 sm:p-3.5 border-b border-orange-200">Blend Technique</th>
                  <th className="p-3 sm:p-3.5 border-b border-orange-200">Meaning & Cultural Root</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100 bg-white">
                <tr className="hover:bg-orange-50/40 transition-colors">
                  <td className="p-3 font-bold text-sky-800">Rohan</td>
                  <td className="p-3 font-bold text-rose-800">Ananya</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800">Boy</span></td>
                  <td className="p-3 font-extrabold text-[#3d0c02]">Rohansh (रोहांश)</td>
                  <td className="p-3 text-stone-600">Prefix (Ro-) + Suffix (-ansh)</td>
                  <td className="p-3 text-stone-700 font-medium">Ray of Divine Sun; Part of Lord Vishnu</td>
                </tr>
                <tr className="hover:bg-orange-50/40 transition-colors">
                  <td className="p-3 font-bold text-sky-800">Rohan</td>
                  <td className="p-3 font-bold text-rose-800">Ananya</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">Girl</span></td>
                  <td className="p-3 font-extrabold text-[#3d0c02]">Roniya (रोनिया)</td>
                  <td className="p-3 text-stone-600">Prefix (Ro-) + Interfix (-ni-) + (-ya)</td>
                  <td className="p-3 text-stone-700 font-medium">Sacred Chant; Joyful Light & Grace</td>
                </tr>
                <tr className="hover:bg-orange-50/40 transition-colors">
                  <td className="p-3 font-bold text-sky-800">Vikram</td>
                  <td className="p-3 font-bold text-rose-800">Pooja</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800">Boy</span></td>
                  <td className="p-3 font-extrabold text-[#3d0c02]">Vipul (विपुल)</td>
                  <td className="p-3 text-stone-600">Prefix (Vi-) + Vowel Shift + (-pul)</td>
                  <td className="p-3 text-stone-700 font-medium">Abundant; Expansive; Heroic Strength</td>
                </tr>
                <tr className="hover:bg-orange-50/40 transition-colors">
                  <td className="p-3 font-bold text-sky-800">Aditya</td>
                  <td className="p-3 font-bold text-rose-800">Sneha</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">Girl</span></td>
                  <td className="p-3 font-extrabold text-[#3d0c02]">Aadrika (आद्रिका)</td>
                  <td className="p-3 text-stone-600">Prefix (Aad-) + Suffix (-rika)</td>
                  <td className="p-3 text-stone-700 font-medium">Celestial Mountain; Strong & Grounded</td>
                </tr>
                <tr className="hover:bg-orange-50/40 transition-colors">
                  <td className="p-3 font-bold text-sky-800">Kabir</td>
                  <td className="p-3 font-bold text-rose-800">Tara</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900">Couple</span></td>
                  <td className="p-3 font-extrabold text-[#3d0c02]">Kavira (कवीरा)</td>
                  <td className="p-3 text-stone-600">Blend (Kabir + Tara)</td>
                  <td className="p-3 text-stone-700 font-medium">Poetic Soul; Bright as a Guiding Star</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Multilingual FAQ Accordion for Google Rich Snippets & Voice Search */}
      <section className="mt-12 bg-gradient-to-br from-white via-orange-50/30 to-amber-50/30 rounded-3xl p-6 sm:p-10 border border-orange-200/90 shadow-sm">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold uppercase text-[#ff5e00] tracking-wider bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
            Instant Answers
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#3d0c02] mt-3">
            {t('faqsTitle')}
          </h2>
        </div>

        <div className="space-y-4 max-w-3xl mx-auto">
          {[
            {
              q: 'How do I mix mother and father names for a baby boy?',
              a: 'To mix mother and father names for a baby boy, enter both names into the Naamakaran generator, select the Baby Boy filter, and click generate. The tool automatically combines prefixes, suffixes, and shared consonants to produce meaningful Hindu, Sanskrit, and modern Indian names such as combining Rahul and Priya to form Riyan or Prahul.',
            },
            {
              q: "Can I generate Hindu baby names using both parents' names?",
              a: "Yes. You can blend parents' names while filtering for Hindu and Sanskrit entries curated in our local lexicon, alongside optional Nakshatra initial-letter filtering.",
            },
            {
              q: 'What is a husband and wife name combination called?',
              a: 'A husband and wife name combination is linguistically called a portmanteau or name blend. In wedding planning and social media, it is commonly referred to as a couple moniker or ship name.',
            },
            {
              q: 'How does Naamakaran calculate the parent contribution percentage?',
              a: "Naamakaran calculates letter contribution by measuring the character overlap and prefix/suffix segment count derived from each parent's input.",
            },
            {
              q: 'Is the Naamakaran baby name mixer free to use?',
              a: 'Yes, the parent name combiner on naamakaran.com is free with no registration required. It runs locally in your browser and includes Devanagari script previews and WhatsApp sharing.',
            },
          ].map((faq, index) => (
            <details
              key={index}
              className="group bg-white/95 rounded-2xl border border-orange-200 p-4 sm:p-5 transition-all duration-200 open:shadow-md"
            >
              <summary className="font-bold text-sm sm:text-base text-[#3d0c02] cursor-pointer flex items-center justify-between list-none">
                <h3 className="m-0 font-bold text-sm sm:text-base text-[#3d0c02]">{faq.q}</h3>
                <span className="text-[#9e3c00] font-extrabold text-lg transition-transform group-open:rotate-180">
                  ⌄
                </span>
              </summary>
              <p className="text-xs sm:text-sm text-[#5a2200] mt-3 leading-relaxed border-t border-orange-100 pt-3">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
