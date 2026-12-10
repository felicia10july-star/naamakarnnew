'use client';

import React from 'react';
import { NameEntry, RashiKey, useAppContext } from '@/context/AppContext';
import type { ChatNameCard } from '@/lib/chatbot/server/orchestrator';
import type { ChatUiStrings } from './chat-i18n';

const VALID_RASHIS = new Set<RashiKey>([
  'mesha',
  'vrishabha',
  'mithuna',
  'karka',
  'simha',
  'kanya',
  'tula',
  'vrishchika',
  'dhanu',
  'makara',
  'kumbha',
  'meena',
]);

function normalizeRashiKey(raw: string): RashiKey {
  const low = raw.toLowerCase().trim() as RashiKey;
  return VALID_RASHIS.has(low) ? low : 'mesha';
}

export default function ChatNameCardView({
  card,
  labels,
}: {
  card: ChatNameCard;
  labels: ChatUiStrings;
}) {
  const { addToShortlist, removeFromShortlist, isShortlisted } = useAppContext();
  const saved = isShortlisted(card.id);

  const handleToggleShortlist = () => {
    if (saved) {
      removeFromShortlist(card.id);
      return;
    }
    const entry: NameEntry = {
      id: card.id,
      name_latin: card.name_latin,
      name_native: card.name_native || card.name_latin,
      meaning: card.meaning,
      gender: card.gender,
      rashi: normalizeRashiKey(card.rashi),
      nakshatra: card.nakshatra,
      chaldean_destiny: card.chaldean_destiny,
      classification: card.verifiedInDb ? 'Traditional' : 'Modern',
    };
    addToShortlist(entry);
  };

  return (
    <div className="rounded-xl border border-orange-200 bg-white p-3 shadow-xs text-xs text-[#3d0c02] space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-extrabold text-sm text-[#9e3c00] flex items-baseline gap-1.5 flex-wrap">
            <span>{card.name_latin}</span>
            {card.name_native && card.name_native !== card.name_latin && (
              <span className="font-semibold text-xs text-[#6d3200]">
                ({card.name_native})
              </span>
            )}
          </div>
          <p className="m-0 mt-0.5 text-[11px] text-[#4a2600] leading-snug">
            {card.meaning}
          </p>
        </div>
        <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-orange-50 text-[#7d2e00] border border-orange-200">
          {card.gender}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5 text-[10px]">
        <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-bold">
          {card.matchBadge}
        </span>
        <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-[#7d2e00] font-bold">
          {labels.destinyLabel} {card.chaldean_destiny}
          {card.isMasterNumber ? ` (${labels.masterLabel})` : ''}
        </span>
        {!card.verifiedInDb && (
          <span className="px-2 py-0.5 rounded-full bg-yellow-50 border border-yellow-300 text-yellow-900 font-semibold">
            {labels.unverifiedLabel}
          </span>
        )}
      </div>

      {(card.etymologyRoot || card.scripturalCitation) && (
        <div className="text-[10px] text-[#6d3200] leading-snug">
          {card.etymologyRoot ? `Root: ${card.etymologyRoot}` : ''}
          {card.etymologyRoot && card.scripturalCitation ? ' · ' : ''}
          {card.scripturalCitation ? `Source: ${card.scripturalCitation}` : ''}
        </div>
      )}

      <button
        type="button"
        onClick={handleToggleShortlist}
        className={`w-full min-h-[34px] px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
          saved
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
            : 'bg-orange-50 hover:bg-orange-100 border-orange-200 text-[#9e3c00]'
        }`}
      >
        {saved ? `✓ ${labels.savedToShortlist}` : `♡ ${labels.saveToShortlist}`}
      </button>
    </div>
  );
}
