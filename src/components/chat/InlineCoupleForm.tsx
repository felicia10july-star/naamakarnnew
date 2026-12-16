'use client';

import React, { useState } from 'react';
import { getAstrologyContextFromDOB } from '@/lib/astro';
import {
  type CoupleDisplayResult,
  type CoupleDurationBucket,
  computeCoupleCompatibility,
} from '@/lib/milan-compatibility';

export default function InlineCoupleForm({
  onComputed,
}: {
  onComputed: (result: CoupleDisplayResult) => void;
}) {
  const [nameA, setNameA] = useState('');
  const [dobA, setDobA] = useState('');
  const [timeA, setTimeA] = useState('');
  const [placeA, setPlaceA] = useState('');

  const [nameB, setNameB] = useState('');
  const [dobB, setDobB] = useState('');
  const [timeB, setTimeB] = useState('');
  const [placeB, setPlaceB] = useState('');

  const [showOptionalAstro, setShowOptionalAstro] = useState(false);
  const [duration, setDuration] = useState<CoupleDurationBucket>('1_to_3_years');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameA.trim() || !nameB.trim()) {
      setError("Please enter both partners' full names.");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dobA) || !/^\d{4}-\d{2}-\d{2}$/.test(dobB)) {
      setError("Please select valid dates of birth for both partners.");
      return;
    }
    setError('');

    let partnerARashi: string | null = null;
    let partnerANakshatra: string | null = null;
    let partnerBRashi: string | null = null;
    let partnerBNakshatra: string | null = null;

    if (showOptionalAstro) {
      try {
        if (timeA.trim()) {
          const astroA = getAstrologyContextFromDOB(dobA, timeA.trim(), placeA.trim() || undefined, true);
          partnerARashi = astroA.context.rashi;
          partnerANakshatra = astroA.context.nakshatra;
        }
        if (timeB.trim()) {
          const astroB = getAstrologyContextFromDOB(dobB, timeB.trim(), placeB.trim() || undefined, true);
          partnerBRashi = astroB.context.rashi;
          partnerBNakshatra = astroB.context.nakshatra;
        }
      } catch {
        // Gracefully continue with Ank Shastra only if optional birth time/place cannot parse.
      }
    }

    const result = computeCoupleCompatibility({
      partnerAName: nameA,
      partnerADob: dobA,
      partnerBName: nameB,
      partnerBDob: dobB,
      durationBucket: duration,
      partnerARashi,
      partnerANakshatra,
      partnerBRashi,
      partnerBNakshatra,
    });

    if (!result) {
      setError('Could not calculate compatibility. Please double-check both names and birth dates.');
      return;
    }

    onComputed(result);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-amber-300/80 bg-white p-3 text-xs text-[#3d0c02] space-y-2.5 shadow-xs"
    >
      <div className="font-extrabold text-[#1f2f46] flex items-center justify-between gap-2">
        <span>In-Browser Couple Compatibility</span>
      </div>

      <div className="space-y-1.5 border-b border-orange-100 pb-2">
        <div className="text-[10.5px] font-bold text-[#1f2f46] uppercase tracking-wide">
          Partner 1
        </div>
        <input
          type="text"
          value={nameA}
          onChange={(e) => setNameA(e.target.value)}
          placeholder="Full Name (e.g. Aarav Verma)"
          required
          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-[#fffdf9]"
        />
        <input
          type="date"
          value={dobA}
          onChange={(e) => setDobA(e.target.value)}
          aria-label="Partner 1 Date of Birth"
          required
          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-[#fffdf9]"
        />
        {showOptionalAstro && (
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="time"
              value={timeA}
              onChange={(e) => setTimeA(e.target.value)}
              aria-label="Partner 1 Birth Time (optional)"
              className="px-2 py-1 text-[11px] rounded-lg border border-slate-200 bg-slate-50"
            />
            <input
              type="text"
              value={placeA}
              onChange={(e) => setPlaceA(e.target.value)}
              placeholder="Birth city (opt.)"
              className="px-2 py-1 text-[11px] rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
        )}
      </div>

      <div className="space-y-1.5 border-b border-orange-100 pb-2">
        <div className="text-[10.5px] font-bold text-[#1f2f46] uppercase tracking-wide">
          Partner 2
        </div>
        <input
          type="text"
          value={nameB}
          onChange={(e) => setNameB(e.target.value)}
          placeholder="Full Name (e.g. Meera Nair)"
          required
          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-[#fffdf9]"
        />
        <input
          type="date"
          value={dobB}
          onChange={(e) => setDobB(e.target.value)}
          aria-label="Partner 2 Date of Birth"
          required
          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-[#fffdf9]"
        />
        {showOptionalAstro && (
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="time"
              value={timeB}
              onChange={(e) => setTimeB(e.target.value)}
              aria-label="Partner 2 Birth Time (optional)"
              className="px-2 py-1 text-[11px] rounded-lg border border-slate-200 bg-slate-50"
            />
            <input
              type="text"
              value={placeB}
              onChange={(e) => setPlaceB(e.target.value)}
              placeholder="Birth city (opt.)"
              className="px-2 py-1 text-[11px] rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
        )}
      </div>

      <label className="block space-y-1">
        <span className="text-[11px] font-bold text-[#1f2f46]">
          How long have you been together?
        </span>
        <select
          value={duration}
          onChange={(e) => setDuration(e.target.value as CoupleDurationBucket)}
          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-[#fffdf9]"
        >
          <option value="under_1_year">Under 1 year</option>
          <option value="1_to_3_years">1–3 years</option>
          <option value="over_3_years">3+ years</option>
        </select>
      </label>

      <label className="flex items-center gap-2 cursor-pointer text-[10.5px] font-semibold text-slate-700">
        <input
          type="checkbox"
          checked={showOptionalAstro}
          onChange={(e) => setShowOptionalAstro(e.target.checked)}
          className="rounded border-slate-300"
        />
        <span>Add optional birth times &amp; cities for Rashi/Nakshatra</span>
      </label>

      {error && <p className="m-0 text-[11px] text-red-700 font-semibold">{error}</p>}

      <button
        type="submit"
        className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[#1f2f46] hover:bg-[#162235] text-white font-bold text-xs border-none cursor-pointer"
      >
        Reveal Compatibility &amp; Marriage Outlook
      </button>

      <p className="m-0 text-[10px] text-slate-600 leading-snug">
        Computed strictly in your browser; raw dates of birth, times, and cities never leave this device.
      </p>
    </form>
  );
}
