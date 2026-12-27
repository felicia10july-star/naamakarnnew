'use client';

import { useState } from 'react';
import Link from 'next/link';
import ShilpaAvatar from './ShilpaAvatar';
import { SHILPA_BRAND } from '@/lib/shilpa/constants';

interface ChatHeaderProps {
  hasMessages: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onClearChat: () => void;
}

export default function ChatHeader({
  hasMessages,
  isDark,
  onToggleTheme,
  onClearChat,
}: ChatHeaderProps) {
  const [confirmingClear, setConfirmingClear] = useState(false);

  const handleClearClick = () => {
    if (!confirmingClear) {
      setConfirmingClear(true);
      return;
    }
    onClearChat();
    setConfirmingClear(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-gradient-to-r from-[#5A1229] via-[#8B1E3F] to-[#5A1229] text-[#FFFDF9] border-b border-[#D4AF37]/40 shadow-md px-3 sm:px-5 h-16 flex items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <Link
          href="/en"
          aria-label="Back to Naamakaran home"
          title="Back to Naamakaran"
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/10 hover:bg-white/20 border border-[#D4AF37]/30 flex items-center justify-center text-[#FAF1D6] no-underline shrink-0 text-sm"
        >
          ←
        </Link>
        <ShilpaAvatar size="md" showOnlineDot />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-base sm:text-lg font-bold leading-tight truncate text-[#FFFDF9] m-0">
              {SHILPA_BRAND.name}
            </h1>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-[#D4AF37]/20 border border-[#E6C665]/40 text-[#FAF1D6] text-[10px] font-bold uppercase tracking-wider shrink-0">
              18+ AI
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-[#FAF1D6]/90 leading-tight truncate m-0">
            {SHILPA_BRAND.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Light mode' : 'Dark mode'}
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-[#E6C665]/35 flex items-center justify-center text-[#FAF1D6] transition-colors cursor-pointer"
        >
          {isDark ? (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
            </svg>
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
            </svg>
          )}
        </button>

        {hasMessages && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleClearClick}
              className={`min-h-[40px] px-3 rounded-full text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                confirmingClear
                  ? 'bg-red-600 hover:bg-red-700 border-red-300 text-white'
                  : 'bg-white/10 hover:bg-white/20 border-[#E6C665]/35 text-[#FFFDF9]'
              }`}
              aria-label={confirmingClear ? 'Confirm clearing chat history' : 'Clear Chat'}
            >
              {confirmingClear ? 'Confirm?' : 'Clear Chat'}
            </button>
            {confirmingClear && (
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                aria-label="Cancel clear chat"
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-[#FFFDF9] text-xs font-bold flex items-center justify-center cursor-pointer border-none"
              >
                ×
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
