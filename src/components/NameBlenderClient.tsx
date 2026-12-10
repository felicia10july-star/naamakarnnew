'use client';

import React, { useState, useEffect, useMemo, useTransition } from 'react';
import {
  blendParentNames,
  formatParentName,
  BlendedNameResult,
  BlenderFilterOptions,
} from '@/lib/nameBlenderEngine';
import { useAppContext } from '@/context/AppContext';

// Preset couples for instant inspiration
const PRESET_COUPLES = [
  { father: 'Rahul', mother: 'Priya', tag: 'Classic' },
  { father: 'Virat', mother: 'Anushka', tag: 'Celebrity' },
  { father: 'Ranbir', mother: 'Alia', tag: 'Bollywood' },
  { father: 'Rohan', mother: 'Sneha', tag: 'Modern' },
  { father: 'Kabir', mother: 'Tara', tag: 'Trendy' },
  { father: 'Aditya', mother: 'Sanjana', tag: 'Vedic' },
];

const ALPHABETS = [
  'All', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'R', 'S', 'T', 'U', 'V', 'W', 'Y', 'Z',
];

const RELIGIONS = [
  { id: 'all', label: 'All Cultures & Origins' },
  { id: 'Hindu', label: '🕉️ Hindu / Vedic' },
  { id: 'Sanskrit', label: '📜 Sanskrit Classic' },
  { id: 'Muslim', label: '🌙 Muslim / Arabic' },
  { id: 'Sikh', label: '☬ Sikh / Punjabi' },
  { id: 'Christian', label: '✝️ Christian / Global' },
  { id: 'Modern', label: '✨ Modern / Universal' },
];

