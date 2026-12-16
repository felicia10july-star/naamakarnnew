'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import type { BirthNumerologyDisplay } from '@/lib/astrology-context';
import type { ChatNameCard } from '@/lib/chatbot/server/orchestrator';
import ChatConsentGate from './ChatConsentGate';
import ChatNameCardView from './ChatNameCard';
import { CHAT_UI_STRINGS } from './chat-i18n';
import InlineDobForm from './InlineDobForm';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  cards?: ChatNameCard[];
  metaTag?: string;
}

interface EphemeralSessionState {
  token: string;
  expiresAt: number;
  maxTurns: number;
  turnstileEnforced: boolean;
}

const SESSION_STORAGE_KEY = 'naamakaran_chat_session';
const HISTORY_STORAGE_KEY = 'naamakaran_chat_history';
const NUMEROLOGY_DISPLAY_KEY = 'naamakaran_chat_numerology_local';
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
        }
      ) => string;
      reset?: (widgetId: string) => void;
    };
  }
}

export default function AstroChatDrawer() {
  const { language, astrologyContext, chatConsentAccepted, setChatConsentAccepted } =
    useAppContext();
  const labels = CHAT_UI_STRINGS[language] || CHAT_UI_STRINGS.en;

  const [isOpen, setIsOpen] = useState(false);
  const [showDobForm, setShowDobForm] = useState(false);
  const [numerologyDisplay, setNumerologyDisplay] =
    useState<BirthNumerologyDisplay | null>(null);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [session, setSession] = useState<EphemeralSessionState | null>(null);
  const [turnsUsed, setTurnsUsed] = useState(0);
  const [maxTurns, setMaxTurns] = useState(15);
  const [isStreaming, setIsStreaming] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [statusError, setStatusError] = useState<string>('');

  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedHistory = window.sessionStorage.getItem(HISTORY_STORAGE_KEY);
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory) as ChatTurn[];
        setMessages(parsed);
        setTurnsUsed(parsed.filter((m) => m.role === 'user').length);
      }
      const savedSession = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (savedSession) {
        const parsedSession = JSON.parse(savedSession) as EphemeralSessionState;
        if (parsedSession.expiresAt > Date.now()) {
          setSession(parsedSession);
          setMaxTurns(parsedSession.maxTurns || 15);
        } else {
          window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
        }
      }
      const savedNum = window.sessionStorage.getItem(NUMEROLOGY_DISPLAY_KEY);
      if (savedNum) {
        setNumerologyDisplay(JSON.parse(savedNum) as BirthNumerologyDisplay);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, showDobForm]);

  // Optional Cloudflare Turnstile widget initialization when site key is configured
  useEffect(() => {
    if (!isOpen || !chatConsentAccepted || !TURNSTILE_SITE_KEY || session) return;
    if (typeof window === 'undefined') return;

    const renderWidget = () => {
      if (window.turnstile && turnstileRef.current && turnstileRef.current.childElementCount === 0) {
        window.turnstile.render(turnstileRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          callback: (tok: string) => setTurnstileToken(tok),
          'expired-callback': () => setTurnstileToken(''),
        });
      }
    };

    if (window.turnstile) {
      renderWidget();
      return;
    }

    const existing = document.querySelector('script[data-naamakaran-turnstile="true"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.naamakaranTurnstile = 'true';
      script.onload = renderWidget;
      document.head.appendChild(script);
    }
  }, [isOpen, chatConsentAccepted, session]);

  const persistMessages = useCallback((next: ChatTurn[]) => {
    const capped = next.slice(-30);
    setMessages(capped);
    setTurnsUsed(capped.filter((m) => m.role === 'user').length);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(capped));
      } catch {}
    }
  }, []);

  const ensureSession = useCallback(
    async (forceRefresh = false): Promise<EphemeralSessionState> => {
      if (!forceRefresh && session && session.expiresAt > Date.now() + 5000) {
        return session;
      }

      const res = await fetch('/api/chat/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consentAccepted: true,
          turnstileToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not initialize secure chat session.');
      }

      const minted: EphemeralSessionState = {
        token: data.token,
        expiresAt: data.expiresAt,
        maxTurns: data.maxTurns || 15,
        turnstileEnforced: Boolean(data.turnstileEnforced),
      };
      setSession(minted);
      setMaxTurns(minted.maxTurns);
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(minted));
        } catch {}
      }
      return minted;
    },
    [session, turnstileToken]
  );

  const resetChatSession = () => {
    setMessages([]);
    setTurnsUsed(0);
    setSession(null);
    setStatusError('');
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(HISTORY_STORAGE_KEY);
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      } catch {}
    }
  };

  const sendMessageText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || !chatConsentAccepted || isStreaming || turnsUsed >= maxTurns) return;

    setStatusError('');
    setInput('');
    setIsStreaming(true);

    const userTurn: ChatTurn = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const assistantId = `a_${Date.now() + 1}`;
    const placeholderAssistant: ChatTurn = {
      id: assistantId,
      role: 'assistant',
      text: '',
    };

    const nextHistory = [...messages, userTurn];
    persistMessages([...nextHistory, placeholderAssistant]);

    try {
      let activeSession = await ensureSession(false);

      const postChat = async (bearer: string) =>
        fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${bearer}`,
          },
          body: JSON.stringify({
            language,
            astrologyContext,
            messages: nextHistory.map((m) => ({
              role: m.role,
              content: m.text,
            })),
          }),
        });

      let response = await postChat(activeSession.token);
      if (response.status === 401) {
        activeSession = await ensureSession(true);
        response = await postChat(activeSession.token);
      }

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        const fallbackMsg =
          errJson.error || `Unable to respond (HTTP ${response.status}).`;
        const isPolicyRefusal = response.status === 422;
        if (isPolicyRefusal) {
          persistMessages([
            ...nextHistory,
            {
              id: assistantId,
              role: 'assistant',
              text: fallbackMsg,
              metaTag: 'Guardrail',
            },
          ]);
        } else {
          setStatusError(fallbackMsg);
          persistMessages(nextHistory);
        }
        setIsStreaming(false);
        return;
      }

      if (!response.body) {
        throw new Error('Missing SSE stream body from /api/chat.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let currentText = '';
      let currentCards: ChatNameCard[] = [];
      let currentMetaTag = '';

      const flushUpdate = () => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  text: currentText,
                  cards: currentCards.length > 0 ? currentCards : undefined,
                  metaTag: currentMetaTag || undefined,
                }
              : m
          )
        );
      };

      const processEventBlock = (block: string) => {
        const lines = block.split(/\r?\n/);
        let eventName = 'message';
        let dataLine = '';
        for (const line of lines) {
          if (line.startsWith('event:')) {
            eventName = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            dataLine += line.slice(5).trim();
          }
        }
        if (!dataLine) return;
        let parsed: Record<string, unknown> = {};
        try {
          parsed = JSON.parse(dataLine);
        } catch {
          return;
        }

        if (eventName === 'meta') {
          const model = typeof parsed.model === 'string' ? parsed.model : '';
          const mode = typeof parsed.mode === 'string' ? parsed.mode : '';
          if (typeof parsed.turnsUsed === 'number') setTurnsUsed(parsed.turnsUsed);
          if (typeof parsed.maxTurns === 'number') setMaxTurns(parsed.maxTurns);
          currentMetaTag =
            mode === 'deterministic_tool_mode' ? `${model} (tool mode)` : model;
          flushUpdate();
        } else if (eventName === 'cards' && Array.isArray(parsed.cards)) {
          currentCards = parsed.cards as ChatNameCard[];
          flushUpdate();
        } else if (eventName === 'token' && typeof parsed.delta === 'string') {
          currentText += parsed.delta;
          flushUpdate();
        } else if (eventName === 'error' && typeof parsed.message === 'string') {
          setStatusError(parsed.message);
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split(/\r?\n\r?\n/);
        buffer = parts.pop() || '';
        for (const part of parts) {
          if (part.trim()) processEventBlock(part);
        }
      }
      if (buffer.trim()) processEventBlock(buffer);

      persistMessages([
        ...nextHistory,
        {
          id: assistantId,
          role: 'assistant',
          text: currentText || 'Completed tool check.',
          cards: currentCards.length > 0 ? currentCards : undefined,
          metaTag: currentMetaTag || undefined,
        },
      ]);
    } catch (err) {
      setStatusError(
        err instanceof Error ? err.message : 'Unable to reach assistant endpoint.'
      );
      persistMessages(nextHistory);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessageText(input);
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={labels.triggerLabel}
          className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#9e3c00] hover:bg-[#7d2e00] text-white font-extrabold text-xs sm:text-sm shadow-lg border border-orange-300 flex items-center gap-2 cursor-pointer transition-colors"
        >
          <span aria-hidden="true">✨</span>
          <span>{labels.triggerLabel}</span>
        </button>
      </div>
    );
  }

  const requiresTurnstileBeforeStart = Boolean(
    TURNSTILE_SITE_KEY && !session && !turnstileToken
  );

  return (
    <div
      role="dialog"
      aria-label={labels.assistantTitle}
      className="fixed bottom-4 right-4 z-50 w-[min(94vw,420px)] max-h-[86vh] flex flex-col bg-white rounded-2xl border border-orange-200 shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="bg-[#9e3c00] text-white px-4 py-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="font-extrabold text-sm truncate">✨ {labels.assistantTitle}</div>
          <div className="text-[11px] text-orange-100 truncate">
            {astrologyContext
              ? `${astrologyContext.rashi} · ${astrologyContext.nakshatra} Pada ${astrologyContext.pada} (${astrologyContext.namaakshara.join('/')})`
              : labels.clientComputeSubtitle}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={resetChatSession}
              className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[10px] font-bold border-none cursor-pointer"
            >
              {labels.resetSessionBtn}
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label={labels.closeLabel}
            className="min-w-[34px] min-h-[34px] rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold text-sm border-none cursor-pointer flex items-center justify-center"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Live AstrologyContext Summary + Inline DOB Toggle Bar */}
      <div className="px-4 py-2 bg-amber-50 border-b border-orange-100 text-[11px] text-[#5a2200] flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          {astrologyContext ? (
            <div className="space-y-0.5">
              <span>
                <strong>{astrologyContext.namaakshara.join(', ')}</strong>
                {astrologyContext.isCuspBorderline && astrologyContext.adjacentPadaSyllables
                  ? ` · ${labels.cuspAdjLabel}: ${astrologyContext.adjacentPadaSyllables.join(', ')}`
                  : ''}
                {!astrologyContext.birthTimeKnown ? ` · ${labels.lagnaOmitted}` : ''}
              </span>
              {astrologyContext.numerology && (
                <div
                  className="text-[10px] text-[#7d2e00]"
                  title={
                    numerologyDisplay
                      ? `${labels.moolankLabel}: ${numerologyDisplay.moolankReduction} | ${labels.bhagyankLabel}: ${numerologyDisplay.bhagyankReduction}`
                      : undefined
                  }
                >
                  {labels.moolankLabel}: <strong>{astrologyContext.numerology.moolank}</strong>
                  {numerologyDisplay ? ` (${numerologyDisplay.moolankReduction})` : ''}
                  {' · '}
                  {labels.bhagyankLabel}: <strong>{astrologyContext.numerology.bhagyank}</strong>
                  {numerologyDisplay ? ` (${numerologyDisplay.bhagyankReduction})` : ''}
                </div>
              )}
            </div>
          ) : (
            <span className="text-[#6d3200]">{labels.clientComputeSubtitle}</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowDobForm((prev) => !prev)}
          className="px-2.5 py-1 rounded-full bg-white hover:bg-orange-100 text-[#9e3c00] font-bold text-[10px] border border-orange-200 cursor-pointer shrink-0"
        >
          🗓️ {astrologyContext ? labels.dobToggleUpdate : labels.dobToggleCompute}
        </button>
      </div>

      {/* Messages & Inline Components */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#fffdf9] min-h-[220px] max-h-[400px]"
      >
        {showDobForm && (
          <InlineDobForm
            labels={labels}
            onComputed={(localNum) => {
              setNumerologyDisplay(localNum);
              if (typeof window !== 'undefined') {
                try {
                  if (localNum) {
                    window.sessionStorage.setItem(NUMEROLOGY_DISPLAY_KEY, JSON.stringify(localNum));
                  } else {
                    window.sessionStorage.removeItem(NUMEROLOGY_DISPLAY_KEY);
                  }
                } catch {}
              }
              setShowDobForm(false);
            }}
          />
        )}

        {!chatConsentAccepted ? (
          <ChatConsentGate
            language={language}
            onAccept={() => setChatConsentAccepted(true)}
          />
        ) : (
          <>
            {messages.length === 0 && (
              <div className="space-y-2.5">
                <div className="text-xs text-[#5a2200] bg-orange-50/70 border border-orange-100 rounded-xl p-3 leading-relaxed">
                  {labels.emptyIntro}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    labels.quickSyllablePrompt,
                    labels.quickNriPrompt,
                    labels.quickBlendPrompt,
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={requiresTurnstileBeforeStart || isStreaming}
                      onClick={() => void sendMessageText(prompt)}
                      className="text-left text-[11px] font-semibold text-[#7d2e00] bg-white hover:bg-orange-50 border border-orange-200 rounded-full px-3 py-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div key={m.id} className="space-y-2">
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-[#9e3c00] text-white ml-6'
                      : 'bg-orange-50 border border-orange-100 text-[#3d0c02] mr-3'
                  }`}
                >
                  {m.text || (isStreaming ? '...' : '')}
                  {m.metaTag && (
                    <div className="mt-1.5 text-[10px] text-[#7d2e00]/80 font-semibold">
                      {m.metaTag}
                    </div>
                  )}
                </div>

                {m.cards && m.cards.length > 0 && (
                  <div className="grid grid-cols-1 gap-2 mr-3">
                    {m.cards.map((card) => (
                      <ChatNameCardView key={card.id} card={card} labels={labels} />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </>
        )}

        {TURNSTILE_SITE_KEY && chatConsentAccepted && !session && (
          <div className="pt-1 flex justify-center">
            <div ref={turnstileRef} />
          </div>
        )}

        {statusError && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-[11px] text-red-800">
            {statusError}
          </div>
        )}
      </div>

      {/* Turn Counter + Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-3 border-t border-orange-100 bg-white space-y-1.5"
      >
        <div className="flex items-center justify-between text-[10px] text-[#6d3200] px-0.5">
          <span>
            {labels.turnLabel} {turnsUsed} / {maxTurns}
          </span>
          {turnsUsed >= maxTurns && (
            <button
              type="button"
              onClick={resetChatSession}
              className="text-[#9e3c00] font-bold underline bg-transparent border-none cursor-pointer p-0"
            >
              {labels.resetSessionBtn}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={
              !chatConsentAccepted ||
              isStreaming ||
              turnsUsed >= maxTurns ||
              requiresTurnstileBeforeStart
            }
            placeholder={
              chatConsentAccepted
                ? labels.inputPlaceholder
                : labels.inputBlockedPlaceholder
            }
            aria-label="Chat message"
            className="flex-1 min-h-[40px] px-3 py-2 text-xs rounded-xl border border-orange-200 focus:border-[#9e3c00] outline-none disabled:bg-gray-50 disabled:text-gray-500"
          />
          <button
            type="submit"
            disabled={
              !chatConsentAccepted ||
              !input.trim() ||
              isStreaming ||
              turnsUsed >= maxTurns ||
              requiresTurnstileBeforeStart
            }
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#9e3c00] hover:bg-[#7d2e00] text-white font-bold text-xs border-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {isStreaming ? labels.sendingBtn : labels.sendBtn}
          </button>
        </div>
      </form>
    </div>
  );
}
