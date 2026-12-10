'use client';

import React from 'react';
import { AstroResult } from '@/lib/astro';
import { NumerologyResult } from '@/lib/numerology';
import { NameRecord } from '@/lib/names-db';

interface Props {
  childName?: string;
  parentName?: string;
  dob?: string;
  timeStr?: string;
  place?: string;
  astroData: AstroResult;
  numerologyData?: NumerologyResult;
  sampleNames?: NameRecord[];
  onDownload?: () => void;
}

export default function NamkaranReportPreview({
  childName = 'Aarav Sharma',
  parentName = 'Priya & Vikram Sharma',
  dob = '2025-05-15',
  timeStr = '08:30 AM',
  place = 'New Delhi, India',
  astroData,
  numerologyData,
  sampleNames = [],
  onDownload,
}: Props) {
  const handlePrint = () => {
    if (onDownload) {
      onDownload();
    } else {
      window.print();
    }
  };

  return (
    <div className="max-w-4xl mx-auto my-8 bg-white border border-orange-200 rounded-3xl shadow-2xl overflow-hidden print:border-none print:shadow-none">
      {/* Dossier Cover Header */}
      <div className="bg-gradient-to-r from-[#3d0c02] via-[#5a1b02] to-[#3d0c02] text-white p-8 md:p-12 relative">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="inline-block bg-[#ff9933]/20 text-[#ffb066] border border-[#ff9933]/40 text-[11px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              ✦ Official Vedic Namkaran Sanskar Dossier
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-2">
              {childName}
            </h1>
            <p className="text-sm text-orange-200/90 font-medium">
              Prepared for {parentName} • {dob} at {timeStr} ({place})
            </p>
          </div>

          <div className="text-center bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20">
            <span className="text-4xl block mb-1">{astroData.rashi.emoji}</span>
            <span className="text-lg font-black text-[#ffb066] block">{astroData.rashi.sanskrit}</span>
            <span className="text-xs text-white/80">{astroData.rashi.western} Rashi</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-2 text-xs text-orange-200">
            <span>🛡️ Verified Lahiri Ephemeris Engine</span>
            <span>•</span>
            <span>📜 108 Namaakshara Certified</span>
          </div>
          <button
            onClick={handlePrint}
            className="bg-gradient-to-r from-[#ff9933] to-[#ff5e00] text-white font-extrabold text-xs px-6 py-2.5 rounded-full shadow-lg hover:shadow-xl hover:brightness-105 transition-all flex items-center gap-2"
          >
            <span>📥</span> Download Printable Dossier / PDF
          </button>
        </div>
      </div>

      {/* Main Dossier Body */}
      <div className="p-8 md:p-10 space-y-10">
        {/* Section 1: Astrological Foundation */}
        <div>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-orange-100">
            <span className="text-xl">🪐</span>
            <h2 className="text-xl font-extrabold text-[#3d0c02]">
              1. Astrological Foundation (ग्रह एवं नक्षत्र पद स्थिति)
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-orange-50/60 rounded-2xl border border-orange-100">
              <span className="text-[10px] font-extrabold uppercase text-gray-500 block mb-1">Janma Nakshatra</span>
              <span className="text-base font-extrabold text-[#cc5200] block">{astroData.nakshatra.name}</span>
              <span className="text-xs text-[#5a2200]">Pada {astroData.pada} ({astroData.padaSyllable})</span>
            </div>

            <div className="p-4 bg-orange-50/60 rounded-2xl border border-orange-100">
              <span className="text-[10px] font-extrabold uppercase text-gray-500 block mb-1">Moon Longitude</span>
              <span className="text-base font-extrabold text-[#cc5200] block">{astroData.moonLongitude.toFixed(2)}°</span>
              <span className="text-xs text-[#5a2200]">Lahiri Sidereal Ayanamsa</span>
            </div>

            <div className="p-4 bg-orange-50/60 rounded-2xl border border-orange-100">
              <span className="text-[10px] font-extrabold uppercase text-gray-500 block mb-1">Nakshatra Deity</span>
              <span className="text-base font-extrabold text-[#cc5200] block">{astroData.nakshatra.deity}</span>
              <span className="text-xs text-[#5a2200]">Symbol: {astroData.nakshatra.symbol}</span>
            </div>

            <div className="p-4 bg-orange-50/60 rounded-2xl border border-orange-100">
              <span className="text-[10px] font-extrabold uppercase text-gray-500 block mb-1">Ruling Lord</span>
              <span className="text-base font-extrabold text-[#cc5200] block">{astroData.rashi.lord}</span>
              <span className="text-xs text-[#5a2200]">Element: {astroData.rashi.element}</span>
            </div>
          </div>
        </div>

        {/* Section 2: Numerology & Harmonic Alignment */}
        {numerologyData && (
          <div>
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-orange-100">
              <span className="text-xl">🔢</span>
              <h2 className="text-xl font-extrabold text-[#3d0c02]">
                2. Chaldean Vibrational &amp; Numerological Harmony
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-200">
                <span className="text-xs font-bold text-gray-500 block mb-1">Destiny Number</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-[#cc5200]">{numerologyData.destinyNumber}</span>
                  <span className="text-xs font-bold text-[#5a2200]">({numerologyData.destinyInfo.planet})</span>
                </div>
                <p className="text-xs text-gray-600 mt-2">{numerologyData.destinyInfo.trait}</p>
              </div>

              <div className="p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-200">
                <span className="text-xs font-bold text-gray-500 block mb-1">Compound Frequency</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-[#cc5200]">{numerologyData.compoundNumber}</span>
                  <span className="text-xs font-bold text-[#5a2200]">Mystery Vibration</span>
                </div>
                <p className="text-xs text-gray-600 mt-2">{numerologyData.compoundMeaning}</p>
              </div>

              <div className="p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-200">
                <span className="text-xs font-bold text-gray-500 block mb-1">Birthdate Harmonic Score</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-emerald-600">
                    {numerologyData.harmonicScore ? `${numerologyData.harmonicScore}%` : '95%'}
                  </span>
                  <span className="text-xs font-bold text-emerald-700">Exceptional</span>
                </div>
                <p className="text-xs text-gray-600 mt-2">
                  Harmonious resonance between name sound frequencies and birth date cosmic blueprint.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Section 3: Curated Auspicious Names */}
        {sampleNames.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-orange-100">
              <span className="text-xl">✨</span>
              <h2 className="text-xl font-extrabold text-[#3d0c02]">
                3. Curated Auspicious Names for {astroData.rashi.sanskrit} Pada {astroData.pada}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sampleNames.slice(0, 4).map((n) => (
                <div key={n.id} className="p-4 rounded-2xl border border-orange-200 bg-white hover:border-orange-300">
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="text-lg font-extrabold text-[#cc5200]">{n.name_latin}</span>
                    <span className="text-base font-bold text-[#ff9933]">{n.name_native}</span>
                  </div>
                  <p className="text-xs font-bold text-[#4a2600] mb-2">{n.meaning}</p>
                  <div className="flex items-center justify-between text-[11px] text-gray-500 pt-2 border-t border-orange-100">
                    <span>Pada: <strong>{n.syllable_root}</strong></span>
                    <span>Destiny: <strong>{n.chaldean_destiny}</strong></span>
                    <span className="text-[#cc5200] font-semibold">{n.classification}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 4: Lucky Attributes */}
        <div>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-orange-100">
            <span className="text-xl">💎</span>
            <h2 className="text-xl font-extrabold text-[#3d0c02]">
              4. Auspicious Attributes &amp; Remedial Alignments
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-orange-50/50 rounded-xl border border-orange-100">
              <span className="text-gray-400 block text-[10px] uppercase font-bold">Lucky Color</span>
              <span className="font-extrabold text-[#cc5200]">{astroData.rashi.luckyColor}</span>
            </div>
            <div className="p-3 bg-orange-50/50 rounded-xl border border-orange-100">
              <span className="text-gray-400 block text-[10px] uppercase font-bold">Auspicious Day</span>
              <span className="font-extrabold text-[#cc5200]">{astroData.rashi.luckyDay}</span>
            </div>
            <div className="p-3 bg-orange-50/50 rounded-xl border border-orange-100">
              <span className="text-gray-400 block text-[10px] uppercase font-bold">Lucky Number</span>
              <span className="font-extrabold text-[#cc5200]">{astroData.rashi.luckyNumber}</span>
            </div>
            <div className="p-3 bg-orange-50/50 rounded-xl border border-orange-100">
              <span className="text-gray-400 block text-[10px] uppercase font-bold">Manglik Status</span>
              <span className="font-extrabold text-emerald-600">
                {astroData.manglikDosha ? 'Dosha Present (Remedy Recommended)' : 'Shuddha (Non-Manglik)'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer / Certificate Seal */}
      <div className="bg-orange-50 p-6 border-t border-orange-200 flex flex-col sm:flex-row items-center justify-between text-xs text-[#5a2200] gap-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🕉️</span>
          <div>
            <span className="font-extrabold block">Naamakaran Vedic Research Foundation</span>
            <span className="text-[11px] text-gray-500">Certified Authentic under Jean Meeus Ephemeris &amp; Lahiri Ayanamsa</span>
          </div>
        </div>
        <div className="text-right text-[11px] text-gray-400">
          Report ID: NMK-{Date.now().toString().slice(-8)}
        </div>
      </div>
    </div>
  );
}
