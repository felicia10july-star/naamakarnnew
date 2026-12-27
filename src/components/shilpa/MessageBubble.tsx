'use client';

import React from 'react';
import ShilpaAvatar from './ShilpaAvatar';
import type { ShilpaChatMessage } from '@/lib/shilpa/types';

interface MessageBubbleProps {
  message: ShilpaChatMessage;
  isDark: boolean;
}

function renderInline(text: string, isDark: boolean): React.ReactNode[] {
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
          className={`px-1.5 py-0.5 rounded text-[12px] font-mono ${
            isDark ? 'bg-[#3D0C1C]' : 'bg-[#FBE4E9]'
          }`}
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

export default function MessageBubble({ message, isDark }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const paragraphs = message.content.split(/\n{2,}/);

  const bubbleClasses = isUser
    ? 'rounded-br-sm bg-gradient-to-br from-[#8B1E3F] to-[#721734] text-[#FFFDF9] border border-[#D4AF37]/30'
    : message.isCrisis
    ? isDark
      ? 'rounded-bl-sm bg-[#2c1f12] text-amber-50 border-2 border-amber-400/80'
      : 'rounded-bl-sm bg-amber-50 text-amber-950 border-2 border-amber-400/80'
    : message.isError
    ? isDark
      ? 'rounded-bl-sm bg-[#2c1419] text-red-100 border border-red-700/60'
      : 'rounded-bl-sm bg-red-50 text-red-900 border border-red-300'
    : isDark
    ? 'rounded-bl-sm bg-[#2a171e] text-[#F8EFF2] border border-[#D4AF37]/25'
    : 'rounded-bl-sm bg-[#FFFDF9] text-[#2B141C] border border-[#F4C1CE]';

  return (
    <div
      className={`flex items-end gap-2 sm:gap-2.5 shilpa-msg-in ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      {!isUser && <ShilpaAvatar size="sm" className="mb-5" />}

      <div
        className={`max-w-[84%] sm:max-w-[76%] flex flex-col ${
          isUser ? 'items-end' : 'items-start'
        }`}
      >
        <div className={`rounded-2xl px-4 py-3 text-[14.5px] leading-relaxed shadow-sm space-y-2 ${bubbleClasses}`}>
          {paragraphs.map((para, idx) => (
            <p key={idx} className="m-0 whitespace-pre-wrap break-words">
              {renderInline(para, isDark)}
            </p>
          ))}

          {message.isCrisis && (
            <div className="pt-2 flex flex-wrap gap-2">
              <a
                href="tel:14416"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full bg-[#721734] text-[#FFFDF9] text-xs font-bold no-underline hover:bg-[#5A1229]"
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

        <div
          className={`flex items-center gap-2 mt-1 px-1 text-[10.5px] ${
            isDark ? 'text-[#F2DE9E]/70' : 'text-[#721734]/75'
          }`}
        >
          <span>{formatTime(message.createdAt)}</span>
          {message.isCrisis && (
            <span className="font-semibold text-amber-600">Safety Support</span>
          )}
        </div>
      </div>
    </div>
  );
}

export function TypingIndicator({ isDark }: { isDark: boolean }) {
  return (
    <div className="flex items-end gap-2 sm:gap-2.5 justify-start shilpa-msg-in">
      <ShilpaAvatar size="sm" showOnlineDot />
      <div
        aria-label="Shilpa Aunty is typing"
        className={`rounded-2xl rounded-bl-sm px-4 py-3.5 shadow-sm flex items-center gap-1.5 border ${
          isDark
            ? 'bg-[#2a171e] border-[#D4AF37]/25'
            : 'bg-[#FFFDF9] border-[#F4C1CE]'
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full shilpa-typing-dot ${
            isDark ? 'bg-[#E6C665]' : 'bg-[#8B1E3F]'
          }`}
        />
        <span
          className={`w-2 h-2 rounded-full shilpa-typing-dot ${
            isDark ? 'bg-[#E6C665]' : 'bg-[#8B1E3F]'
          }`}
        />
        <span
          className={`w-2 h-2 rounded-full shilpa-typing-dot ${
            isDark ? 'bg-[#E6C665]' : 'bg-[#8B1E3F]'
          }`}
        />
      </div>
    </div>
  );
}
