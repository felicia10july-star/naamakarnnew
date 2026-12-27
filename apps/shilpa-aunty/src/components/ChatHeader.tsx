'use client';

import { useState } from 'react';
import ShilpaAvatar from './ShilpaAvatar';
import { BRAND } from '@/lib/constants';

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
    <header className="sticky top-0 z-30 bg-gradient-to-r from-burgundy-800 via-burgundy-600 to-burgundy-800 text-cream-50 border-b border-gold-400/35 shadow-soft px-3 sm:px-5 h-16 flex items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <ShilpaAvatar size="md" showOnlineDot />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-base sm:text-lg font-bold leading-tight truncate text-cream-50">
              {BRAND.name}
            </h1>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-gold-400/20 border border-gold-300/40 text-gold-100 text-[10px] font-bold uppercase tracking-wider shrink-0">
              18+ AI
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-gold-100/90 leading-tight truncate">
            {BRAND.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Light mode' : 'Dark mode'}
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-gold-300/30 flex items-center justify-center text-gold-100 transition-colors cursor-pointer"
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
                  : 'bg-white/10 hover:bg-white/20 border-gold-300/35 text-cream-50'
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
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-cream-50 text-xs font-bold flex items-center justify-center cursor-pointer"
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
