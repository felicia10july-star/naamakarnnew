'use client';

import { useState } from 'react';
import ShilpaAvatar from './ShilpaAvatar';

interface LimitModalProps {
  isDark: boolean;
  isPaidEnabled: boolean;
  dailyLimit: number;
  onClose: () => void;
}

export default function LimitModal({
  isDark,
  isPaidEnabled,
  dailyLimit,
  onClose,
}: LimitModalProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/shilpa/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (res.ok && data.ok) {
        setFeedback({
          ok: true,
          text:
            data.message ||
            "Shukriya! We'll notify you when Unlimited 24-Hour Passes launch.",
        });
        setEmail('');
      } else {
        setFeedback({
          ok: false,
          text: data.error || 'Please enter a valid email address.',
        });
      }
    } catch {
      setFeedback({ ok: false, text: 'Could not submit right now. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shilpa-limit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#260711]/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full max-w-md rounded-3xl border border-[#D4AF37]/45 shadow-2xl overflow-hidden shilpa-msg-in ${
          isDark ? 'bg-[#241319] text-[#F8EFF2]' : 'bg-[#FFFDF9] text-[#2B141C]'
        }`}
      >
        <div className="bg-gradient-to-r from-[#5A1229] via-[#8B1E3F] to-[#5A1229] px-6 py-5 text-center border-b border-[#D4AF37]/35 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-[#FFFDF9] text-base font-bold flex items-center justify-center cursor-pointer border-none"
          >
            ×
          </button>
          <ShilpaAvatar size="lg" className="mx-auto mb-2.5" />
          <h2
            id="shilpa-limit-modal-title"
            className="font-serif text-xl font-bold text-[#FFFDF9] m-0"
          >
            {isPaidEnabled ? 'Continue with Shilpa Aunty' : 'Aaj ki limit poori hui!'}
          </h2>
          <p className="text-xs text-[#FAF1D6]/90 mt-1 mb-0">
            {isPaidEnabled
              ? 'Choose a pass for unlimited private conversations'
              : `${dailyLimit} free messages used today`}
          </p>
        </div>

        <div className="p-6 space-y-4">
          {!isPaidEnabled ? (
            <>
              <p className="text-sm text-center leading-relaxed m-0">
                <strong>You&apos;ve reached today&apos;s free limit—come back tomorrow!</strong>{' '}
                Your quota resets automatically every day.
              </p>

              <form onSubmit={handleWaitlistSubmit} className="space-y-3 pt-1">
                <label
                  htmlFor="shilpa-waitlist-email"
                  className={`block text-xs font-semibold ${
                    isDark ? 'text-[#F2DE9E]' : 'text-[#5A1229]'
                  }`}
                >
                  Get notified when Unlimited 24-Hour Passes launch (optional)
                </label>
                <div className="flex gap-2">
                  <input
                    id="shilpa-waitlist-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`flex-1 min-w-0 rounded-xl border px-3.5 py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#8B1E3F]/40 ${
                      isDark
                        ? 'bg-[#190d12] border-[#D4AF37]/35 text-[#F8EFF2]'
                        : 'bg-white border-[#F4C1CE] text-[#2B141C]'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={submitting || !email.trim()}
                    className="px-4 min-h-[44px] rounded-xl bg-[#8B1E3F] hover:bg-[#721734] disabled:opacity-45 text-[#FFFDF9] text-xs font-bold border border-[#D4AF37]/35 cursor-pointer shrink-0"
                  >
                    {submitting ? 'Sending…' : 'Notify Me'}
                  </button>
                </div>
              </form>

              {feedback && (
                <p
                  className={`text-xs rounded-xl px-3 py-2 m-0 ${
                    feedback.ok
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {feedback.text}
                </p>
              )}
            </>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() =>
                  setSelectedPlan(
                    '₹49 / 24-Hour Unlimited Pass — Razorpay checkout hook ready (configure RAZORPAY_KEY_ID & webhook handler).'
                  )
                }
                className="w-full p-4 rounded-2xl bg-gradient-to-r from-[#8B1E3F] to-[#721734] hover:from-[#721734] hover:to-[#5A1229] text-[#FFFDF9] border border-[#D4AF37]/40 text-left flex items-center justify-between gap-3 shadow-md cursor-pointer"
              >
                <div>
                  <div className="text-sm font-bold">24-Hour Unlimited Pass</div>
                  <div className="text-[11px] text-[#FAF1D6]/90">
                    Unlimited candid chats for a full day
                  </div>
                </div>
                <span className="text-lg font-extrabold text-[#F2DE9E] shrink-0">₹49</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedPlan(
                    '₹199 / Monthly Companion Plan — Razorpay checkout hook ready (configure RAZORPAY_KEY_ID & webhook handler).'
                  )
                }
                className={`w-full p-4 rounded-2xl border border-[#D4AF37]/50 text-left flex items-center justify-between gap-3 shadow-sm cursor-pointer ${
                  isDark
                    ? 'bg-[#190d12] hover:bg-[#3D0C1C]/40 text-[#F8EFF2]'
                    : 'bg-white hover:bg-[#FDF2F4] text-[#2B141C]'
                }`}
              >
                <div>
                  <div className="text-sm font-bold flex items-center gap-2">
                    <span>Monthly Companion Plan</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#FAF1D6] text-[#5A1229]">
                      Best Value
                    </span>
                  </div>
                  <div className="text-[11px] opacity-80">30 days of unlimited private access</div>
                </div>
                <span className="text-lg font-extrabold text-[#8B1E3F] shrink-0">₹199</span>
              </button>

              {selectedPlan && (
                <p
                  className={`text-xs rounded-xl px-3 py-2.5 border border-[#D4AF37]/40 m-0 leading-relaxed ${
                    isDark ? 'bg-[#D4AF37]/15 text-[#F2DE9E]' : 'bg-[#FAF1D6] text-[#3D0C1C]'
                  }`}
                >
                  {selectedPlan}
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className={`w-full min-h-[44px] rounded-xl text-xs font-bold cursor-pointer border-none ${
              isDark
                ? 'bg-[#3D0C1C]/50 hover:bg-[#3D0C1C]/80 text-[#F2DE9E]'
                : 'bg-[#FBE4E9] hover:bg-[#F4C1CE]/80 text-[#5A1229]'
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
