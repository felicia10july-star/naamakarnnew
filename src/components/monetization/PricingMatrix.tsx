'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface Props {
  lang?: string;
  onSelectTier?: (tier: 'Free' | 'Report' | 'Consultation') => void;
}

export default function PricingMatrix({ lang = 'en', onSelectTier }: Props) {
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [isAnnual, setIsAnnual] = useState(false);

  const pricing = {
    INR: {
      free: '₹0',
      report: '₹499',
      consultation: '₹1,999',
    },
    USD: {
      free: '$0',
      report: '$9',
      consultation: '$29',
    }
  };

  const currentPrices = pricing[currency];

  return (
    <section className="py-12 px-4 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="inline-block bg-orange-100 text-[#cc5200] text-xs font-extrabold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
          🌸 Vedic Naming &amp; Kundli Packages
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[#3d0c02] mb-3">
          Choose the Perfect Sacred Start for Your Baby
        </h2>
        <p className="text-sm text-[#5a2200]">
          From instant automated Nakshatra calculations to personalized 15-page Jyotish dossiers and direct Acharya consultations.
        </p>

        {/* Currency Switcher */}
        <div className="inline-flex items-center bg-orange-50 border border-orange-200 p-1 rounded-full mt-6">
          <button
            onClick={() => setCurrency('INR')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              currency === 'INR'
                ? 'bg-gradient-to-r from-[#ff9933] to-[#ff5e00] text-white shadow-sm'
                : 'text-[#5a2200] hover:text-[#cc5200]'
            }`}
          >
            🇮🇳 INR (₹)
          </button>
          <button
            onClick={() => setCurrency('USD')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              currency === 'USD'
                ? 'bg-gradient-to-r from-[#ff9933] to-[#ff5e00] text-white shadow-sm'
                : 'text-[#5a2200] hover:text-[#cc5200]'
            }`}
          >
            🌍 USD / Global ($)
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* Tier 1: Free */}
        <div className="card p-6 flex flex-col justify-between border border-orange-200 hover:border-orange-300 transition-all bg-white" style={{ animation: 'none' }}>
          <div>
            <div className="mb-4">
              <span className="text-xs font-extrabold uppercase tracking-wider text-gray-500">Tier 1</span>
              <h3 className="text-xl font-extrabold text-[#3d0c02] mt-1">Free Kundli &amp; Syllables</h3>
              <p className="text-xs text-[#5a2200] mt-1">Instant calculation for immediate family name brainstorming.</p>
            </div>

            <div className="mb-6">
              <span className="text-3xl font-black text-[#cc5200]">{currentPrices.free}</span>
              <span className="text-xs text-gray-400 font-medium ml-1">forever free</span>
            </div>

            <ul className="space-y-2.5 text-xs text-[#4a2600] mb-6">
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                Exact Janma Rashi &amp; Janma Nakshatra
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                4-Pada Namaakshara Starting Syllables
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                Chaldean Destiny Number Checker
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                Full access to 1,000+ public name directory
              </li>
            </ul>
          </div>

          <Link
            href={`/${lang}/name-starting-letter-by-dob-time`}
            className="w-full text-center block bg-orange-50 border border-orange-300 text-[#cc5200] font-bold text-xs py-3 rounded-xl hover:bg-orange-100 transition-all no-underline"
          >
            Start Free Calculation →
          </Link>
        </div>

        {/* Tier 2: Comprehensive Dossier (POPULAR) */}
        <div className="card p-6 flex flex-col justify-between border-2 border-[#ff9933] shadow-xl bg-gradient-to-b from-white to-orange-50/40 relative" style={{ animation: 'none' }}>
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#ff9933] to-[#ff5e00] text-white text-[10px] font-black uppercase tracking-widest px-3 py-0.5 rounded-full shadow">
            ⭐ Most Recommended
          </div>

          <div>
            <div className="mb-4 mt-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#cc5200]">Tier 2</span>
              <h3 className="text-xl font-extrabold text-[#3d0c02] mt-1">Vedic Naming Dossier</h3>
              <p className="text-xs text-[#5a2200] mt-1">15-Page Personalized Astrological &amp; Numerological Report.</p>
            </div>

            <div className="mb-6">
              <span className="text-3xl font-black text-[#cc5200]">{currentPrices.report}</span>
              <span className="text-xs text-gray-400 font-medium ml-1">one-time report</span>
            </div>

            <ul className="space-y-2.5 text-xs text-[#4a2600] mb-6">
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <strong>Full 15-Page Kundli &amp; Namkaran PDF Dossier</strong>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                50 Handpicked Auspicious Names with Sanskrit Etymology
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                Chaldean Compound Vibrations &amp; Birthdate Harmonic Score
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                Ascendant (Lagna), Dasha Timeline &amp; Lucky Direction/Stone
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                High-Resolution Printable Keepsake Certificate
              </li>
            </ul>
          </div>

          <button
            onClick={() => onSelectTier ? onSelectTier('Report') : null}
            className="w-full text-center bg-gradient-to-r from-[#ff9933] to-[#ff5e00] text-white font-extrabold text-xs py-3 rounded-xl hover:shadow-lg hover:brightness-105 transition-all shadow-md"
          >
            Get Personalized Dossier ({currentPrices.report}) ✨
          </button>
        </div>

        {/* Tier 3: VIP Consultation */}
        <div className="card p-6 flex flex-col justify-between border border-orange-200 hover:border-orange-300 transition-all bg-white" style={{ animation: 'none' }}>
          <div>
            <div className="mb-4">
              <span className="text-xs font-extrabold uppercase tracking-wider text-purple-600">Tier 3</span>
              <h3 className="text-xl font-extrabold text-[#3d0c02] mt-1">VIP 1-on-1 Consultation</h3>
              <p className="text-xs text-[#5a2200] mt-1">Direct live session with senior Vedic Astrologer &amp; Sanskrit Scholar.</p>
            </div>

            <div className="mb-6">
              <span className="text-3xl font-black text-[#cc5200]">{currentPrices.consultation}</span>
              <span className="text-xs text-gray-400 font-medium ml-1">full consultation</span>
            </div>

            <ul className="space-y-2.5 text-xs text-[#4a2600] mb-6">
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <strong>Includes Complete 15-Page Dossier (Tier 2)</strong>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                30-Minute 1-on-1 Video Consultation with Acharya
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                Custom Family Name Blender Compatibility Analysis
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                Personalized Namkaran Sanskar Muhurat Timings
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                WhatsApp support for follow-up naming queries
              </li>
            </ul>
          </div>

          <button
            onClick={() => onSelectTier ? onSelectTier('Consultation') : null}
            className="w-full text-center bg-[#3d0c02] text-white font-extrabold text-xs py-3 rounded-xl hover:bg-[#5a2200] transition-all"
          >
            Book Acharya Session ({currentPrices.consultation}) 🌸
          </button>
        </div>
      </div>
    </section>
  );
}
