'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { NameRecord, getNativeScript } from '@/lib/names-db';
import { RashiData } from '@/lib/astro';

interface Props {
  names: NameRecord[];
  rashi: RashiData;
  lang: string;
}

export default function RashiNamesDirectory({ names, rashi, lang }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGender, setSelectedGender] = useState<'All' | 'Boy' | 'Girl' | 'Unisex'>('All');
  const [selectedClassification, setSelectedClassification] = useState<string>('All');
  const [selectedSyllable, setSelectedSyllable] = useState<string>('All');
  const [selectedChaldean, setSelectedChaldean] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'name' | 'popularity' | 'chaldean' | 'length'>('name');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 24;

  const filteredNames = useMemo(() => {
    return names.filter((n) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesLatin = n.name_latin.toLowerCase().includes(q);
        const matchesNative = n.name_native.includes(q);
        const matchesIast = (n.iast || '').toLowerCase().includes(q);
        const matchesMeaning = n.meaning.toLowerCase().includes(q);
        if (!matchesLatin && !matchesNative && !matchesIast && !matchesMeaning) {
          return false;
        }
      }

      // Gender
      if (selectedGender !== 'All') {
        if (selectedGender === 'Boy' && n.gender !== 'Boy' && n.gender !== 'Unisex') return false;
        if (selectedGender === 'Girl' && n.gender !== 'Girl' && n.gender !== 'Unisex') return false;
        if (selectedGender === 'Unisex' && n.gender !== 'Unisex') return false;
      }

      // Classification
      if (selectedClassification !== 'All' && n.classification !== selectedClassification) {
        return false;
      }

      // Syllable
      if (selectedSyllable !== 'All' && n.syllable_root !== selectedSyllable) {
        return false;
      }

      // Chaldean
      if (selectedChaldean !== 'All' && n.chaldean_destiny !== parseInt(selectedChaldean, 10)) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'name') return a.name_latin.localeCompare(b.name_latin);
      if (sortBy === 'popularity') return (b.modernPopularityScore || 80) - (a.modernPopularityScore || 80);
      if (sortBy === 'chaldean') return a.chaldean_destiny - b.chaldean_destiny;
      if (sortBy === 'length') return a.name_latin.length - b.name_latin.length;
      return 0;
    });
  }, [names, searchQuery, selectedGender, selectedClassification, selectedSyllable, selectedChaldean, sortBy]);

  const totalPages = Math.ceil(filteredNames.length / pageSize) || 1;
  const paginatedNames = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredNames.slice(start, start + pageSize);
  }, [filteredNames, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    const el = document.getElementById('names-directory-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="names-directory-section" className="space-y-6">
      {/* Directory Title & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-orange-50 to-amber-50 p-6 rounded-2xl border border-orange-200">
        <div>
          <h2 className="text-2xl font-extrabold text-[#9e3c00]">
            📖 {rashi.sanskrit} Rashi Names Explorer
          </h2>
          <p className="text-sm text-[#5a2200]">
            Showing <strong className="text-[#9e3c00]">{filteredNames.length}</strong> profiled names for {rashi.sanskrit} ({rashi.western})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="rashi-sort-select" className="text-xs font-bold text-[#5a2200]">Sort by:</label>
          <select
            id="rashi-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-xs font-semibold bg-white border border-orange-200 rounded-lg px-3 py-2 text-[#4a2600] focus:outline-none focus:ring-2 focus:ring-[#c84300]"
          >
            <option value="name">Alphabetical (A-Z)</option>
            <option value="popularity">Modern Popularity</option>
            <option value="chaldean">Chaldean Destiny Number</option>
            <option value="length">Short Names (Brevity)</option>
          </select>
        </div>
      </div>

      {/* Filter Control Bar */}
      <div className="card p-5 bg-white space-y-4" style={{ animation: 'none' }}>
        {/* Search Bar */}
        <div className="relative">
          <label htmlFor="rashi-name-search" className="sr-only">
            Search {rashi.sanskrit} names
          </label>
          <input
            id="rashi-name-search"
            aria-label={`Search ${rashi.sanskrit} names by English, Devanagari, or meaning`}
            type="text"
            placeholder={`Search ${rashi.sanskrit} names by English, Devanagari, or meaning...`}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-orange-50/50 border border-orange-200 rounded-xl px-4 py-3 pl-10 text-sm text-[#4a2600] focus:outline-none focus:ring-2 focus:ring-[#c84300] placeholder-gray-600"
          />
          <span className="absolute left-3.5 top-3.5 text-gray-600" aria-hidden="true">🔍</span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-3 text-xs text-gray-600 hover:text-gray-800 font-bold"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-orange-100">
          {/* Gender Filter */}
          <div>
            <label htmlFor="rashi-filter-gender" className="block text-[11px] font-extrabold uppercase tracking-wider text-[#9e3c00] mb-1">
              Gender
            </label>
            <select
              id="rashi-filter-gender"
              value={selectedGender}
              onChange={(e) => {
                setSelectedGender(e.target.value as any);
                setCurrentPage(1);
              }}
              className="w-full text-xs bg-orange-50/50 border border-orange-200 rounded-lg p-2 text-[#4a2600] font-semibold"
            >
              <option value="All">All Genders</option>
              <option value="Boy">👦 Boys</option>
              <option value="Girl">👧 Girls</option>
              <option value="Unisex">✨ Unisex</option>
            </select>
          </div>

          {/* Syllable Filter */}
          <div>
            <label htmlFor="rashi-filter-syllable" className="block text-[11px] font-extrabold uppercase tracking-wider text-[#9e3c00] mb-1">
              Syllable
            </label>
            <select
              id="rashi-filter-syllable"
              value={selectedSyllable}
              onChange={(e) => {
                setSelectedSyllable(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full text-xs bg-orange-50/50 border border-orange-200 rounded-lg p-2 text-[#4a2600] font-semibold"
            >
              <option value="All">All Syllables</option>
              {rashi.syllables.map((s) => (
                <option key={s} value={s}>
                  Starts with &quot;{s}&quot;
                </option>
              ))}
            </select>
          </div>

          {/* Classification Filter */}
          <div>
            <label htmlFor="rashi-filter-classification" className="block text-[11px] font-extrabold uppercase tracking-wider text-[#9e3c00] mb-1">
              Style / Origin
            </label>
            <select
              id="rashi-filter-classification"
              value={selectedClassification}
              onChange={(e) => {
                setSelectedClassification(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full text-xs bg-orange-50/50 border border-orange-200 rounded-lg p-2 text-[#4a2600] font-semibold"
            >
              <option value="All">All Styles</option>
              <option value="Modern">✨ Modern Sanskrit</option>
              <option value="Traditional">🏛️ Traditional Vedic</option>
              <option value="Mythological">📜 Scriptural &amp; Epics</option>
            </select>
          </div>

          {/* Chaldean Number */}
          <div>
            <label htmlFor="rashi-filter-chaldean" className="block text-[11px] font-extrabold uppercase tracking-wider text-[#9e3c00] mb-1">
              Chaldean Destiny
            </label>
            <select
              id="rashi-filter-chaldean"
              value={selectedChaldean}
              onChange={(e) => {
                setSelectedChaldean(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full text-xs bg-orange-50/50 border border-orange-200 rounded-lg p-2 text-[#4a2600] font-semibold"
            >
              <option value="All">All Destiny Numbers</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <option key={n} value={n.toString()}>
                  Destiny {n}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Names Cards Grid */}
      {paginatedNames.length === 0 ? (
        <div className="card p-12 text-center bg-orange-50/50 border-dashed border-2 border-orange-200">
          <p className="text-4xl mb-2">🔍</p>
          <h3 className="text-lg font-extrabold text-[#9e3c00] mb-1">No names match your active filters</h3>
          <p className="text-xs text-[#5a2200] mb-4">Try clearing the search query or changing the filter selections.</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedGender('All');
              setSelectedClassification('All');
              setSelectedSyllable('All');
              setSelectedChaldean('All');
            }}
            className="inline-block bg-[#9e3c00] text-white font-bold text-xs px-4 py-2 rounded-full hover:bg-[#7d2e00] transition-all"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedNames.map((n) => {
            const nativeScript = getNativeScript(n, lang);
            return (
              <div
                key={n.id}
                className="card p-5 flex flex-col justify-between hover:border-orange-300 hover:shadow-md transition-all bg-white"
                style={{ animation: 'none' }}
              >
                <div>
                  {/* Top Bar: Name & Native Script */}
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <Link
                      href={`/en/name/${n.id}`}
                      className="text-xl font-extrabold text-[#9e3c00] hover:text-[#5a2200] transition-colors no-underline"
                    >
                      {n.name_latin}
                    </Link>
                    <span className="text-base font-bold text-[#9e3c00]">{nativeScript}</span>
                  </div>

                  {/* IAST & Pronunciation */}
                  <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                    {n.iast && <span className="italic font-serif text-[#703f1e]">{n.iast}</span>}
                    {n.pronunciation && <span>• {n.pronunciation}</span>}
                  </div>

                  {/* Meaning */}
                  <p className="text-sm font-bold text-[#4a2600] mb-3 leading-snug">{n.meaning}</p>

                  {/* Cultural Context / Etymology snippet */}
                  {n.cultural_context && (
                    <div className="mb-3 p-2.5 bg-orange-50/60 rounded-xl border border-orange-100">
                      <span className="text-[10px] font-extrabold text-[#9e3c00] uppercase tracking-wide block mb-0.5">
                        📜 Heritage &amp; Etymology:
                      </span>
                      <p className="text-xs text-[#5a2200] leading-relaxed line-clamp-3">
                        {n.cultural_context}
                      </p>
                    </div>
                  )}
                </div>

                {/* Bottom Badges */}
                <div className="pt-3 border-t border-orange-100 space-y-2">
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <span className="bg-orange-100 text-[#9e3c00] px-2 py-0.5 rounded-md">
                      {n.gender === 'Boy' ? '👦 Boy' : n.gender === 'Girl' ? '👧 Girl' : '✨ Unisex'}
                    </span>
                    <span className="bg-amber-100 text-[#5a2200] px-2 py-0.5 rounded-md">
                      Pada: {n.syllable_root}
                    </span>
                    <span className="bg-yellow-100 text-[#5a2200] px-2 py-0.5 rounded-md">
                      Destiny: {n.chaldean_destiny}
                    </span>
                    <span className="bg-orange-50 text-[#9e3c00] px-2 py-0.5 rounded-md border border-orange-100">
                      {n.classification}
                    </span>
                    {n.nriFriendly && (
                      <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md border border-emerald-200">
                        🌍 Global / NRI
                      </span>
                    )}
                  </div>

                  {/* View Details Link */}
                  <div className="flex items-center justify-between pt-1">
                    {n.nakshatra && (
                      <span className="text-[11px] text-gray-600 font-medium">
                        ⭐ {n.nakshatra}
                      </span>
                    )}
                    <Link
                      href={`/en/name/${n.id}`}
                      className="text-xs font-extrabold text-[#9e3c00] hover:underline no-underline flex items-center gap-1"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-6">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1.5 text-xs font-bold rounded-lg border border-orange-200 text-[#cc5200] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-orange-50 transition-colors"
          >
            ← Previous
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
              // Show first, last, and window around current page
              if (p === 1 || p === totalPages || (p >= currentPage - 2 && p <= currentPage + 2)) {
                return (
                  <button
                    key={p}
                    onClick={() => handlePageChange(p)}
                    className={`w-8 h-8 text-xs font-extrabold rounded-lg transition-all ${
                      currentPage === p
                        ? 'bg-gradient-to-br from-[#ff9933] to-[#ff5e00] text-white shadow-sm'
                        : 'text-[#5a2200] hover:bg-orange-100'
                    }`}
                  >
                    {p}
                  </button>
                );
              }
              if (p === currentPage - 3 || p === currentPage + 3) {
                return <span key={p} className="text-gray-400 text-xs px-1">...</span>;
              }
              return null;
            })}
          </div>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 text-xs font-bold rounded-lg border border-orange-200 text-[#cc5200] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-orange-50 transition-colors"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
