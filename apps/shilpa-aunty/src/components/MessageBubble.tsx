'use client';

import React from 'react';
import ShilpaAvatar from './ShilpaAvatar';
import type { ChatMessage } from '@/types/chat';

interface MessageBubbleProps {
  message: ChatMessage;
}

/** Lightweight safe inline formatter for **bold**, *italic*, and `code` without dangerouslySetInnerHTML. */
function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-burgundy-100/80 dark:bg-burgundy-950/70 text-[12px] font-mono"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={i} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const paragraphs = message.content.split(/\n{2,}/);

  return (
    <div
      className={`flex items-end gap-2 sm:gap-2.5 msg-animate-in ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      {!isUser && <ShilpaAvatar size="sm" className="mb-5" />}

      <div
        className={`max-w-[84%] sm:max-w-[76%] flex flex-col ${
          isUser ? 'items-end' : 'items-start'
        }`}
      >
        <div
          className={`rounded-2xl px-4 py-3 text-[14.5px] leading-relaxed shadow-sm space-y-2 ${
            isUser
              ? 'rounded-br-sm bg-gradient-to-br from-burgundy-600 to-burgundy-700 text-cream-50 border border-gold-400/25'
              : message.isCrisis
              ? 'rounded-bl-sm bg-amber-50 dark:bg-[#2c1f12] text-amber-950 dark:text-amber-50 border-2 border-amber-400/80'
              : message.isError
              ? 'rounded-bl-sm bg-red-50 dark:bg-[#2c1419] text-red-900 dark:text-red-100 border border-red-300 dark:border-red-700/50'
              : 'rounded-bl-sm bg-cream-50 dark:bg-[#2a171e] text-burgundy-950 dark:text-cream-100 border border-burgundy-200/70 dark:border-gold-400/20'
          }`}
        >
          {paragraphs.map((para, idx) => (
            <p key={idx} className="m-0 whitespace-pre-wrap break-words">
              {renderInline(para)}
            </p>
          ))}

          {message.isCrisis && (
            <div className="pt-2 flex flex-wrap gap-2">
              <a
                href="tel:14416"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full bg-burgundy-700 text-cream-50 text-xs font-bold no-underline hover:bg-burgundy-800"
              >
                📞 Tele-MANAS: 14416
              </a>
              <a
                href="tel:181"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full bg-amber-700 text-white text-xs font-bold no-underline hover:bg-amber-800"
              >
                📞 Women&apos;s Helpline: 181
              </a>
              <a
                href="tel:112"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full bg-red-700 text-white text-xs font-bold no-underline hover:bg-red-800"
              >
                🆘 Emergency: 112
              </a>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 mt-1 px-1 text-[10.5px] text-burgundy-700/70 dark:text-gold-200/65">
          <span>{formatTime(message.createdAt)}</span>
          {message.isCrisis && (
            <span className="font-semibold text-amber-800 dark:text-amber-300">
              Safety Support
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 sm:gap-2.5 justify-start msg-animate-in">
      <ShilpaAvatar size="sm" showOnlineDot />
      <div
        aria-label="Shilpa Aunty is typing"
        className="rounded-2xl rounded-bl-sm bg-cream-50 dark:bg-[#2a171e] border border-burgundy-200/70 dark:border-gold-400/20 px-4 py-3.5 shadow-sm flex items-center gap-1.5"
      >
        <span className="w-2 h-2 rounded-full bg-burgundy-500 dark:bg-gold-300 typing-dot" />
        <span className="w-2 h-2 rounded-full bg-burgundy-500 dark:bg-gold-300 typing-dot" />
        <span className="w-2 h-2 rounded-full bg-burgundy-500 dark:bg-gold-300 typing-dot" />
      </div>
    </div>
  );
}
