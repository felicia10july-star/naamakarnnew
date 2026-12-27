'use client';

import { useState } from 'react';
import Link from 'next/link';
import ShilpaAvatar from './ShilpaAvatar';
import { SHILPA_BRAND } from '@/lib/shilpa/constants';

interface AgeGateModalProps {
  isDark: boolean;
  onConfirm: () => void;
}

export default function AgeGateModal({ isDark, onConfirm }: AgeGateModalProps) {
  const [acknowledged, setAcknowledged] = useState(false);
  const [underAgeBlocked, setUnderAgeBlocked] = useState(false);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shilpa-age-gate-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#260711]/85 backdrop-blur-md"
    >
      <div
        className={`w-full max-w-md rounded-3xl border border-[#D4AF37]/45 shadow-2xl overflow-hidden shilpa-msg-in ${
          isDark ? 'bg-[#241319] text-[#F8EFF2]' : 'bg-[#FFFDF9] text-[#2B141C]'
        }`}
      >
        <div className="bg-gradient-to-br from-[#721734] via-[#8B1E3F] to-[#5A1229] px-6 pt-6 pb-5 text-center border-b border-[#D4AF37]/35">
          <ShilpaAvatar size="lg" showOnlineDot className="mx-auto mb-3" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#E6C665]/40 text-[#FAF1D6] text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>18+ Adults Only</span>
          </div>
          <h1
            id="shilpa-age-gate-title"
            className="font-serif text-2xl font-bold text-[#FFFDF9] tracking-tight m-0"
          >
            Welcome to {SHILPA_BRAND.name}
          </h1>
          <p className="text-xs text-[#FAF1D6]/90 mt-1 mb-0">{SHILPA_BRAND.subtitle}</p>
        </div>

        <div className="p-6 space-y-5">
          {underAgeBlocked ? (
            <div className="text-center space-y-4 py-2">
              <div className="w-12 h-12 rounded-full bg-[#FBE4E9] text-[#721734] flex items-center justify-center mx-auto text-xl">
                🔒
              </div>
              <p className="text-sm leading-relaxed font-medium m-0">
                Sorry, {SHILPA_BRAND.name} covers mature relationship and intimacy topics intended
                strictly for adults aged <strong>18 and above</strong>.
              </p>
              <div className="flex flex-col gap-2">
                <Link
                  href="/en"
                  className="inline-flex items-center justify-center min-h-[44px] rounded-2xl bg-[#8B1E3F] text-[#FFFDF9] font-bold text-xs no-underline hover:bg-[#721734]"
                >
                  Return to Naamakaran Home
                </Link>
                <button
                  type="button"
                  onClick={() => setUnderAgeBlocked(false)}
                  className={`text-xs font-semibold underline cursor-pointer bg-transparent border-none ${
                    isDark ? 'text-[#E6C665]' : 'text-[#8B1E3F]'
                  }`}
                >
                  Go back
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                className={`rounded-2xl border p-4 text-xs leading-relaxed space-y-2 ${
                  isDark
                    ? 'bg-[#3D0C1C]/45 border-[#D4AF37]/25 text-[#F6EADB]'
                    : 'bg-[#FDF2F4] border-[#F4C1CE] text-[#3D0C1C]'
                }`}
              >
                <p className="m-0">
                  This space discusses candid adult topics including dating, relationships,
                  marriage, and consensual sexual wellness in English and Hinglish.
                </p>
                <p className="font-medium m-0">
                  <strong>Anonymous &amp; Private:</strong> No login is required. Your messages stay
                  only in this browser tab&apos;s <code className="text-[11px]">sessionStorage</code>.
                </p>
              </div>

              <label
                htmlFor="shilpa-age-checkbox"
                className={`flex items-start gap-3 cursor-pointer select-none p-3 rounded-xl border border-[#D4AF37]/40 transition-colors ${
                  isDark ? 'bg-[#190d12] text-[#F8EFF2]' : 'bg-white text-[#2B141C]'
                }`}
              >
                <input
                  id="shilpa-age-checkbox"
                  type="checkbox"
                  checked={acknowledged}
                  onChange={(e) => setAcknowledged(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 rounded accent-[#8B1E3F] cursor-pointer"
                />
                <span className="text-xs leading-relaxed">
                  I confirm that I am <strong>18 years of age or older</strong>, and I understand that{' '}
                  {SHILPA_BRAND.name} is an <strong>AI advisor</strong> — not a licensed therapist,
                  counselor, or medical doctor.
                </span>
              </label>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={!acknowledged}
                  onClick={onConfirm}
                  className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#8B1E3F] via-[#721734] to-[#8B1E3F] hover:from-[#721734] hover:to-[#5A1229] disabled:opacity-45 disabled:cursor-not-allowed text-[#FFFDF9] font-bold text-sm shadow-lg border border-[#D4AF37]/40 transition-all cursor-pointer"
                >
                  Yes, I&apos;m 18+ — Enter Chat
                </button>
                <button
                  type="button"
                  onClick={() => setUnderAgeBlocked(true)}
                  className={`w-full min-h-[44px] rounded-2xl bg-transparent font-semibold text-xs transition-colors cursor-pointer border-none ${
                    isDark
                      ? 'text-[#F2DE9E] hover:bg-[#3D0C1C]/40'
                      : 'text-[#721734] hover:bg-[#FBE4E9]/70'
                  }`}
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
