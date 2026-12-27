'use client';

import ShilpaAvatar from './ShilpaAvatar';
import { SHILPA_BRAND, SHILPA_QUICK_START_PROMPTS } from '@/lib/shilpa/constants';

interface WelcomeScreenProps {
  isDark: boolean;
  onSelectPrompt: (prompt: string) => void;
}

const PROMPT_ICONS = ['😉', '🌹', '✨', '💔'] as const;

export default function WelcomeScreen({ isDark, onSelectPrompt }: WelcomeScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-8 sm:py-12 max-w-2xl mx-auto text-center shilpa-msg-in">
      <div
        className={`w-full rounded-3xl border border-[#D4AF37]/40 shadow-lg backdrop-blur-sm p-6 sm:p-8 mb-6 ${
          isDark ? 'bg-[#241319]/92 text-[#F8EFF2]' : 'bg-white/90 text-[#2B141C]'
        }`}
      >
        <div className="flex justify-center mb-4">
          <ShilpaAvatar size="xl" showOnlineDot />
        </div>

        <h2
          className={`font-serif text-2xl sm:text-3xl font-bold mb-2 mt-0 ${
            isDark ? 'text-[#F2DE9E]' : 'text-[#5A1229]'
          }`}
        >
          Namaste beta, welcome!
        </h2>
        <p
          className={`text-sm sm:text-[15px] leading-relaxed max-w-md mx-auto mb-4 ${
            isDark ? 'text-[#F6EADB]/85' : 'text-[#3D0C1C]/85'
          }`}
        >
          Main hoon <strong>{SHILPA_BRAND.name}</strong> — dating, office crushes, shaadi ke baad
          romance, ya bedroom confidence — jo bhi mann mein ho, bina kisi jhijhak ke poochho. No
          judgment, 100% private.
        </p>

        <div className="inline-flex flex-wrap justify-center items-center gap-2 text-[11px] font-semibold">
          <span
            className={`px-2.5 py-1 rounded-full border ${
              isDark
                ? 'bg-[#3D0C1C]/60 border-[#D4AF37]/30 text-[#F2DE9E]'
                : 'bg-[#FDF2F4] border-[#F4C1CE] text-[#721734]'
            }`}
          >
            English + Hinglish
          </span>
          <span
            className={`px-2.5 py-1 rounded-full border ${
              isDark
                ? 'bg-[#3D0C1C]/60 border-[#D4AF37]/30 text-[#F2DE9E]'
                : 'bg-[#FDF2F4] border-[#F4C1CE] text-[#721734]'
            }`}
          >
            Anonymous • No Login
          </span>
          <span
            className={`px-2.5 py-1 rounded-full border border-[#D4AF37]/45 ${
              isDark ? 'bg-[#D4AF37]/15 text-[#F2DE9E]' : 'bg-[#FAF1D6] text-[#5A1229]'
            }`}
          >
            Session-Only History
          </span>
        </div>
      </div>

      <div className="w-full">
        <p
          className={`text-[11px] font-bold uppercase tracking-widest mb-3 ${
            isDark ? 'text-[#E6C665]/85' : 'text-[#721734]/85'
          }`}
        >
          Shuru karne ke liye tap karo
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
          {SHILPA_QUICK_START_PROMPTS.map((prompt, idx) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSelectPrompt(prompt)}
              className={`group min-h-[54px] px-4 py-3 rounded-2xl border shadow-sm transition-all flex items-center gap-3 text-sm font-medium cursor-pointer ${
                isDark
                  ? 'bg-[#241319]/92 hover:bg-[#3D0C1C]/65 border-[#D4AF37]/30 hover:border-[#D4AF37] text-[#F8EFF2]'
                  : 'bg-white/95 hover:bg-[#FDF2F4] border-[#F4C1CE] hover:border-[#D4AF37] text-[#2B141C]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0 group-hover:scale-105 transition-transform ${
                  isDark ? 'bg-[#3D0C1C]' : 'bg-[#FBE4E9]'
                }`}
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
