'use client';

import React, { useMemo, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { CITY_COORDS } from '@/lib/cities';
import { type BirthNumerologyDisplay, computeClientKundli } from '@/lib/kundli';
import type { ChatUiStrings } from './chat-i18n';

function titleCaseCity(raw: string): string {
  return raw
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

export default function InlineDobForm({
  labels,
  onComputed,
}: {
  labels: ChatUiStrings;
  onComputed: (numerologyDisplay: BirthNumerologyDisplay | null) => void;
}) {
  const { setAstrologyContext, setSelectedRashi } = useAppContext();
  const [dob, setDob] = useState('2025-05-15');
  const [time, setTime] = useState('09:30');
  const [unknownTime, setUnknownTime] = useState(false);
  const [city, setCity] = useState('Mumbai');
  const [error, setError] = useState('');

  const citySuggestions = useMemo(
    () =>
      Object.keys(CITY_COORDS)
        .filter((k) => k.length > 2)
        .slice(0, 60)
        .map(titleCaseCity),
    []
  );

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      setError('Please select a valid date of birth.');
      return;
    }
    setError('');
    const birthTimeKnown = !unknownTime;
    const kundli = computeClientKundli({
      dob,
      time: birthTimeKnown ? time || '12:00' : undefined,
      place: birthTimeKnown ? city.trim() || undefined : undefined,
      birthTimeKnown,
    });
    setAstrologyContext(kundli.astrologyContext);
    setSelectedRashi(kundli.rashi.key);
    onComputed(kundli.numerologyDisplay);
  };

  return (
    <form
      onSubmit={handleCalculate}
      className="rounded-xl border border-orange-200 bg-white p-3 text-xs text-[#3d0c02] space-y-2.5 shadow-xs"
    >
      <div className="font-extrabold text-[#9e3c00] flex items-center justify-between gap-2">
        <span>🗓️ {labels.dobTitle}</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-[#5a2200]">{labels.dobDateLabel}</span>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            required
            className="w-full px-2 py-1.5 text-xs rounded-lg border border-orange-200 bg-[#fffdf9]"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-[#5a2200]">{labels.dobTimeLabel}</span>
          <input
            type="time"
            value={unknownTime ? '' : time}
            onChange={(e) => setTime(e.target.value)}
            disabled={unknownTime}
            className="w-full px-2 py-1.5 text-xs rounded-lg border border-orange-200 bg-[#fffdf9] disabled:opacity-50"
          />
        </label>
      </div>

      <label className="flex items-center gap-2 cursor-pointer text-[11px] font-semibold text-[#5a2200]">
        <input
          type="checkbox"
          checked={unknownTime}
          onChange={(e) => setUnknownTime(e.target.checked)}
          className="rounded border-orange-300 text-[#9e3c00]"
        />
        <span>{labels.dobTimeUnknown}</span>
      </label>

      <label className="block space-y-1">
        <span className="text-[11px] font-bold text-[#5a2200]">{labels.dobCityLabel}</span>
        <input
          type="text"
          list="naamakaran-chat-cities"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          disabled={unknownTime}
          placeholder={labels.dobCityPlaceholder}
          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-orange-200 bg-[#fffdf9] disabled:opacity-50"
        />
        <datalist id="naamakaran-chat-cities">
          {citySuggestions.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </label>

      {error && <p className="m-0 text-[11px] text-red-700 font-semibold">{error}</p>}

      <button
        type="submit"
        className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-[#9e3c00] hover:bg-[#7d2e00] text-white font-bold text-xs border-none cursor-pointer"
      >
        {labels.dobSubmitBtn}
      </button>

      <p className="m-0 text-[10px] text-[#6d3200] leading-snug">{labels.dobPrivacyNote}</p>
    </form>
  );
}
