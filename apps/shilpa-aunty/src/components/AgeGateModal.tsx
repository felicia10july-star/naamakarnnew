'use client';

import { useState } from 'react';
import ShilpaAvatar from './ShilpaAvatar';
import { BRAND } from '@/lib/constants';

interface AgeGateModalProps {
  onConfirm: () => void;
}

export default function AgeGateModal({ onConfirm }: AgeGateModalProps) {
  const [acknowledged, setAcknowledged] = useState(false);
  const [underAgeBlocked, setUnderAgeBlocked] = useState(false);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-burgundy-950/85 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-3xl bg-cream-50 dark:bg-[#241319] border border-gold-400/40 shadow-2xl overflow-hidden msg-animate-in">
        {/* Top accent banner */}
        <div className="bg-gradient-to-br from-burgundy-700 via-burgundy-600 to-burgundy-800 px-6 pt-6 pb-5 text-center border-b border-gold-400/35">
          <ShilpaAvatar size="lg" showOnlineDot className="mx-auto mb-3" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-400/20 border border-gold-300/40 text-gold-100 text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>18+ Adults Only</span>
          </div>
          <h1
            id="age-gate-title"
            className="font-serif text-2xl font-bold text-cream-50 tracking-tight"
          >
            Welcome to {BRAND.name}
          </h1>
          <p className="text-xs text-gold-100/90 mt-1">{BRAND.subtitle}</p>
        </div>

        <div className="p-6 space-y-5">
          {underAgeBlocked ? (
            <div className="text-center space-y-4 py-2">
              <div className="w-12 h-12 rounded-full bg-burgundy-100 dark:bg-burgundy-900/60 text-burgundy-700 dark:text-gold-200 flex items-center justify-center mx-auto text-xl">
                🔒
              </div>
              <p className="text-sm leading-relaxed text-burgundy-900 dark:text-cream-100 font-medium">
                Sorry, {BRAND.name} covers mature relationship and intimacy topics intended strictly
                for adults aged <strong>18 and above</strong>. Please close this tab.
              </p>
              <button
                type="button"
                onClick={() => setUnderAgeBlocked(false)}
                className="text-xs font-semibold text-burgundy-600 dark:text-gold-300 underline hover:opacity-80 cursor-pointer"
              >
                Go back
              </button>
            </div>
          ) : (
            <>
              <div className="rounded-2xl bg-burgundy-50/90 dark:bg-burgundy-900/35 border border-burgundy-200/70 dark:border-gold-400/20 p-4 text-xs leading-relaxed text-burgundy-900 dark:text-cream-100/90 space-y-2">
                <p>
                  This space discusses candid adult topics including dating, relationships,
                  marriage, and consensual sexual wellness in English and Hinglish.
                </p>
                <p className="font-medium">
                  <strong>Anonymous &amp; Private:</strong> No login is required. Your messages stay
                  only in this browser tab&apos;s <code className="text-[11px]">sessionStorage</code>.
                </p>
              </div>

              <label
                htmlFor="shilpa-age-checkbox"
                className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-xl border border-gold-400/35 bg-white dark:bg-[#1a0d12] hover:border-burgundy-500 transition-colors"
              >
                <input
                  id="shilpa-age-checkbox"
                  type="checkbox"
                  checked={acknowledged}
                  onChange={(e) => setAcknowledged(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 rounded accent-[#8B1E3F] cursor-pointer"
                />
                <span className="text-xs leading-relaxed text-burgundy-950 dark:text-cream-100">
                  I confirm that I am <strong>18 years of age or older</strong>, and I understand that{' '}
                  {BRAND.name} is an <strong>AI advisor</strong> — not a licensed therapist,
                  counselor, or medical doctor.
                </span>
              </label>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={!acknowledged}
                  onClick={onConfirm}
                  className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-burgundy-600 via-burgundy-700 to-burgundy-600 hover:from-burgundy-700 hover:to-burgundy-800 disabled:opacity-45 disabled:cursor-not-allowed text-cream-50 font-bold text-sm shadow-soft border border-gold-400/35 transition-all cursor-pointer"
                >
                  Yes, I&apos;m 18+ — Enter Chat
                </button>
                <button
                  type="button"
                  onClick={() => setUnderAgeBlocked(true)}
                  className="w-full min-h-[44px] rounded-2xl bg-transparent hover:bg-burgundy-100/70 dark:hover:bg-burgundy-900/40 text-burgundy-700 dark:text-gold-200/80 font-semibold text-xs transition-colors cursor-pointer"
                >
                  I am under 18 — Leave
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
