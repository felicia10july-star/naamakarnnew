'use client';

import ShilpaAvatar from './ShilpaAvatar';
import { BRAND, QUICK_START_PROMPTS } from '@/lib/constants';

interface WelcomeScreenProps {
  onSelectPrompt: (prompt: string) => void;
}

const PROMPT_ICONS = ['😉', '🌹', '✨', '💔'] as const;

export default function WelcomeScreen({ onSelectPrompt }: WelcomeScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-8 sm:py-12 max-w-2xl mx-auto text-center msg-animate-in">
      {/* Welcome Card */}
      <div className="w-full rounded-3xl bg-white/85 dark:bg-[#241319]/90 border border-gold-400/35 shadow-soft backdrop-blur-sm p-6 sm:p-8 mb-6">
        <div className="flex justify-center mb-4">
          <ShilpaAvatar size="xl" showOnlineDot />
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy-800 dark:text-gold-200 mb-2">
          Namaste beta, welcome!
        </h2>
        <p className="text-sm sm:text-[15px] leading-relaxed text-burgundy-900/85 dark:text-cream-100/85 max-w-md mx-auto mb-4">
          Main hoon <strong>{BRAND.name}</strong> — dating, office crushes, shaadi ke baad romance,
          ya bedroom confidence — jo bhi mann mein ho, bina kisi jhijhak ke poochho. No judgment,
          100% private.
        </p>

        <div className="inline-flex flex-wrap justify-center items-center gap-2 text-[11px] font-semibold text-burgundy-700 dark:text-gold-200/90">
          <span className="px-2.5 py-1 rounded-full bg-burgundy-50 dark:bg-burgundy-900/50 border border-burgundy-200/60 dark:border-gold-400/25">
            English + Hinglish
          </span>
          <span className="px-2.5 py-1 rounded-full bg-burgundy-50 dark:bg-burgundy-900/50 border border-burgundy-200/60 dark:border-gold-400/25">
            Anonymous • No Login
          </span>
          <span className="px-2.5 py-1 rounded-full bg-gold-100/80 dark:bg-gold-500/15 border border-gold-400/40 text-burgundy-800 dark:text-gold-200">
            Session-Only History
          </span>
        </div>
      </div>

      {/* Quick-Start Chips */}
      <div className="w-full">
        <p className="text-[11px] font-bold uppercase tracking-widest text-burgundy-700/80 dark:text-gold-300/80 mb-3">
          Shuru karne ke liye tap karo
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
          {QUICK_START_PROMPTS.map((prompt, idx) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSelectPrompt(prompt)}
              className="group min-h-[54px] px-4 py-3 rounded-2xl bg-white/90 dark:bg-[#241319]/90 hover:bg-burgundy-50 dark:hover:bg-burgundy-900/50 border border-burgundy-200/70 dark:border-gold-400/30 hover:border-gold-400 shadow-sm transition-all flex items-center gap-3 text-sm font-medium text-burgundy-950 dark:text-cream-100 cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="w-8 h-8 rounded-xl bg-burgundy-100/80 dark:bg-burgundy-900/70 flex items-center justify-center text-base shrink-0 group-hover:scale-105 transition-transform"
              >
                {PROMPT_ICONS[idx]}
              </span>
              <span className="leading-snug">{prompt}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
