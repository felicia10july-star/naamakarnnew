'use client';

import { useState } from 'react';
import { RASHI_DATA, RashiKey } from '@/lib/astro';

const LETTER_TO_RASHI: { syllable: string; rashi: RashiKey }[] = (Object.keys(RASHI_DATA) as RashiKey[]).flatMap(
  (key) => RASHI_DATA[key].syllables.map((s) => ({ syllable: s, rashi: key }))
);

export default function EmbedRashiFinderClient() {
  const [selectedRashi, setSelectedRashi] = useState<RashiKey>('mesha');
  const [letterQuery, setLetterQuery] = useState<string>('');

  const matched = letterQuery.trim()
    ? LETTER_TO_RASHI.filter((item) =>
        item.syllable.toLowerCase().startsWith(letterQuery.trim().toLowerCase())
      )
    : [];

  const activeKey: RashiKey = matched.length > 0 ? matched[0].rashi : selectedRashi;
  const rashi = RASHI_DATA[activeKey];

  return (
    <div className="bg-white border-2 border-orange-200 rounded-2xl p-5 shadow-sm font-outfit">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h1 className="text-lg font-extrabold text-[#9e3c00] m-0">
          🔭 Vedic Rashi Finder Widget
        </h1>
        <span className="text-[11px] font-bold bg-orange-100 text-[#9e3c00] px-2.5 py-0.5 rounded-full">
          12 Moon Signs
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <div>
          <label htmlFor="embed-rashi-select" className="block text-xs font-bold text-[#5a2200] mb-1">
            Select Moon Sign (Rashi)
          </label>
          <select
            id="embed-rashi-select"
            value={selectedRashi}
            onChange={(e) => {
              setLetterQuery('');
              setSelectedRashi(e.target.value as RashiKey);
            }}
            className="w-full text-xs font-bold border border-orange-200 rounded-xl p-2 text-[#3d0c02] bg-orange-50/40"
          >
            {(Object.keys(RASHI_DATA) as RashiKey[]).map((key) => (
              <option key={key} value={key}>
                {RASHI_DATA[key].emoji} {RASHI_DATA[key].western} ({RASHI_DATA[key].sanskrit})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="embed-letter-input" className="block text-xs font-bold text-[#5a2200] mb-1">
            Or Find Rashi by First Syllable
          </label>
          <input
            id="embed-letter-input"
            type="text"
            maxLength={4}
            placeholder="e.g. A, Ch, V, Ra..."
            value={letterQuery}
            onChange={(e) => setLetterQuery(e.target.value)}
            className="w-full text-xs font-bold border border-orange-200 rounded-xl p-2 text-[#3d0c02] bg-orange-50/40"
          />
        </div>
      </div>

      <div className="bg-orange-50/60 border border-orange-200 rounded-xl p-4 mb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="font-extrabold text-[#9e3c00] text-base">
            {rashi.emoji} {rashi.western} ({rashi.sanskrit})
          </span>
          <span className="text-xs font-bold text-[#5a2200]">
            {rashi.element} • Ruler: {rashi.lord}
          </span>
        </div>
        <p className="text-xs text-[#4a2600] mb-2">
          <strong>Traditional Starting Syllables:</strong>{' '}
          <span className="font-extrabold text-[#9e3c00]">{rashi.syllables.join(', ')}</span>
        </p>
        <a
          href={`https://naamakaran.com/en/rashi/${rashi.key}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-xs font-extrabold text-[#9e3c00] underline"
        >
          Explore curated {rashi.western} names on Naamakaran →
        </a>
      </div>

      <div className="flex items-center justify-between text-[11px] text-gray-600 pt-2 border-t border-orange-100">
        <span>Traditional Namaakshara reference</span>
        <a
          href="https://naamakaran.com/en"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#9e3c00] underline"
        >
          Powered by Naamakaran.com
        </a>
      </div>
    </div>
  );
}
