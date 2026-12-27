'use client';

import { useState } from 'react';
import ShilpaAvatar from './ShilpaAvatar';

interface LimitModalProps {
  isPaidEnabled: boolean;
  dailyLimit: number;
  onClose: () => void;
}

export default function LimitModal({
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
      const res = await fetch('/api/waitlist', {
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
      aria-labelledby="limit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-burgundy-950/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-3xl bg-cream-50 dark:bg-[#241319] border border-gold-400/45 shadow-2xl overflow-hidden msg-animate-in">
        <div className="bg-gradient-to-r from-burgundy-800 via-burgundy-600 to-burgundy-800 px-6 py-5 text-center border-b border-gold-400/35 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-cream-50 text-base font-bold flex items-center justify-center cursor-pointer"
          >
            ×
          </button>
          <ShilpaAvatar size="lg" className="mx-auto mb-2.5" />
          <h2
            id="limit-modal-title"
            className="font-serif text-xl font-bold text-cream-50 m-0"
          >
            {isPaidEnabled ? 'Continue with Shilpa Aunty' : 'Aaj ki limit poori hui!'}
          </h2>
          <p className="text-xs text-gold-100/90 mt-1 m-0">
            {isPaidEnabled
              ? 'Choose a pass for unlimited private conversations'
              : `${dailyLimit} free messages used today`}
          </p>
        </div>

        <div className="p-6 space-y-4">
          {!isPaidEnabled ? (
            <>
              <p className="text-sm text-burgundy-950 dark:text-cream-100 text-center leading-relaxed m-0">
                <strong>You&apos;ve reached today&apos;s free limit—come back tomorrow!</strong>{' '}
                Your quota resets automatically every day.
              </p>

              <form onSubmit={handleWaitlistSubmit} className="space-y-3 pt-1">
                <label
                  htmlFor="waitlist-email"
                  className="block text-xs font-semibold text-burgundy-800 dark:text-gold-200"
                >
                  Get notified when Unlimited 24-Hour Passes launch (optional)
                </label>
                <div className="flex gap-2">
                  <input
                    id="waitlist-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 min-w-0 rounded-xl border border-burgundy-200 dark:border-gold-400/30 bg-white dark:bg-[#190d12] px-3.5 py-2.5 text-sm text-burgundy-950 dark:text-cream-100 focus:outline-none focus:ring-2 focus:ring-burgundy-500/40"
                  />
                  <button
                    type="submit"
                    disabled={submitting || !email.trim()}
                    className="px-4 min-h-[44px] rounded-xl bg-burgundy-600 hover:bg-burgundy-700 disabled:opacity-45 text-cream-50 text-xs font-bold border border-gold-400/30 cursor-pointer shrink-0"
                  >
                    {submitting ? 'Sending…' : 'Notify Me'}
                  </button>
                </div>
              </form>

              {feedback && (
                <p
                  className={`text-xs rounded-xl px-3 py-2 m-0 ${
                    feedback.ok
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-700/40'
                      : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/50 dark:text-red-200 dark:border-red-700/40'
                  }`}
                >
                  {feedback.text}
                </p>
              )}
            </>
          ) : (
            <div className="space-y-3">
              {/* Placeholder Razorpay buttons ready to wire when payments go live */}
              <button
                type="button"
                onClick={() =>
                  setSelectedPlan(
                    '₹49 / 24-Hour Unlimited Pass — Razorpay checkout hook ready (configure RAZORPAY_KEY_ID & webhook handler).'
                  )
                }
                className="w-full p-4 rounded-2xl bg-gradient-to-r from-burgundy-600 to-burgundy-700 hover:from-burgundy-700 hover:to-burgundy-800 text-cream-50 border border-gold-400/40 text-left flex items-center justify-between gap-3 shadow-soft cursor-pointer"
              >
                <div>
                  <div className="text-sm font-bold">24-Hour Unlimited Pass</div>
                  <div className="text-[11px] text-gold-100/90">
                    Unlimited candid chats for a full day
                  </div>
                </div>
                <span className="text-lg font-extrabold text-gold-200 shrink-0">₹49</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedPlan(
                    '₹199 / Monthly Companion Plan — Razorpay checkout hook ready (configure RAZORPAY_KEY_ID & webhook handler).'
                  )
                }
                className="w-full p-4 rounded-2xl bg-white dark:bg-[#190d12] hover:bg-burgundy-50 dark:hover:bg-burgundy-900/40 text-burgundy-950 dark:text-cream-100 border border-gold-400/50 text-left flex items-center justify-between gap-3 shadow-sm cursor-pointer"
              >
                <div>
                  <div className="text-sm font-bold flex items-center gap-2">
                    <span>Monthly Companion Plan</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gold-100 text-burgundy-800">
                      Best Value
                    </span>
                  </div>
                  <div className="text-[11px] text-burgundy-700/80 dark:text-cream-100/75">
                    30 days of unlimited private access
                  </div>
                </div>
                <span className="text-lg font-extrabold text-burgundy-700 dark:text-gold-300 shrink-0">
                  ₹199
                </span>
              </button>

              {selectedPlan && (
                <p className="text-xs rounded-xl px-3 py-2.5 bg-gold-100/70 dark:bg-gold-500/15 border border-gold-400/40 text-burgundy-900 dark:text-gold-200 m-0 leading-relaxed">
                  {selectedPlan}
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-xl bg-burgundy-100/70 hover:bg-burgundy-100 dark:bg-burgundy-900/40 dark:hover:bg-burgundy-900/60 text-burgundy-800 dark:text-gold-200 text-xs font-bold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
