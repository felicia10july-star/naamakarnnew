'use client';

import { useEffect, useRef, useState } from 'react';
import AgeGateModal from './AgeGateModal';
import ChatHeader from './ChatHeader';
import LimitModal from './LimitModal';
import MessageBubble, { TypingIndicator } from './MessageBubble';
import WelcomeScreen from './WelcomeScreen';
import {
  getTodayUtcKey,
  SHILPA_DEFAULT_DAILY_LIMIT,
  SHILPA_STORAGE_KEYS,
} from '@/lib/shilpa/constants';
import type { ShilpaChatMessage } from '@/lib/shilpa/types';

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function readDailyCount(): number {
  try {
    const raw = window.localStorage.getItem(SHILPA_STORAGE_KEYS.dailyUsage);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: string; count?: number };
    if (parsed.date !== getTodayUtcKey()) return 0;
    return typeof parsed.count === 'number' && parsed.count >= 0 ? parsed.count : 0;
  } catch {
    return 0;
  }
}

function saveDailyCount(count: number): void {
  try {
    window.localStorage.setItem(
      SHILPA_STORAGE_KEYS.dailyUsage,
      JSON.stringify({ date: getTodayUtcKey(), count })
    );
  } catch {}
}

export default function ChatInterface() {
  const [hydrated, setHydrated] = useState(false);
  const [ageVerified, setAgeVerified] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [messages, setMessages] = useState<ShilpaChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);

  const [isPaidEnabled, setIsPaidEnabled] = useState(false);
  const [dailyLimit, setDailyLimit] = useState(SHILPA_DEFAULT_DAILY_LIMIT);
  const [usedToday, setUsedToday] = useState(0);

  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      setAgeVerified(window.localStorage.getItem(SHILPA_STORAGE_KEYS.ageVerified) === 'true');
      setUsedToday(readDailyCount());

      const savedTheme = window.localStorage.getItem(SHILPA_STORAGE_KEYS.theme);
      setIsDark(savedTheme === 'dark');

      const rawHistory = window.sessionStorage.getItem(SHILPA_STORAGE_KEYS.chatHistory);
      if (rawHistory) {
        const parsed = JSON.parse(rawHistory) as ShilpaChatMessage[];
        if (Array.isArray(parsed)) setMessages(parsed);
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setHydrated(true);
    }

    fetch('/api/shilpa/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isPaidEnabled?: boolean; dailyLimit?: number } | null) => {
        if (!data) return;
        if (typeof data.isPaidEnabled === 'boolean') setIsPaidEnabled(data.isPaidEnabled);
        if (typeof data.dailyLimit === 'number' && data.dailyLimit > 0) {
          setDailyLimit(data.dailyLimit);
        }
      })
      .catch(() => {});

    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.sessionStorage.setItem(SHILPA_STORAGE_KEYS.chatHistory, JSON.stringify(messages));
    } catch {}
  }, [messages, hydrated]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isStreaming]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [input]);

  const handleConfirmAge = () => {
    setAgeVerified(true);
    try {
      window.localStorage.setItem(SHILPA_STORAGE_KEYS.ageVerified, 'true');
    } catch {}
  };

  const handleToggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SHILPA_STORAGE_KEYS.theme, next ? 'dark' : 'light');
      } catch {}
      return next;
    });
  };

  const handleClearChat = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
    setMessages([]);
    try {
      window.sessionStorage.removeItem(SHILPA_STORAGE_KEYS.chatHistory);
    } catch {}
  };

  const remainingToday = Math.max(0, dailyLimit - usedToday);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isStreaming) return;

    const currentCount = readDailyCount();
    setUsedToday(currentCount);
    if (currentCount >= dailyLimit) {
      setShowLimitModal(true);
      return;
    }

    const userMsg: ShilpaChatMessage = {
      id: createId(),
      role: 'user',
      content: text,
      createdAt: Date.now(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsStreaming(true);

    const assistantId = createId();
    const controller = new AbortController();
    abortRef.current = controller;

    let assistantAdded = false;
    let accumulated = '';
    let provider: ShilpaChatMessage['provider'];
    let isCrisis = false;

    const upsertAssistant = (content: string, extra?: Partial<ShilpaChatMessage>) => {
      setMessages((prev) => {
        if (!assistantAdded) {
          assistantAdded = true;
          return [
            ...prev,
            {
              id: assistantId,
              role: 'assistant',
              content,
              createdAt: Date.now(),
              provider,
              isCrisis,
              ...extra,
            },
          ];
        }
        return prev.map((m) =>
          m.id === assistantId ? { ...m, content, provider, isCrisis, ...extra } : m
        );
      });
    };

    try {
      const response = await fetch('/api/shilpa/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => !m.isError)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let errData: {
          error?: string;
          code?: string;
          isPaidEnabled?: boolean;
          dailyLimit?: number;
        } = {};
        try {
          errData = (await response.json()) as typeof errData;
        } catch {}

        if (typeof errData.isPaidEnabled === 'boolean') setIsPaidEnabled(errData.isPaidEnabled);
        if (typeof errData.dailyLimit === 'number') setDailyLimit(errData.dailyLimit);

        if (errData.code === 'DAILY_LIMIT_REACHED') {
          const limitVal = errData.dailyLimit ?? dailyLimit;
          setUsedToday(limitVal);
          saveDailyCount(limitVal);
          setShowLimitModal(true);
          setMessages(messages);
          return;
        }

        upsertAssistant(
          errData.error || 'Sorry beta, abhi thoda network issue aa raha hai. Please try again.',
          { isError: true }
        );
        return;
      }

      if (!response.body) {
        upsertAssistant('No response stream received. Please try again.', { isError: true });
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      const handleEventBlock = (block: string) => {
        const lines = block.split(/\r?\n/);
        let eventName = 'message';
        let dataStr = '';
        for (const line of lines) {
          if (line.startsWith('event:')) eventName = line.slice(6).trim();
          else if (line.startsWith('data:')) dataStr += line.slice(5).trim();
        }
        if (!dataStr) return;

        let parsed: Record<string, unknown> = {};
        try {
          parsed = JSON.parse(dataStr) as Record<string, unknown>;
        } catch {
          return;
        }

        if (eventName === 'meta') {
          if (
            parsed.provider === 'openrouter' ||
            parsed.provider === 'gemini' ||
            parsed.provider === 'safety'
          ) {
            provider = parsed.provider;
          }
          if (parsed.crisis === true) isCrisis = true;
          if (typeof parsed.isPaidEnabled === 'boolean') setIsPaidEnabled(parsed.isPaidEnabled);
          if (typeof parsed.dailyLimit === 'number') setDailyLimit(parsed.dailyLimit);
          if (typeof parsed.remainingToday === 'number' && !isCrisis) {
            const limitVal =
              typeof parsed.dailyLimit === 'number' ? parsed.dailyLimit : dailyLimit;
            const nextCount = Math.max(0, limitVal - parsed.remainingToday);
            setUsedToday(nextCount);
            saveDailyCount(nextCount);
          }
        } else if (eventName === 'token' && typeof parsed.delta === 'string') {
          accumulated += parsed.delta;
          upsertAssistant(accumulated);
        } else if (eventName === 'error' && typeof parsed.message === 'string') {
          upsertAssistant(parsed.message, { isError: true });
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split(/\r?\n\r?\n/);
        buffer = blocks.pop() ?? '';
        for (const block of blocks) {
          if (block.trim()) handleEventBlock(block);
        }
      }
      if (buffer.trim()) handleEventBlock(buffer);

      if (!accumulated) {
        upsertAssistant(
          'Sorry beta, mere paas abhi complete reply nahi aaya. Ek baar phir se poochhoge?',
          { isError: true }
        );
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      upsertAssistant(
        'Connection drop ho gaya. Please apna internet check karke dubara try karo.',
        { isError: true }
      );
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  if (!hydrated) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[#FCF6EC]">
        <div className="flex flex-col items-center gap-3 text-[#721734]">
          <div className="w-10 h-10 rounded-full border-2 border-[#F4C1CE] border-t-[#8B1E3F] animate-spin" />
          <span className="text-xs font-semibold tracking-wide">Opening chat…</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-[100dvh] w-full flex items-stretch justify-center"
      style={{
        backgroundColor: isDark ? '#190d12' : '#FCF6EC',
        backgroundImage: isDark
          ? 'radial-gradient(circle at top right, rgba(212,175,55,0.08), transparent 42%), radial-gradient(circle at bottom left, rgba(139,30,63,0.22), transparent 48%)'
          : 'radial-gradient(circle at top right, rgba(212,175,55,0.14), transparent 42%), radial-gradient(circle at bottom left, rgba(139,30,63,0.1), transparent 45%)',
      }}
    >
      <div
        className={`h-[100dvh] w-full max-w-3xl mx-auto flex flex-col sm:border-x sm:border-[#D4AF37]/30 backdrop-blur-sm shadow-2xl overflow-hidden ${
          isDark ? 'bg-[#1c0f14]/88 text-[#F8EFF2]' : 'bg-[#FCF6EC]/75 text-[#2B141C]'
        }`}
      >
        {!ageVerified && <AgeGateModal isDark={isDark} onConfirm={handleConfirmAge} />}
        {showLimitModal && (
          <LimitModal
            isDark={isDark}
            isPaidEnabled={isPaidEnabled}
            dailyLimit={dailyLimit}
            onClose={() => setShowLimitModal(false)}
          />
        )}

        <ChatHeader
          hasMessages={messages.length > 0}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onClearChat={handleClearChat}
        />

        <main
          className="flex-1 overflow-y-auto shilpa-chat-scroll"
          aria-live="polite"
          aria-label="Conversation with Shilpa Aunty"
        >
          {messages.length === 0 ? (
            <WelcomeScreen isDark={isDark} onSelectPrompt={(p) => void sendMessage(p)} />
          ) : (
            <div className="px-3 sm:px-5 py-5 space-y-4">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} isDark={isDark} />
              ))}
              {isStreaming && messages[messages.length - 1]?.role === 'user' && (
                <TypingIndicator isDark={isDark} />
              )}
              <div ref={endRef} />
            </div>
          )}
        </main>

        <footer
          className={`border-t border-[#D4AF37]/30 backdrop-blur-md px-3 sm:px-4 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shrink-0 ${
            isDark ? 'bg-[#221117]/95' : 'bg-white/95'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 px-1">
            <span
              className={`text-[10.5px] ${
                isDark ? 'text-[#F2DE9E]/65' : 'text-[#721734]/75'
              }`}
            >
              18+ AI advisor — not medical or therapy advice
            </span>
            <button
              type="button"
              onClick={() => {
                if (remainingToday === 0 || isPaidEnabled) setShowLimitModal(true);
              }}
              className={`text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full border transition-colors ${
                remainingToday <= 3
                  ? isDark
                    ? 'bg-amber-900/40 text-amber-200 border-amber-600/50 cursor-pointer'
                    : 'bg-amber-100 text-amber-900 border-amber-300 cursor-pointer'
                  : isDark
                  ? 'bg-[#D4AF37]/15 text-[#F2DE9E] border-[#D4AF37]/35 cursor-default'
                  : 'bg-[#FAF1D6] text-[#5A1229] border-[#D4AF37]/45 cursor-default'
              }`}
            >
              {remainingToday} free {remainingToday === 1 ? 'message' : 'messages'} left today
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <div className="flex-1 relative">
              <label htmlFor="shilpa-composer" className="sr-only">
                Type your message in English or Hinglish
              </label>
              <textarea
                ref={textareaRef}
                id="shilpa-composer"
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Apni baat English ya Hinglish mein likho…"
                className={`w-full resize-none rounded-2xl border px-4 py-3 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#8B1E3F]/40 focus:border-[#8B1E3F] transition-all max-h-32 leading-snug ${
                  isDark
                    ? 'bg-[#190d12] border-[#D4AF37]/35 text-[#F8EFF2] placeholder:text-[#F2DE9E]/45'
                    : 'bg-[#FFFDF9] border-[#F4C1CE] text-[#2B141C] placeholder:text-[#8B1E3F]/50'
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={!input.trim() || isStreaming}
              aria-label="Send message"
              className="w-12 h-12 shrink-0 rounded-full bg-gradient-to-br from-[#8B1E3F] to-[#5A1229] hover:from-[#721734] hover:to-[#3D0C1C] disabled:opacity-40 disabled:cursor-not-allowed text-[#FAF1D6] border border-[#D4AF37]/40 shadow-md flex items-center justify-center transition-all cursor-pointer"
            >
              <svg className="w-5 h-5 translate-x-[1px]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </form>
        </footer>
      </div>
    </div>
  );
}
