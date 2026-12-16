'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import type { BirthNumerologyDisplay } from '@/lib/astrology-context';
import type { ChatNameCard } from '@/lib/chatbot/server/orchestrator';
import {
  type CoupleDisplayResult,
  formatMilanOfflineReading,
} from '@/lib/milan-compatibility';
import ChatConsentGate from './ChatConsentGate';
import ChatNameCardView from './ChatNameCard';
import { CHAT_UI_STRINGS } from './chat-i18n';
import InlineCoupleForm from './InlineCoupleForm';
import InlineDobForm from './InlineDobForm';
import { useSpeechSynthesis } from './useSpeechSynthesis';

type ActivePersona = 'sarla' | 'milan';

const COUPLE_ROUTE_PATTERN =
  /\/(combine-parents-names|couple-name-generator|parents-name-combiner|baby-name-combiner|name-blender)(\/|$)/i;

const SARLA_AVATAR_SRC = '/images/mrs-sarla-avatar.jpg';
const MILAN_AVATAR_SRC = '/images/milan-avatar.jpg';
const BUBBLE_DISMISSED_KEY = 'naamakaran_sarla_bubble_dismissed';
const MILAN_BUBBLE_DISMISSED_KEY = 'naamakaran_milan_bubble_dismissed';
const VOICE_ENABLED_KEY = 'naamakaran_sarla_voice_enabled';
const MILAN_HISTORY_KEY = 'naamakaran_milan_history';
const MILAN_DISPLAY_KEY = 'naamakaran_milan_couple_local';

const MILAN_GREETING =
  "Namaste! I am Milan. Do you want to know what the stars and numbers reveal about your relationship's future and your chances of getting married?";
const MILAN_BUBBLE_TEXT =
  "Namaste! I am Milan. Want to check your relationship's future & marriage compatibility?";