export default function NameBlenderClient() {
  const { addToShortlist, removeFromShortlist, isShortlisted } = useAppContext();

  // Input states
  const [fatherName, setFatherName] = useState('Rahul');
  const [motherName, setMotherName] = useState('Priya');
  const [hasBlended, setHasBlended] = useState(true);

  // Filter states
  const [genderFilter, setGenderFilter] = useState<'all' | 'boy' | 'girl' | 'unisex'>('all');
  const [religionFilter, setReligionFilter] = useState<string>('all');
  const [startingLetter, setStartingLetter] = useState<string>('All');
  const [onlyVerified, setOnlyVerified] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'score' | 'balance' | 'alpha' | 'length'>('score');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // UI state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'results' | 'favorites'>('results');
  const [savedBlends, setSavedBlends] = useState<BlendedNameResult[]>([]);
  const [isPending, startTransition] = useTransition();
  const [speakingName, setSpeakingName] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 24;

  // Load saved blends from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('naamakaran_blender_saved');
      if (stored) {
        setSavedBlends(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to read saved blends from localStorage', e);
    }
  }, []);

  // Save blends to localStorage
  const persistSavedBlends = (updated: BlendedNameResult[]) => {
    setSavedBlends(updated);
    try {
      localStorage.setItem('naamakaran_blender_saved', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to persist blends to localStorage', e);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Run the blender engine
  const allResults = useMemo(() => {
    if (!fatherName.trim() || !motherName.trim()) {
      return [];
    }
    const options: BlenderFilterOptions = {
      gender: genderFilter,
      religion: religionFilter as any,
      startingLetter: startingLetter === 'All' ? undefined : startingLetter,
      onlyVerified,
      searchQuery,
      sortBy,
    };
    return blendParentNames(fatherName, motherName, options);
  }, [
    fatherName,
    motherName,
    genderFilter,
    religionFilter,
    startingLetter,
    onlyVerified,
    searchQuery,
    sortBy,
  ]);

  // Pagination slice
  const displayedResults = useMemo(() => {
    return allResults.slice(0, page * ITEMS_PER_PAGE);
  }, [allResults, page]);

  const hasMore = displayedResults.length < allResults.length;

  // Swap father and mother
  const handleSwap = () => {
    const temp = fatherName;
    setFatherName(motherName);
    setMotherName(temp);
    showToast('Swapped Father & Mother names 🔄');
  };

  // Pick a preset
  const handlePreset = (f: string, m: string) => {
    setFatherName(f);
    setMotherName(m);
    setPage(1);
    setHasBlended(true);
    showToast(`Loaded ${f} & ${m} ✨`);
  };

  // Copy name to clipboard
  const handleCopy = (name: string, meaning: string) => {
    const textToCopy = `${name} — ${meaning} (Blended on Naamakaran.com)`;
    navigator.clipboard.writeText(textToCopy);
    showToast(`Copied "${name}" to clipboard! 📋`);
  };

  // Share via WhatsApp
  const handleWhatsAppShare = (r: BlendedNameResult) => {
    const text = encodeURIComponent(
      `👶 We blended our names (${fatherName} & ${motherName}) and found this beautiful baby name on Naamakaran.com:\n\n✨ *${r.name}* (${r.name_native || ''})\n📌 Meaning: ${r.meaning}\n🏷️ Origin: ${r.origin} | Gender: ${r.gender}\n🧬 Match: ${r.fatherPercent}% Dad + ${r.motherPercent}% Mom\n\nTry it free here: https://naamakaran.com/en/name-blender`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  // Native Web Share API
  const handleNativeShare = async (r: BlendedNameResult) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${r.name} - Blended Baby Name`,
          text: `Found the baby name "${r.name}" blended from ${fatherName} and ${motherName} on Naamakaran.com! Meaning: ${r.meaning}`,
          url: window.location.href,
        });
      } catch (err) {
        // user cancelled or share failed
      }
    } else {
      handleCopy(r.name, r.meaning);
    }
  };

  // Text to Speech
  const handleSpeak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast('Audio pronunciation not supported on this device.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'hi-IN';
    utterance.rate = 0.9;
    setSpeakingName(text);
    utterance.onend = () => setSpeakingName(null);
    utterance.onerror = () => setSpeakingName(null);
    window.speechSynthesis.speak(utterance);
  };

  // Toggle favorite
  const handleToggleFavorite = (r: BlendedNameResult) => {
    const exists = savedBlends.some((s) => s.id === r.id || s.name === r.name);
    if (exists) {
      const updated = savedBlends.filter((s) => s.id !== r.id && s.name !== r.name);
      persistSavedBlends(updated);
      removeFromShortlist(r.id);
      showToast(`Removed "${r.name}" from favorites`);
    } else {
      const updated = [...savedBlends, r];
      persistSavedBlends(updated);
      addToShortlist({
        id: r.id,
        name_latin: r.name,
        name_native: r.name_native || r.name,
        meaning: r.meaning,
        gender: r.gender,
        rashi: 'mesha',
        classification: r.isVerified ? 'Modern' : 'Traditional',
      });
      showToast(`Saved "${r.name}" to favorites ❤️`);
    }
  };

  const isFavorite = (r: BlendedNameResult) => {
    return savedBlends.some((s) => s.id === r.id || s.name === r.name) || isShortlisted(r.id);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 font-outfit">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#3d0c02] text-white px-5 py-3 rounded-2xl shadow-2xl border border-orange-400 flex items-center gap-3 animate-bounce">
          <span className="text-xl">✨</span>
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Hero Header */}
      <div className="text-center mb-8 relative">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-100 via-amber-50 to-rose-100 border border-orange-300/80 px-4 py-1.5 rounded-full text-xs font-bold text-[#cc5200] mb-4 shadow-sm">
          <span>🧬 Algorithmic Portmanteau & Vedic Meaning Matcher</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#3d0c02] tracking-tight mb-3">
          Parent Name Combiner <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-[#ff5e00] via-[#ff9933] to-[#e6007e] bg-clip-text text-transparent">
            & Baby Name Blender
          </span>
        </h1>
        <p className="text-base sm:text-lg text-[#5a2200] max-w-2xl mx-auto leading-relaxed">
          Blend the father&apos;s and mother&apos;s names to generate meaningful, harmonious baby names.
          Includes letter contribution visualizer, 1,028 curated Sanskrit meanings, and Chaldean numerology.
        </p>

        {/* Preset suggestions */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-stone-500 font-semibold mr-1">⚡ Quick Examples:</span>
          {PRESET_COUPLES.map((c) => (
            <button
              key={`${c.father}-${c.mother}`}
              onClick={() => handlePreset(c.father, c.mother)}
              className="bg-white/90 hover:bg-orange-50 text-[#5a2200] hover:text-[#cc5200] border border-orange-200 hover:border-orange-400 font-semibold px-3 py-1.5 rounded-full transition-all duration-200 shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <span>{c.father} + {c.mother}</span>
              <span className="text-[10px] bg-orange-100 text-[#cc5200] px-1.5 py-0.2 rounded-full font-bold">
                {c.tag}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Dual-Parent Input Card */}
      <section aria-label="Parent Name Input Form" className="bg-gradient-to-br from-white via-orange-50/40 to-amber-50/50 rounded-3xl p-5 sm:p-8 border-2 border-orange-200/90 shadow-xl mb-8 relative overflow-hidden backdrop-blur-md">
        {/* Decorative background glow */}
        <div className="absolute -top-16 -left-16 w-48 h-48 bg-sky-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-rose-200/40 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
          {/* Father Input */}
          <div className="md:col-span-5 bg-white/95 rounded-2xl p-4 sm:p-5 border-2 border-sky-200 shadow-sm hover:border-sky-400 transition-all">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="father-name" className="text-xs font-bold text-sky-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="text-lg">👨</span> Father&apos;s Name
              </label>
              <span className="text-[11px] font-semibold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full">
                Blue Letter Origin
              </span>
            </div>
            <div className="relative">
              <input
                id="father-name"
                type="text"
                value={fatherName}
                onChange={(e) => {
                  setFatherName(e.target.value);
                  setPage(1);
                }}
                onBlur={(e) => setFatherName(formatParentName(e.target.value))}
                placeholder="e.g. Rahul, Virat, Rohan..."
                className="w-full text-lg sm:text-xl font-extrabold text-[#3d0c02] placeholder:text-stone-300 bg-transparent outline-none py-1 border-b-2 border-sky-100 focus:border-sky-500 transition-colors"
                maxLength={25}
              />
              {fatherName && (
                <button
                  type="button"
                  onClick={() => setFatherName('')}
                  className="absolute right-0 top-1 text-stone-400 hover:text-stone-700 font-bold p-1 text-sm bg-transparent border-none cursor-pointer"
                  title="Clear father's name"
                  aria-label="Clear father's name"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Swap & Blend Trigger (Center Icon) */}
          <div className="md:col-span-1 flex justify-center py-1">
            <button
              type="button"
              onClick={handleSwap}
              className="bg-white hover:bg-orange-50 border-2 border-orange-300 hover:border-orange-500 text-orange-600 hover:text-orange-700 w-12 h-12 rounded-full flex items-center justify-center shadow-md hover:shadow-lg hover:rotate-180 transition-all duration-300 cursor-pointer"
              title="Swap Father & Mother Names"
              aria-label="Swap Father and Mother names"
            >
              <span className="text-xl">⇄</span>
            </button>
          </div>

          {/* Mother Input */}
          <div className="md:col-span-5 bg-white/95 rounded-2xl p-4 sm:p-5 border-2 border-rose-200 shadow-sm hover:border-rose-400 transition-all">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="mother-name" className="text-xs font-bold text-rose-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="text-lg">👩</span> Mother&apos;s Name
              </label>
              <span className="text-[11px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                Rose Letter Origin
              </span>
            </div>
            <div className="relative">
              <input
                id="mother-name"
                type="text"
                value={motherName}
                onChange={(e) => {
                  setMotherName(e.target.value);
                  setPage(1);
                }}
                onBlur={(e) => setMotherName(formatParentName(e.target.value))}
                placeholder="e.g. Priya, Anushka, Sneha..."
                className="w-full text-lg sm:text-xl font-extrabold text-[#3d0c02] placeholder:text-stone-300 bg-transparent outline-none py-1 border-b-2 border-rose-100 focus:border-rose-500 transition-colors"
                maxLength={25}
              />
              {motherName && (
                <button
                  type="button"
                  onClick={() => setMotherName('')}
                  className="absolute right-0 top-1 text-stone-400 hover:text-stone-700 font-bold p-1 text-sm bg-transparent border-none cursor-pointer"
                  title="Clear mother's name"
                  aria-label="Clear mother's name"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live Status indicator */}
        <div className="mt-5 pt-4 border-t border-orange-200/70 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-[#5a2200]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              Blending <strong className="text-sky-700">{fatherName || 'Father'}</strong> &{' '}
              <strong className="text-rose-700">{motherName || 'Mother'}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-stone-500">
              Generated <strong>{allResults.length}</strong> unique name combinations
            </span>
          </div>
        </div>
      </section>

      {/* Main View Tabs (All Results vs My Saved Favorites) */}
      <div className="flex items-center justify-between border-b border-orange-200 mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('results')}
            className={`pb-3 font-extrabold text-sm sm:text-base border-b-2 transition-all cursor-pointer bg-transparent border-none ${
              activeTab === 'results'
                ? 'border-[#ff5e00] text-[#cc5200]'
                : 'border-transparent text-stone-400 hover:text-stone-600'
            }`}
          >
            ✨ All Blended Names ({allResults.length})
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`pb-3 font-extrabold text-sm sm:text-base border-b-2 transition-all cursor-pointer bg-transparent border-none flex items-center gap-1.5 ${
              activeTab === 'favorites'
                ? 'border-[#e6007e] text-[#e6007e]'
                : 'border-transparent text-stone-400 hover:text-stone-600'
            }`}
          >
            ❤️ Saved Blends ({savedBlends.length})
          </button>
        </div>

        {savedBlends.length > 0 && activeTab === 'favorites' && (
          <button
            onClick={() => window.print()}
            className="text-xs font-bold text-[#cc5200] bg-orange-50 hover:bg-orange-100 border border-orange-300 rounded-full px-3 py-1.5 transition-all flex items-center gap-1 cursor-pointer"
          >
            🖨️ Print Saved List
          </button>
        )}
      </div>

      {activeTab === 'favorites' ? (
        /* Favorites View */
        <div>
          {savedBlends.length === 0 ? (
            <div className="bg-white/80 rounded-3xl p-12 text-center border border-orange-100 shadow-sm max-w-lg mx-auto">
              <span className="text-5xl block mb-3">💛</span>
              <h3 className="text-xl font-bold text-[#3d0c02] mb-2">No Saved Blends Yet</h3>
              <p className="text-sm text-[#5a2200] mb-6">
                Click the heart icon (❤️) on any blended name card to save it to your personal shortlist.
              </p>
              <button
                onClick={() => setActiveTab('results')}
                className="bg-gradient-to-r from-[#ff9933] to-[#ff5e00] text-white font-bold text-sm px-6 py-2.5 rounded-full shadow-md hover:shadow-lg transition-all cursor-pointer border-none"
              >
                Browse Blended Names
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedBlends.map((r) => (
                <BlendedNameCard
                  key={r.id}
                  result={r}
                  fatherName={fatherName}
                  motherName={motherName}
                  isFav={true}
                  onToggleFav={() => handleToggleFavorite(r)}
                  onCopy={() => handleCopy(r.name, r.meaning)}
                  onWhatsApp={() => handleWhatsAppShare(r)}
                  onNativeShare={() => handleNativeShare(r)}
                  onSpeak={() => handleSpeak(r.name)}
                  isSpeaking={speakingName === r.name}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Results View with Interactive Filters */
        <div>
          {/* Filter Bar */}
          <div className="bg-white/90 rounded-2xl p-4 sm:p-5 border border-orange-200/90 shadow-sm mb-6 space-y-4">
            {/* Row 1: Gender Tabs & Verified Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Gender Radio Tabs */}
              <div className="flex items-center gap-1.5 bg-orange-50/80 p-1 rounded-xl border border-orange-200/60">
                {[
                  { id: 'all', label: '🌈 All', color: 'text-stone-700' },
                  { id: 'boy', label: '👦 Baby Boy', color: 'text-sky-700' },
                  { id: 'girl', label: '👧 Baby Girl', color: 'text-rose-700' },
                  { id: 'unisex', label: '✨ Unisex', color: 'text-amber-700' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setGenderFilter(tab.id as any);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border-none ${
                      genderFilter === tab.id
                        ? 'bg-white text-[#cc5200] shadow-xs'
                        : `${tab.color} hover:text-[#cc5200] bg-transparent`
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Verified Meaning Toggle */}
              <label className="flex items-center gap-2 text-xs font-bold text-[#5a2200] cursor-pointer select-none bg-amber-50/60 px-3 py-2 rounded-xl border border-amber-200 hover:bg-amber-100/60 transition-colors">
                <input
                  type="checkbox"
                  checked={onlyVerified}
                  onChange={(e) => {
                    setOnlyVerified(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded text-[#ff5e00] focus:ring-orange-400 h-4 w-4 accent-[#ff5e00]"
                />
                <span>✓ Verified Meanings Only (Curated Database)</span>
              </label>
            </div>

            {/* Row 2: Origin Dropdown, Sort Dropdown, Search Input */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Origin Dropdown */}
              <div>
                <label className="block text-[11px] font-bold uppercase text-stone-500 mb-1">
                  Origin / Culture
                </label>
                <select
                  value={religionFilter}
                  onChange={(e) => {
                    setReligionFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full text-xs font-bold text-[#3d0c02] bg-stone-50 border border-orange-200 rounded-xl p-2.5 outline-none focus:border-orange-400 cursor-pointer"
                >
                  {RELIGIONS.map((rel) => (
                    <option key={rel.id} value={rel.id}>
                      {rel.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort Dropdown */}
              <div>
                <label className="block text-[11px] font-bold uppercase text-stone-500 mb-1">
                  Sort Results By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full text-xs font-bold text-[#3d0c02] bg-stone-50 border border-orange-200 rounded-xl p-2.5 outline-none focus:border-orange-400 cursor-pointer"
                >
                  <option value="score">🔥 Highest Match % (Balanced & Relevant)</option>
                  <option value="balance">⚖️ 50/50 Parent Contribution Balance</option>
                  <option value="alpha">🔤 Alphabetical (A to Z)</option>
                  <option value="length">📏 Short & Sweet (Shortest First)</option>
                </select>
              </div>

              {/* Live Search inside results */}
              <div>
                <label className="block text-[11px] font-bold uppercase text-stone-500 mb-1">
                  Search In Names / Meanings
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search e.g. 'dawn', 'light', 'riya'..."
                    className="w-full text-xs font-semibold text-[#3d0c02] bg-stone-50 border border-orange-200 rounded-xl p-2.5 pl-8 outline-none focus:border-orange-400 placeholder:text-stone-400"
                  />
                  <span className="absolute left-2.5 top-2.5 text-stone-400 text-xs">🔍</span>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2.5 text-stone-400 hover:text-stone-600 text-xs bg-transparent border-none cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Row 3: Starting Letter Quick Filter (A-Z) */}
            <div>
              <div className="text-[11px] font-bold uppercase text-stone-500 mb-1.5 flex items-center justify-between">
                <span>Preferred Initial Letter:</span>
                {startingLetter !== 'All' && (
                  <button
                    onClick={() => setStartingLetter('All')}
                    className="text-[#cc5200] hover:underline bg-transparent border-none cursor-pointer text-xs"
                  >
                    Reset Letter (All)
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                {ALPHABETS.map((letter) => (
                  <button
                    key={letter}
                    onClick={() => {
                      setStartingLetter(letter);
                      setPage(1);
                    }}
                    className={`text-xs font-bold h-7 min-w-[28px] px-1.5 rounded-lg transition-all cursor-pointer border-none ${
                      startingLetter === letter
                        ? 'bg-[#ff5e00] text-white shadow-xs'
                        : 'bg-stone-100 hover:bg-orange-100 text-[#5a2200]'
                    }`}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Grid */}
          {displayedResults.length === 0 ? (
            <div className="bg-white/80 rounded-3xl p-12 text-center border border-orange-200/60 shadow-sm">
              <span className="text-5xl block mb-3">🔍</span>
              <h3 className="text-xl font-bold text-[#3d0c02] mb-2">No Matching Names Found</h3>
              <p className="text-sm text-[#5a2200] max-w-md mx-auto mb-4">
                Try relaxing your filters (e.g. select &quot;All Cultures&quot;, uncheck &quot;Verified Meanings Only&quot;, or clear search query).
              </p>
              <button
                onClick={() => {
                  setGenderFilter('all');
                  setReligionFilter('all');
                  setStartingLetter('All');
                  setOnlyVerified(false);
                  setSearchQuery('');
                }}
                className="bg-orange-100 text-[#cc5200] hover:bg-orange-200 font-bold text-xs px-5 py-2 rounded-full transition-all cursor-pointer border-none"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {displayedResults.map((r) => (
                  <BlendedNameCard
                    key={r.id}
                    result={r}
                    fatherName={fatherName}
                    motherName={motherName}
                    isFav={isFavorite(r)}
                    onToggleFav={() => handleToggleFavorite(r)}
                    onCopy={() => handleCopy(r.name, r.meaning)}
                    onWhatsApp={() => handleWhatsAppShare(r)}
                    onNativeShare={() => handleNativeShare(r)}
                    onSpeak={() => handleSpeak(r.name)}
                    isSpeaking={speakingName === r.name}
                  />
                ))}
              </div>

              {/* Load More Button */}
              {hasMore && (
                <div className="mt-8 text-center">
                  <button
                    onClick={() => setPage((prev) => prev + 1)}
                    className="bg-white hover:bg-orange-50 text-[#cc5200] border-2 border-orange-300 hover:border-orange-500 font-extrabold text-sm px-8 py-3 rounded-full shadow-md hover:shadow-lg transition-all cursor-pointer"
                  >
                    ⬇️ Show More Blended Names ({allResults.length - displayedResults.length} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Educational & SEO Editorial Guide */}
      <section className="mt-16 bg-white/95 rounded-3xl p-6 sm:p-10 border border-orange-200 shadow-md">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <span className="text-xs font-bold tracking-widest text-[#cc5200] uppercase bg-orange-100 px-3 py-1 rounded-full">
              Naming Guide & Traditions
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#3d0c02] mt-3">
              The Art & Science of Blending Parent Names
            </h2>
            <p className="text-sm text-[#5a2200] mt-2">
              How modern parents combine heritage, phonetic harmony, and astrological alignment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-gradient-to-br from-orange-50/70 to-amber-50/70 p-5 rounded-2xl border border-orange-200/70">
              <span className="text-3xl block mb-2">🧬</span>
              <h3 className="text-base font-bold text-[#3d0c02] mb-1">Portmanteau Syllables</h3>
              <p className="text-xs text-[#5a2200] leading-relaxed">
                By fusing the prefix of one parent with the suffix of the other (e.g. <em>Rahul + Priya → Riya</em>), parents create unique identities representing equal heritage.
              </p>
            </div>

            <div className="bg-gradient-to-br from-rose-50/70 to-orange-50/70 p-5 rounded-2xl border border-rose-200/70">
              <span className="text-3xl block mb-2">📜</span>
              <h3 className="text-base font-bold text-[#3d0c02] mb-1">Verified Meanings</h3>
              <p className="text-xs text-[#5a2200] leading-relaxed">
                Our engine cross-checks phonetic fragments against 1,028 curated Sanskrit, Vedic, and Indian baby-name entries with documented meanings.
              </p>
            </div>

            <div className="bg-gradient-to-br from-sky-50/70 to-blue-50/70 p-5 rounded-2xl border border-sky-200/70">
              <span className="text-3xl block mb-2">🕉️</span>
              <h3 className="text-base font-bold text-[#3d0c02] mb-1">Vedic & Numerology</h3>
              <p className="text-xs text-[#5a2200] leading-relaxed">
                Every generated blend calculates the <strong>Chaldean Destiny Number</strong> alongside Rashi/Nakshatra initial-letter matching.
              </p>
            </div>
          </div>

          {/* FAQs Accordion */}
          <div className="border-t border-orange-100 pt-8">
            <h3 className="text-xl font-bold text-[#3d0c02] mb-4 text-center">
              Frequently Asked Questions (FAQs)
            </h3>
            <div className="space-y-4">
              <FaqItem
                question="How does the Parent Name Combiner tool generate baby names?"
                answer="Our algorithmic engine splits both parents' names into phonemes, syllables, and prefix/suffix fragments and cross-references them against our 1,028-entry baby name dataset for documented origins and gender tags."
              />
              <FaqItem
                question="What is the Letter-by-Letter Contribution Visualizer?"
                answer="The Letter-by-Letter Visualizer color-codes every single letter in the baby's name: letters from the father appear in Sky Blue, letters from the mother appear in Rose Pink, and letters found in both parents appear in Amber Gold. It also computes an exact contribution percentage (e.g., 50% Father / 50% Mother) to help you choose a perfectly balanced blend."
              />
              <FaqItem
                question="Are blended baby names considered auspicious in Hindu/Vedic traditions?"
                answer="Yes! In Vedic tradition (Namkaran Sanskar), a name must carry positive meaning, phonetic sweetness, and harmonious vibrational energy (Namaakshara). A blended parent name that resonates with the child's Rashi (Moon sign) or Nakshatra starting letter is considered deeply auspicious and auspiciously binds the baby to their ancestral lineage."
              />
              <FaqItem
                question="Can I filter blended baby names by gender, religion, or initial letter?"
                answer="Absolutely. You can filter by Baby Boy, Baby Girl, or Unisex; select specific religious/cultural roots (Hindu, Sanskrit, Muslim, Sikh, Christian, Modern); filter by starting letter (A to Z); and sort by Highest Match %, 50/50 Balance, Alphabetical order, or Shortest length."
              />
              <FaqItem
                question="How can I share or save my favorite blended names?"
                answer="Click the heart (❤️) icon on any card to save it to your browser's private shortlist. You can also click the WhatsApp button to instantly share a beautifully pre-formatted message with family, copy the name with its meaning, or print your shortlist directly."
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * Individual Blended Name Result Card
 */
function BlendedNameCard({
  result,
  fatherName,
  motherName,
  isFav,
  onToggleFav,
  onCopy,
  onWhatsApp,
  onNativeShare,
  onSpeak,
  isSpeaking,
}: {
  result: BlendedNameResult;
  fatherName: string;
  motherName: string;
  isFav: boolean;
  onToggleFav: () => void;
  onCopy: () => void;
  onWhatsApp: () => void;
  onNativeShare: () => void;
  onSpeak: () => void;
  isSpeaking: boolean;
}) {
  const genderColor =
    result.gender === 'Boy'
      ? 'bg-sky-100 text-sky-800 border-sky-200'
      : result.gender === 'Girl'
      ? 'bg-rose-100 text-rose-800 border-rose-200'
      : 'bg-amber-100 text-amber-800 border-amber-200';

  return (
    <div className="bg-white/95 rounded-2xl p-5 border border-orange-200/90 shadow-sm hover:shadow-xl hover:border-orange-400 transition-all duration-300 flex flex-col justify-between relative group">
      {/* Top action row */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          {/* Main Name */}
          <div className="flex items-baseline gap-2 flex-wrap">
            <h3 className="text-2xl font-extrabold text-[#3d0c02] tracking-tight group-hover:text-[#cc5200] transition-colors">
              {result.name}
            </h3>
            {result.name_native && (
              <span className="text-base font-bold text-[#ff9933] font-devanagari">
                {result.name_native}
              </span>
            )}
          </div>

          {/* Pronunciation & Speak */}
          <div className="flex items-center gap-1.5 text-xs text-stone-500 mt-0.5">
            <span>🗣️ {result.pronunciation}</span>
            <button
              onClick={onSpeak}
              className={`p-1 rounded-full text-xs transition-colors bg-transparent border-none cursor-pointer ${
                isSpeaking ? 'text-[#ff5e00] animate-pulse' : 'text-stone-400 hover:text-stone-700'
              }`}
              title="Listen to pronunciation"
              aria-label="Listen to pronunciation"
            >
              🔊
            </button>
          </div>
        </div>

        {/* Favorite Heart Button */}
        <button
          onClick={onToggleFav}
          className={`p-2 rounded-full transition-transform active:scale-90 bg-transparent border-none cursor-pointer ${
            isFav ? 'text-rose-500 text-xl' : 'text-stone-300 hover:text-rose-400 text-lg'
          }`}
          title={isFav ? 'Remove from favorites' : 'Save to favorites'}
          aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
        >
          {isFav ? '❤️' : '🤍'}
        </button>
      </div>

      {/* Letter-by-Letter Visualizer */}
      <div className="my-3 bg-stone-50/80 p-2.5 rounded-xl border border-stone-200/60">
        <div className="flex items-center justify-between text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
          <span>Letter Breakdown:</span>
          <span>
            {result.fatherPercent}% Dad • {result.motherPercent}% Mom
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {result.letterBreakdown.map((item, idx) => {
            let badgeClass = 'bg-stone-200 text-stone-700 border-stone-300';
            let title = `Letter '${item.letter}' (Harmonic Transition)`;

            if (item.origin === 'father') {
              badgeClass = 'bg-sky-100 text-sky-900 border-sky-300 font-extrabold';
              title = `Letter '${item.letter}' came from Father (${fatherName})`;
            } else if (item.origin === 'mother') {
              badgeClass = 'bg-rose-100 text-rose-900 border-rose-300 font-extrabold';
              title = `Letter '${item.letter}' came from Mother (${motherName})`;
            } else if (item.origin === 'both') {
              badgeClass = 'bg-amber-100 text-amber-900 border-amber-300 font-extrabold';
              title = `Letter '${item.letter}' is shared by both parents!`;
            }

            return (
              <span
                key={idx}
                title={title}
                className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs border uppercase cursor-help shadow-2xs ${badgeClass}`}
              >
                {item.letter}
              </span>
            );
          })}
        </div>

        {/* Contribution Split Bar */}
        <div className="w-full bg-stone-200 rounded-full h-1.5 mt-2.5 flex overflow-hidden">
          <div
            className="bg-sky-500 h-full transition-all duration-500"
            style={{ width: `${result.fatherPercent}%` }}
            title={`Father: ${result.fatherPercent}%`}
          />
          <div
            className="bg-rose-500 h-full transition-all duration-500"
            style={{ width: `${result.motherPercent}%` }}
            title={`Mother: ${result.motherPercent}%`}
          />
        </div>
      </div>

      {/* Badges Row */}
      <div className="flex flex-wrap gap-1.5 my-2">
        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${genderColor}`}>
          {result.gender === 'Boy' ? '👦 Boy' : result.gender === 'Girl' ? '👧 Girl' : '✨ Unisex'}
        </span>

        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-[#cc5200] border border-orange-200">
          {result.origin}
        </span>

        {result.isVerified && (
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-0.5">
            ✓ Verified
          </span>
        )}

        <span
          className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200"
          title={`Chaldean Destiny: ${result.chaldeanMeaning}`}
        >
          🔮 Destiny {result.chaldeanDestiny}
        </span>
      </div>

      {/* Meaning description */}
      <p className="text-xs text-[#5a2200] leading-relaxed my-2 line-clamp-3">
        {result.meaning}
      </p>

      {/* Interactive Bottom Actions */}
      <div className="mt-3 pt-3 border-t border-orange-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            onClick={onCopy}
            className="text-xs font-semibold text-stone-600 hover:text-[#cc5200] bg-stone-50 hover:bg-orange-50 border border-stone-200 hover:border-orange-300 rounded-lg px-2.5 py-1.5 transition-all flex items-center gap-1 cursor-pointer"
            title="Copy Name & Meaning"
          >
            📋 Copy
          </button>
          <button
            onClick={onNativeShare}
            className="text-xs font-semibold text-stone-600 hover:text-sky-700 bg-stone-50 hover:bg-sky-50 border border-stone-200 hover:border-sky-300 rounded-lg px-2 py-1.5 transition-all cursor-pointer"
            title="Share"
          >
            🔗
          </button>
        </div>

        <button
          onClick={onWhatsApp}
          className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg px-3 py-1.5 transition-all flex items-center gap-1 cursor-pointer"
          title="Share via WhatsApp"
        >
          <span>💬 WhatsApp</span>
        </button>
      </div>
    </div>
  );
}

/**
 * FAQ Accordion Item
 */
function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-orange-200/80 rounded-2xl overflow-hidden bg-white/70">
      <button
        onClick={() => setOpen(!open)}
        className="w-full p-4 text-left font-bold text-sm sm:text-base text-[#3d0c02] hover:text-[#cc5200] flex items-center justify-between gap-3 bg-transparent border-none cursor-pointer transition-colors"
      >
        <span>{question}</span>
        <span className="text-base text-orange-400 font-bold">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="px-4 pb-4 text-xs sm:text-sm text-[#5a2200] leading-relaxed border-t border-orange-100/60 pt-3">
          {answer}
        </div>
      )}
    </div>
  );
}
