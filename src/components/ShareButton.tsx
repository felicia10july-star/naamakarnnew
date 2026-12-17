'use client';

import { useState } from 'react';

interface ShareButtonProps {
  title: string;
  text: string;
  url?: string;
  label?: string;
  variant?: 'light' | 'dark';
  showWhatsApp?: boolean;
}

export default function ShareButton({
  title,
  text,
  url,
  label = 'Share',
  variant = 'light',
  showWhatsApp = true,
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const resolveUrl = () => {
    if (url) return url;
    if (typeof window !== 'undefined') return window.location.href;
    return 'https://naamakaran.com/en';
  };

  const handleShare = async () => {
    const shareUrl = resolveUrl();
    const sharePayload = { title, text, url: shareUrl };
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(sharePayload);
        return;
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard is denied
    }
  };

  const shareUrl = resolveUrl();
  const whatsappHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${text}\n${shareUrl}`)}`;

  const btnStyle =
    variant === 'dark'
      ? 'bg-white/20 hover:bg-white/30 text-white border border-white/30'
      : 'bg-orange-50 hover:bg-orange-100 text-[#9e3c00] border border-orange-300';

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleShare}
        className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-sm font-bold transition-colors cursor-pointer ${btnStyle}`}
        aria-label={copied ? 'Link copied to clipboard' : label}
      >
        <span aria-hidden="true">{copied ? '✅' : '📤'}</span>
        <span>{copied ? 'Copied!' : label}</span>
      </button>

      {showWhatsApp && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-sm font-bold bg-[#128C7E] hover:bg-[#0e6f64] text-white no-underline transition-colors"
          aria-label="Share on WhatsApp"
        >
          <span aria-hidden="true">💬</span>
          <span>WhatsApp</span>
        </a>
      )}
    </div>
  );
}