function GuideAvatar({
  persona,
  sizeClass,
  speaking = false,
}: {
  persona: ActivePersona;
  sizeClass: string;
  speaking?: boolean;
}) {
  const isMilan = persona === 'milan';
  return (
    <span
      className={`relative inline-flex shrink-0 rounded-full p-[2px] ${
        isMilan
          ? 'bg-gradient-to-tr from-[#1f2f46] via-[#d49a3a] to-[#f4d48c]'
          : 'bg-gradient-to-tr from-[#cc5200] via-[#ff9933] to-[#ffe08a]'
      } ${speaking ? 'sarla-avatar-speak' : 'sarla-avatar-breathe'}`}
    >
      <img
        src={isMilan ? MILAN_AVATAR_SRC : SARLA_AVATAR_SRC}
        alt={
          isMilan
            ? 'Milan — Vedic Relationship Astrologer & Numerologist'
            : 'Mrs. Sarla — Vedic Astrologer & Numerologist'
        }
        className={`${sizeClass} rounded-full object-cover object-top block bg-amber-100`}
      />
    </span>
  );
}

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
  const pathname = usePathname() || '';
  const isCoupleRoute = COUPLE_ROUTE_PATTERN.test(pathname);
  const { language, astrologyContext, chatConsentAccepted, setChatConsentAccepted } =
    useAppContext();
  const labels = CHAT_UI_STRINGS[language] || CHAT_UI_STRINGS.en;

  const [persona, setPersona] = useState<ActivePersona>('sarla');
  const userChosePersonaRef = useRef(false);
  const isMilan = persona === 'milan';

  const [isOpen, setIsOpen] = useState(false);
  const [sarlaBubbleDismissed, setSarlaBubbleDismissed] = useState(false);
  const [milanBubbleDismissed, setMilanBubbleDismissed] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showDobForm, setShowDobForm] = useState(false);
  const [showCoupleForm, setShowCoupleForm] = useState(false);
  const speech = useSpeechSynthesis(language, isMilan ? 'male' : 'female');
  const [numerologyDisplay, setNumerologyDisplay] =
    useState<BirthNumerologyDisplay | null>(null);
  const [coupleDisplay, setCoupleDisplay] =
    useState<CoupleDisplayResult | null>(null);
  const [input, setInput] = useState('');
  const [sarlaMessages, setSarlaMessages] = useState<ChatTurn[]>([]);
  const [milanMessages, setMilanMessages] = useState<ChatTurn[]>([]);
  const [session, setSession] = useState<EphemeralSessionState | null>(null);
  const [turnsUsed, setTurnsUsed] = useState(0);
  const [maxTurns, setMaxTurns] = useState(15);
  const [isStreaming, setIsStreaming] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [statusError, setStatusError] = useState<string>('');

  const messages = isMilan ? milanMessages : sarlaMessages;
  const bubbleDismissed = isMilan ? milanBubbleDismissed : sarlaBubbleDismissed;

  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!userChosePersonaRef.current) {
      setPersona(isCoupleRoute ? 'milan' : 'sarla');
    }
  }, [isCoupleRoute]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedHistory = window.sessionStorage.getItem(HISTORY_STORAGE_KEY);
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory) as ChatTurn[];
        setSarlaMessages(parsed);
        setTurnsUsed(parsed.filter((m) => m.role === 'user').length);
      }
      const savedMilan = window.sessionStorage.getItem(MILAN_HISTORY_KEY);
      if (savedMilan) {
        setMilanMessages(JSON.parse(savedMilan) as ChatTurn[]);
      }
      const savedCouple = window.sessionStorage.getItem(MILAN_DISPLAY_KEY);
      if (savedCouple) {
        setCoupleDisplay(JSON.parse(savedCouple) as CoupleDisplayResult);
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
      if (window.sessionStorage.getItem(BUBBLE_DISMISSED_KEY) === '1') {
        setSarlaBubbleDismissed(true);
      }
      if (window.sessionStorage.getItem(MILAN_BUBBLE_DISMISSED_KEY) === '1') {
        setMilanBubbleDismissed(true);
      }
      if (window.sessionStorage.getItem(VOICE_ENABLED_KEY) === '1') {
        setVoiceEnabled(true);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [sarlaMessages, milanMessages, persona, isOpen, showDobForm, showCoupleForm]);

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

  const persistMessagesFor = useCallback((target: ActivePersona, next: ChatTurn[]) => {
    const capped = next.slice(-30);
    if (target === 'milan') {
      setMilanMessages(capped);
    } else {
      setSarlaMessages(capped);
    }
    setTurnsUsed(capped.filter((m) => m.role === 'user').length);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(
          target === 'milan' ? MILAN_HISTORY_KEY : HISTORY_STORAGE_KEY,
          JSON.stringify(capped)
        );
      } catch {}
    }
  }, []);

  const switchPersona = (next: ActivePersona) => {
    if (next === persona || isStreaming) return;
    speech.stop();
    userChosePersonaRef.current = true;
    setPersona(next);
    setShowDobForm(false);
    setShowCoupleForm(false);
    setStatusError('');
    const targetHistory = next === 'milan' ? milanMessages : sarlaMessages;
    setTurnsUsed(targetHistory.filter((m) => m.role === 'user').length);
  };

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
    speech.stop();
    if (isMilan) {
      setMilanMessages([]);
    } else {
      setSarlaMessages([]);
    }
    setTurnsUsed(0);
    setSession(null);
    setStatusError('');
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(isMilan ? MILAN_HISTORY_KEY : HISTORY_STORAGE_KEY);
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      } catch {}
    }
  };

  const toggleVoice = () => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) speech.stop();
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.setItem(VOICE_ENABLED_KEY, next ? '1' : '0');
        } catch {}
      }
      return next;
    });
  };

  const dismissBubble = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isMilan) {
      setMilanBubbleDismissed(true);
    } else {
      setSarlaBubbleDismissed(true);
    }
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(
          isMilan ? MILAN_BUBBLE_DISMISSED_KEY : BUBBLE_DISMISSED_KEY,
          '1'
        );
      } catch {}
    }
  };

  const handleClose = () => {
    speech.stop();
    setIsOpen(false);
  };

  const handleStarterClick = (prompt: string) => {
    if (isMilan) {
      if (prompt === 'Check our marriage compatibility' && !coupleDisplay) {
        setShowCoupleForm(true);
        return;
      }
      void sendMessageText(prompt);
      return;
    }
    if (prompt === labels.quickFuturePrompt && !astrologyContext) {
      setShowDobForm(true);
    }
    void sendMessageText(prompt);
  };

  const handleCoupleComputed = (result: CoupleDisplayResult) => {
    setCoupleDisplay(result);
    setShowCoupleForm(false);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(MILAN_DISPLAY_KEY, JSON.stringify(result));
      } catch {}
    }
    const readingText = formatMilanOfflineReading(result);
    const readingId = `m_${Date.now()}`;
    persistMessagesFor('milan', [
      ...milanMessages,
      {
        id: `u_${Date.now() - 1}`,
        role: 'user',
        text: `Compatibility check for ${result.partnerADisplay.label} & ${result.partnerBDisplay.label} (${result.context.durationLabel})`,
      },
      {
        id: readingId,
        role: 'assistant',
        text: readingText,
        metaTag: `Traditional Index · ${result.context.compatibilityScorePercent}%`,
      },
    ]);
    if (voiceEnabled && speech.supported) {
      speech.speak(readingText, readingId);
    }
  };

  const sendMessageText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || !chatConsentAccepted || isStreaming || turnsUsed >= maxTurns) return;

    const targetPersona: ActivePersona = persona;
    const baseMessages = targetPersona === 'milan' ? milanMessages : sarlaMessages;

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

    const nextHistory = [...baseMessages, userTurn];
    persistMessagesFor(targetPersona, [...nextHistory, placeholderAssistant]);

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
            persona: targetPersona,
            language,
            astrologyContext: targetPersona === 'sarla' ? astrologyContext : null,
            coupleContext:
              targetPersona === 'milan' ? coupleDisplay?.context || null : null,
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
          persistMessagesFor(targetPersona, [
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
          persistMessagesFor(targetPersona, nextHistory);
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
        const updater = (prev: ChatTurn[]) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  text: currentText,
                  cards: currentCards.length > 0 ? currentCards : undefined,
                  metaTag: currentMetaTag || undefined,
                }
              : m
          );
        if (targetPersona === 'milan') {
          setMilanMessages(updater);
        } else {
          setSarlaMessages(updater);
        }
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

      const finalAssistantText = currentText || 'Completed tool check.';
      persistMessagesFor(targetPersona, [
        ...nextHistory,
        {
          id: assistantId,
          role: 'assistant',
          text: finalAssistantText,
          cards: currentCards.length > 0 ? currentCards : undefined,
          metaTag: currentMetaTag || undefined,
        },
      ]);
      if (voiceEnabled && speech.supported) {
        speech.speak(finalAssistantText, assistantId);
      }
    } catch (err) {
      setStatusError(
        err instanceof Error ? err.message : 'Unable to reach assistant endpoint.'
      );
      persistMessagesFor(targetPersona, nextHistory);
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
      <div className="fixed bottom-4 right-4 z-40 flex items-end gap-2.5">
        {!bubbleDismissed && (
          <div
            role="button"
            tabIndex={0}
            onClick={() => setIsOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsOpen(true);
              }
            }}
            className={`sarla-bubble-in relative max-w-[235px] sm:max-w-[265px] rounded-2xl rounded-br-sm bg-white border shadow-xl px-3.5 py-2.5 pr-7 text-left text-[12px] leading-snug text-[#3d0c02] cursor-pointer transition-colors ${
              isMilan
                ? 'border-slate-300 hover:border-[#1f2f46]'
                : 'border-orange-200 hover:border-[#ff9933]'
            }`}
          >
            <button
              type="button"
              onClick={dismissBubble}
              aria-label={labels.dismissBubbleLabel}
              className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100 text-[11px] font-bold flex items-center justify-center border-none bg-transparent cursor-pointer"
            >
              ×
            </button>
            <p className="m-0 font-semibold text-[#231206]">
              {isMilan ? MILAN_BUBBLE_TEXT : labels.proactiveGreeting}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={
            isMilan
              ? 'Milan — Vedic Relationship Astrologer & Numerologist'
              : `${labels.assistantTitle} — ${labels.assistantRole}`
          }
          className={`relative group min-h-[56px] pl-1.5 pr-4 py-1.5 rounded-full text-white font-extrabold text-xs sm:text-sm shadow-xl border flex items-center gap-2.5 cursor-pointer transition-all ${
            isMilan
              ? 'bg-gradient-to-r from-[#1f2f46] to-[#2e4668] hover:from-[#162235] hover:to-[#243855] border-amber-300/70'
              : 'bg-gradient-to-r from-[#8b2f00] to-[#b54800] hover:from-[#702500] hover:to-[#9e3c00] border-amber-300/80'
          }`}
        >
          <span className="relative">
            <GuideAvatar persona={persona} sizeClass="w-11 h-11" speaking={false} />
            <span
              aria-hidden="true"
              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 ${
                isMilan ? 'border-[#1f2f46]' : 'border-[#8b2f00]'
              }`}
            />
          </span>
          <span className="flex flex-col items-start leading-tight">
            <span>{isMilan ? 'Milan' : labels.assistantTitle}</span>
            <span className="text-[10px] font-semibold text-amber-100 hidden sm:inline">
              {isMilan ? 'Relationship & Marriage' : labels.assistantRole}
            </span>
          </span>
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
      <div
        className={`text-white px-3.5 py-2.5 flex items-center justify-between gap-2 ${
          isMilan
            ? 'bg-gradient-to-r from-[#1f2f46] to-[#2e4668]'
            : 'bg-gradient-to-r from-[#8b2f00] to-[#b54800]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <GuideAvatar
            persona={persona}
            sizeClass="w-10 h-10"
            speaking={isStreaming || speech.isSpeaking}
          />
          <div className="min-w-0">
            <div className="font-extrabold text-sm leading-tight truncate">
              {isMilan ? 'Milan' : labels.assistantTitle}
            </div>
            <div className="text-[10.5px] font-semibold text-amber-100 truncate">
              {isMilan ? 'Relationship & Marriage Astrologer' : labels.assistantRole}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {speech.supported && (
            <button
              type="button"
              onClick={toggleVoice}
              aria-pressed={voiceEnabled}
              title={voiceEnabled ? labels.voiceOnLabel : labels.voiceOffLabel}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer flex items-center gap-1 transition-colors ${
                voiceEnabled
                  ? 'bg-amber-300 text-[#231206] border-amber-200'
                  : 'bg-white/15 hover:bg-white/25 text-white border-white/20'
              }`}
            >
              <span aria-hidden="true">{voiceEnabled ? '🔊' : '🔇'}</span>
              <span className="hidden sm:inline">
                {voiceEnabled ? labels.voiceOnLabel : labels.voiceOffLabel}
              </span>
            </button>
          )}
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
            onClick={handleClose}
            aria-label={labels.closeLabel}
            className="min-w-[32px] min-h-[32px] rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold text-sm border-none cursor-pointer flex items-center justify-center"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Character Switcher: Mrs. Sarla (Baby Naming) | Milan (Love & Marriage) */}
      <div className="px-3 py-1.5 bg-white border-b border-orange-100 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => switchPersona('sarla')}
          className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
            !isMilan
              ? 'bg-orange-100 text-[#8b2f00] border-orange-300'
              : 'bg-transparent text-slate-600 border-transparent hover:bg-slate-50'
          }`}
        >
          <img
            src={SARLA_AVATAR_SRC}
            alt=""
            className="w-4 h-4 rounded-full object-cover object-top"
          />
          <span>Mrs. Sarla · Names</span>
        </button>
        <button
          type="button"
          onClick={() => switchPersona('milan')}
          className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
            isMilan
              ? 'bg-slate-100 text-[#1f2f46] border-slate-300'
              : 'bg-transparent text-slate-600 border-transparent hover:bg-slate-50'
          }`}
        >
          <img
            src={MILAN_AVATAR_SRC}
            alt=""
            className="w-4 h-4 rounded-full object-cover object-top"
          />
          <span>Milan · Love &amp; Marriage</span>
        </button>
      </div>

      {/* Live Context Summary + Local Calculator Toggle Bar */}
      <div
        className={`px-4 py-2 border-b text-[11px] flex flex-wrap items-center justify-between gap-2 ${
          isMilan
            ? 'bg-slate-50 border-slate-200 text-[#1f2f46]'
            : 'bg-amber-50 border-orange-100 text-[#5a2200]'
        }`}
      >
        <div className="min-w-0 flex-1">
          {isMilan ? (
            coupleDisplay ? (
              <div className="space-y-0.5">
                <span>
                  <strong>
                    {coupleDisplay.partnerADisplay.label} &amp;{' '}
                    {coupleDisplay.partnerBDisplay.label}
                  </strong>{' '}
                  · {coupleDisplay.context.compatibilityScorePercent}% ({coupleDisplay.context.durationLabel})
                </span>
                <div className="text-[10px] text-slate-600">
                  Moolank {coupleDisplay.partnerADisplay.moolank}/{coupleDisplay.partnerBDisplay.moolank} · Bhagyank {coupleDisplay.partnerADisplay.bhagyank}/{coupleDisplay.partnerBDisplay.bhagyank} · Namank {coupleDisplay.partnerADisplay.namank}/{coupleDisplay.partnerBDisplay.namank}
                </div>
              </div>
            ) : (
              <span className="text-slate-600">Client-Compute · Zero Birth Dates Stored</span>
            )
          ) : astrologyContext ? (
            <div className="space-y-0.5">
              <span>
                {astrologyContext.rashi} · {astrologyContext.nakshatra}
                {astrologyContext.birthTimeKnown ? ` P${astrologyContext.pada}` : ''} ·{' '}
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
        {isMilan ? (
          <button
            type="button"
            onClick={() => setShowCoupleForm((prev) => !prev)}
            className="px-2.5 py-1 rounded-full bg-white hover:bg-slate-100 text-[#1f2f46] font-bold text-[10px] border border-slate-300 cursor-pointer shrink-0"
          >
            {coupleDisplay ? 'Update Couple' : 'Check Compatibility'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowDobForm((prev) => !prev)}
            className="px-2.5 py-1 rounded-full bg-white hover:bg-orange-100 text-[#9e3c00] font-bold text-[10px] border border-orange-200 cursor-pointer shrink-0"
          >
            {astrologyContext ? labels.dobToggleUpdate : labels.dobToggleCompute}
          </button>
        )}
      </div>

      {/* Messages & Inline Components */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#fffdf9] min-h-[220px] max-h-[400px]"
      >
        {!isMilan && showDobForm && (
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

        {isMilan && showCoupleForm && (
          <InlineCoupleForm onComputed={handleCoupleComputed} />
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
                <div className="flex items-start gap-2">
                  <GuideAvatar
                    persona={persona}
                    sizeClass="w-8 h-8"
                    speaking={speech.speakingId === `greeting_${persona}`}
                  />
                  <div
                    className={`flex-1 text-xs rounded-2xl rounded-tl-sm p-3 leading-relaxed space-y-1.5 shadow-2xs border ${
                      isMilan
                        ? 'bg-slate-50 border-slate-200 text-[#1f2f46]'
                        : 'bg-orange-50/90 border-orange-200 text-[#3d0c02]'
                    }`}
                  >
                    <p className="m-0 font-semibold">
                      {isMilan ? MILAN_GREETING : labels.emptyIntro}
                    </p>
                    {isMilan && (
                      <ol className="m-0 pl-4 space-y-0.5 text-[11px] text-slate-700 list-decimal">
                        <li>Both partners&apos; Full Names</li>
                        <li>Both partners&apos; Dates of Birth (DD/MM/YYYY)</li>
                        <li>How long you have been together</li>
                      </ol>
                    )}
                    <p
                      className={`m-0 text-[10px] ${
                        isMilan ? 'text-slate-500' : 'text-[#7d2e00]/80'
                      }`}
                    >
                      {isMilan
                        ? 'AI-assisted relationship guidance · Raw dates of birth stay strictly in your browser.'
                        : labels.emptyPrivacyHint}
                    </p>
                    {speech.supported && (
                      <button
                        type="button"
                        onClick={() => {
                          const gid = `greeting_${persona}`;
                          if (speech.speakingId === gid) {
                            speech.stop();
                          } else {
                            speech.speak(isMilan ? MILAN_GREETING : labels.emptyIntro, gid);
                          }
                        }}
                        className={`inline-flex items-center gap-1 text-[10px] font-bold hover:underline bg-transparent border-none p-0 cursor-pointer ${
                          isMilan ? 'text-[#1f2f46]' : 'text-[#9e3c00]'
                        }`}
                      >
                        <span aria-hidden="true">
                          {speech.speakingId === `greeting_${persona}` ? '⏹' : '🔊'}
                        </span>
                        <span>
                          {speech.speakingId === `greeting_${persona}`
                            ? labels.stopListenLabel
                            : labels.listenLabel}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 pl-10">
                  {(isMilan
                    ? [
                        'Check our marriage compatibility',
                        'How do our names match?',
                        'Best marriage timing themes',
                      ]
                    : [
                        labels.quickFuturePrompt,
                        labels.quickSyllablePrompt,
                        labels.quickNumerologyPrompt,
                      ]
                  ).map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={requiresTurnstileBeforeStart || isStreaming}
                      onClick={() => handleStarterClick(prompt)}
                      className={`text-left text-[11px] font-semibold bg-white border rounded-full px-3 py-1.5 cursor-pointer disabled:opacity-50 transition-colors ${
                        isMilan
                          ? 'text-[#1f2f46] border-slate-300 hover:bg-slate-50'
                          : 'text-[#7d2e00] border-orange-300 hover:bg-orange-50'
                      }`}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, idx) => {
              const isLastStreaming =
                m.role === 'assistant' && isStreaming && idx === messages.length - 1;
              const isThisSpeaking = speech.speakingId === m.id;
              return (
                <div key={m.id} className="space-y-2">
                  {m.role === 'user' ? (
                    <div
                      className={`rounded-2xl rounded-br-sm px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line text-white ml-8 ${
                        isMilan ? 'bg-[#1f2f46]' : 'bg-[#9e3c00]'
                      }`}
                    >
                      {m.text}
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 mr-1">
                      <GuideAvatar
                        persona={persona}
                        sizeClass="w-7 h-7"
                        speaking={isLastStreaming || isThisSpeaking}
                      />
                      <div
                        className={`flex-1 min-w-0 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line border ${
                          isMilan
                            ? 'bg-slate-50 border-slate-200 text-[#1f2f46]'
                            : 'bg-orange-50 border-orange-100 text-[#3d0c02]'
                        }`}
                      >
                        {m.text || (isStreaming ? '...' : '')}
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-semibold truncate ${
                              isMilan ? 'text-slate-500' : 'text-[#7d2e00]/80'
                            }`}
                          >
                            {m.metaTag || ''}
                          </span>
                          {speech.supported && m.text && !isLastStreaming && (
                            <button
                              type="button"
                              onClick={() =>
                                isThisSpeaking
                                  ? speech.stop()
                                  : speech.speak(m.text, m.id)
                              }
                              aria-label={
                                isThisSpeaking
                                  ? labels.stopListenLabel
                                  : labels.listenLabel
                              }
                              className={`inline-flex items-center gap-1 text-[10px] font-bold hover:underline bg-transparent border-none p-0 cursor-pointer shrink-0 ${
                                isMilan ? 'text-[#1f2f46]' : 'text-[#9e3c00]'
                              }`}
                            >
                              <span aria-hidden="true">
                                {isThisSpeaking ? '⏹' : '🔊'}
                              </span>
                              <span>
                                {isThisSpeaking
                                  ? labels.stopListenLabel
                                  : labels.listenLabel}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {m.cards && m.cards.length > 0 && (
                    <div className="grid grid-cols-1 gap-2 pl-9 mr-1">
                      {m.cards.map((card) => (
                        <ChatNameCardView key={card.id} card={card} labels={labels} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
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
