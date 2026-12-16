'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import {
  type CoupleDisplayResult,
  formatMilanOfflineReading,
} from '@/lib/milan-compatibility';
import InlineCoupleForm from './InlineCoupleForm';
import MarkdownText from './MarkdownText';
import { useSpeechSynthesis } from './useSpeechSynthesis';

const MILAN_AVATAR_SRC = '/images/milan-avatar.jpg';
const MILAN_SESSION_KEY = 'naamakaran_milan_session';
const MILAN_HISTORY_KEY = 'naamakaran_milan_history';
const MILAN_DISPLAY_KEY = 'naamakaran_milan_couple_local';
const MILAN_BUBBLE_DISMISSED_KEY = 'naamakaran_milan_bubble_dismissed';
const MILAN_VOICE_KEY = 'naamakaran_milan_voice_enabled';
const MILAN_CONSENT_KEY = 'naamakaran_milan_consent_accepted';
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';

const MILAN_OPENING_GREETING =
  "Namaste! Welcome to Milan. Do you want to know what the stars and numbers reveal about your relationship's future and your chances of getting married?";
const MILAN_BUBBLE_TEXT =
  'Namaste! Welcome to Milan. Want to know your relationship future & marriage chances?';

interface MilanTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  metaTag?: string;
}

interface EphemeralSessionState {
  token: string;
  expiresAt: number;
  maxTurns: number;
  turnstileEnforced: boolean;
}

function MilanAvatar({
  sizeClass,
  speaking = false,
}: {
  sizeClass: string;
  speaking?: boolean;
}) {
  return (
    <span
      className={`relative inline-flex shrink-0 rounded-full p-[2px] bg-gradient-to-tr from-[#7b1e3a] via-[#d49a3a] to-[#f4d48c] ${
        speaking ? 'sarla-avatar-speak' : 'sarla-avatar-breathe'
      }`}
    >
      <img
        src={MILAN_AVATAR_SRC}
        alt="Milan — Indian wedding couple compatibility guide"
        className={`${sizeClass} rounded-full object-cover object-[50%_26%] block bg-amber-50`}
      />
    </span>
  );
}

function MilanRelationshipConsent({
  checked,
  onToggle,
  onAccept,
  language,
  compact = false,
}: {
  checked: boolean;
  onToggle: (v: boolean) => void;
  onAccept: () => void;
  language: string;
  compact?: boolean;
}) {
  const privacyHref = language === 'hi' ? '/hi/privacy' : '/en/privacy';
  const termsHref = language === 'hi' ? '/hi/terms' : '/en/terms';
  return (
    <div
      className={`rounded-xl border border-rose-200 bg-rose-50/70 text-[#3d1724] ${
        compact ? 'p-3 space-y-2 text-[11px]' : 'p-4 space-y-2.5 text-xs'
      }`}
    >
      <div className="font-extrabold text-[#7b1e3a] flex items-center gap-1.5">
        <span aria-hidden="true">🔒</span>
        <span>Private &amp; Stateless Relationship Assistant</span>
      </div>
      {!compact && (
        <ul className="m-0 pl-4 space-y-1 list-disc leading-relaxed text-[#4f2030]">
          <li>
            Both partners&apos; dates of birth, optional birth times, and cities stay strictly in
            your browser; only derived numbers (Moolank, Bhagyank, Namank) are shared when you
            chat.
          </li>
          <li>
            No server database stores your relationship details or chat history. Messages live only
            in browser session memory.
          </li>
          <li>
            Readings offer traditional Ank Shastra &amp; Jyotish cultural guidance—never guaranteed
            fate, medical, or financial advice.
          </li>
        </ul>
      )}
      <div className="flex flex-wrap gap-3 text-[10.5px]">
        <a
          href={privacyHref}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#7b1e3a] underline"
        >
          Privacy Policy
        </a>
        <a
          href={termsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#7b1e3a] underline"
        >
          Terms &amp; Conditions
        </a>
      </div>
      <label className="flex items-start gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onToggle(e.target.checked)}
          className="mt-0.5 rounded border-rose-300 text-[#7b1e3a] focus:ring-[#7b1e3a]"
        />
        <span className="font-semibold leading-snug">
          I understand and consent to optional stateless AI relationship &amp; compatibility
          assistance.
        </span>
      </label>
      <button
        type="button"
        disabled={!checked}
        onClick={onAccept}
        className="w-full min-h-[38px] px-4 py-2 rounded-lg font-extrabold text-xs text-white bg-[#7b1e3a] hover:bg-[#5e162b] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer border-none"
      >
        Enable Relationship Assistant
      </button>
    </div>
  );
}

export default function MilanChatWidget({
  mode = 'floating',
}: {
  mode?: 'floating' | 'inline';
}) {
  const isInline = mode === 'inline';
  const { language } = useAppContext();
  const speech = useSpeechSynthesis(language, 'male');

  const [isOpen, setIsOpen] = useState(isInline);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [milanConsent, setMilanConsent] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [showCoupleForm, setShowCoupleForm] = useState(isInline);
  const [coupleDisplay, setCoupleDisplay] = useState<CoupleDisplayResult | null>(null);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<MilanTurn[]>([]);
  const [session, setSession] = useState<EphemeralSessionState | null>(null);
  const [turnsUsed, setTurnsUsed] = useState(0);
  const [maxTurns, setMaxTurns] = useState(15);
  const [isStreaming, setIsStreaming] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [statusError, setStatusError] = useState('');

  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedHistory = window.sessionStorage.getItem(MILAN_HISTORY_KEY);
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory) as MilanTurn[];
        setMessages(parsed);
        setTurnsUsed(parsed.filter((m) => m.role === 'user').length);
      }
      const savedCouple = window.sessionStorage.getItem(MILAN_DISPLAY_KEY);
      if (savedCouple) {
        const parsedCouple = JSON.parse(savedCouple) as CoupleDisplayResult;
        setCoupleDisplay(parsedCouple);
        if (isInline && savedHistory) setShowCoupleForm(false);
      }
      const savedSession = window.sessionStorage.getItem(MILAN_SESSION_KEY);
      if (savedSession) {
        const parsedSession = JSON.parse(savedSession) as EphemeralSessionState;
        if (parsedSession.expiresAt > Date.now()) {
          setSession(parsedSession);
          setMaxTurns(parsedSession.maxTurns || 15);
        } else {
          window.sessionStorage.removeItem(MILAN_SESSION_KEY);
        }
      }
      if (window.sessionStorage.getItem(MILAN_BUBBLE_DISMISSED_KEY) === '1') {
        setBubbleDismissed(true);
      }
      if (window.sessionStorage.getItem(MILAN_VOICE_KEY) === '1') {
        setVoiceEnabled(true);
      }
      if (window.sessionStorage.getItem(MILAN_CONSENT_KEY) === '1') {
        setMilanConsent(true);
        setConsentChecked(true);
      }
    } catch {}
  }, [isInline]);

  useEffect(() => {
    if (scrollRef.current && messages.length > 0) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if ((!isOpen && !isInline) || !milanConsent || !TURNSTILE_SITE_KEY || session) return;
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
  }, [isOpen, isInline, milanConsent, session]);

  const persistMessages = useCallback((next: MilanTurn[]) => {
    const capped = next.slice(-30);
    setMessages(capped);
    setTurnsUsed(capped.filter((m) => m.role === 'user').length);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(MILAN_HISTORY_KEY, JSON.stringify(capped));
      } catch {}
    }
  }, []);

  const acceptConsent = () => {
    setMilanConsent(true);
    setConsentChecked(true);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(MILAN_CONSENT_KEY, '1');
      } catch {}
    }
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
        throw new Error(data.error || 'Could not start a secure session.');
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
          window.sessionStorage.setItem(MILAN_SESSION_KEY, JSON.stringify(minted));
        } catch {}
      }
      return minted;
    },
    [session, turnstileToken]
  );

  const resetChatSession = () => {
    speech.stop();
    setMessages([]);
    setTurnsUsed(0);
    setSession(null);
    setStatusError('');
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(MILAN_HISTORY_KEY);
        window.sessionStorage.removeItem(MILAN_SESSION_KEY);
      } catch {}
    }
  };

  const toggleVoice = () => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) speech.stop();
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.setItem(MILAN_VOICE_KEY, next ? '1' : '0');
        } catch {}
      }
      return next;
    });
  };

  const dismissBubble = (e: React.MouseEvent) => {
    e.stopPropagation();
    setBubbleDismissed(true);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(MILAN_BUBBLE_DISMISSED_KEY, '1');
      } catch {}
    }
  };

  const handleClose = () => {
    speech.stop();
    setIsOpen(false);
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
    persistMessages([
      ...messages,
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
    if (!trimmed || !milanConsent || isStreaming || turnsUsed >= maxTurns) return;

    setStatusError('');
    setInput('');
    setIsStreaming(true);

    const userTurn: MilanTurn = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const assistantId = `a_${Date.now() + 1}`;
    const placeholder: MilanTurn = {
      id: assistantId,
      role: 'assistant',
      text: '',
    };

    const nextHistory = [...messages, userTurn];
    persistMessages([...nextHistory, placeholder]);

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
            persona: 'milan',
            language,
            coupleContext: coupleDisplay?.context || null,
            messages: nextHistory.map((m) => ({ role: m.role, content: m.text })),
          }),
        });

      let response = await postChat(activeSession.token);
      if (response.status === 401) {
        activeSession = await ensureSession(true);
        response = await postChat(activeSession.token);
      }

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        const fallbackMsg = errJson.error || `Unable to respond (HTTP ${response.status}).`;
        if (response.status === 422) {
          persistMessages([
            ...nextHistory,
            { id: assistantId, role: 'assistant', text: fallbackMsg, metaTag: 'Guardrail' },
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
      let currentMetaTag = '';

      const flushUpdate = () => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, text: currentText, metaTag: currentMetaTag || undefined }
              : m
          )
        );
      };

      const processEventBlock = (block: string) => {
        const lines = block.split(/\r?\n/);
        let eventName = 'message';
        let dataLine = '';
        for (const line of lines) {
          if (line.startsWith('event:')) eventName = line.slice(6).trim();
          else if (line.startsWith('data:')) dataLine += line.slice(5).trim();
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
          const modeStr = typeof parsed.mode === 'string' ? parsed.mode : '';
          if (typeof parsed.turnsUsed === 'number') setTurnsUsed(parsed.turnsUsed);
          if (typeof parsed.maxTurns === 'number') setMaxTurns(parsed.maxTurns);
          currentMetaTag = modeStr === 'deterministic_tool_mode' ? `${model} (tool mode)` : model;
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

      const finalText = currentText || 'Completed compatibility check.';
      persistMessages([
        ...nextHistory,
        { id: assistantId, role: 'assistant', text: finalText, metaTag: currentMetaTag || undefined },
      ]);
      if (voiceEnabled && speech.supported) {
        speech.speak(finalText, assistantId);
      }
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Unable to reach Milan right now.');
      persistMessages(nextHistory);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleStarterClick = (prompt: string) => {
    if (prompt === 'Check our marriage compatibility' && !coupleDisplay) {
      setShowCoupleForm(true);
      return;
    }
    void sendMessageText(prompt);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessageText(input);
  };

  if (!isInline && !isOpen) {
    return (
      <div className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-2">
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
            className="sarla-bubble-in relative max-w-[230px] sm:max-w-[270px] rounded-2xl rounded-bl-sm bg-white border border-rose-200 hover:border-[#7b1e3a] shadow-xl px-3.5 py-2 pr-7 text-left text-[11.5px] leading-snug text-[#3d1724] cursor-pointer transition-colors"
          >
            <button
              type="button"
              onClick={dismissBubble}
              aria-label="Dismiss greeting"
              className="absolute top-1 right-1 w-5 h-5 rounded-full text-rose-500 hover:text-[#7b1e3a] hover:bg-rose-50 text-[11px] font-bold flex items-center justify-center border-none bg-transparent cursor-pointer"
            >
              ×
            </button>
            <p className="m-0 font-semibold">{MILAN_BUBBLE_TEXT}</p>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Milan — Relationship & Marriage Compatibility"
          className="relative min-h-[54px] pl-1.5 pr-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#6d1933] to-[#2e4668] hover:from-[#571228] hover:to-[#22354f] text-white font-extrabold text-xs sm:text-sm shadow-xl border border-amber-300/80 flex items-center gap-2 cursor-pointer transition-all"
        >
          <span className="relative">
            <MilanAvatar sizeClass="w-10 h-10 sm:w-11 sm:h-11" speaking={false} />
            <span
              aria-hidden="true"
              className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#6d1933]"
            />
          </span>
          <span className="flex flex-col items-start leading-tight">
            <span>💞 Milan</span>
            <span className="text-[10px] font-semibold text-amber-100 hidden sm:inline">
              Marriage &amp; Compatibility
            </span>
          </span>
        </button>
      </div>
    );
  }

  const requiresTurnstileBeforeStart = Boolean(
    TURNSTILE_SITE_KEY && !session && !turnstileToken
  );

  const openPageHref = language === 'hi' ? '/hi/milan' : '/en/milan';

  return (
    <div
      role={isInline ? 'region' : 'dialog'}
      aria-label="Milan — Relationship Astrologer & Numerologist"
      className={
        isInline
          ? 'w-full flex flex-col bg-white rounded-3xl border border-rose-200/80 shadow-xl overflow-hidden'
          : 'fixed bottom-4 left-4 z-50 w-[min(94vw,430px)] max-h-[88vh] flex flex-col bg-white rounded-2xl border border-rose-200 shadow-2xl overflow-hidden'
      }
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-[#6d1933] via-[#4c2b4f] to-[#1f2f46] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <MilanAvatar sizeClass="w-10 h-10" speaking={isStreaming || speech.isSpeaking} />
          <div className="min-w-0">
            <div className="font-extrabold text-sm leading-tight truncate">
              Milan — Marriage &amp; Compatibility
            </div>
            <div className="text-[10.5px] font-semibold text-amber-100 truncate">
              Vedic Relationship Astrologer &amp; Numerologist
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {!isInline && (
            <a
              href={openPageHref}
              className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[10px] font-bold no-underline hidden sm:inline-block"
            >
              Full Page
            </a>
          )}
          {speech.supported && (
            <button
              type="button"
              onClick={toggleVoice}
              aria-pressed={voiceEnabled}
              title={voiceEnabled ? 'Voice On' : 'Voice'}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer flex items-center gap-1 transition-colors ${
                voiceEnabled
                  ? 'bg-amber-300 text-[#1f2f46] border-amber-200'
                  : 'bg-white/15 hover:bg-white/25 text-white border-white/20'
              }`}
            >
              <span aria-hidden="true">{voiceEnabled ? '🔊' : '🔇'}</span>
              <span className="hidden sm:inline">{voiceEnabled ? 'Voice On' : 'Voice'}</span>
            </button>
          )}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={resetChatSession}
              className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[10px] font-bold border-none cursor-pointer"
            >
              New Chat
            </button>
          )}
          {!isInline && (
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close Milan chat"
              className="min-w-[32px] min-h-[32px] rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold text-sm border-none cursor-pointer flex items-center justify-center"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Live Couple Summary Bar */}
      <div className="px-4 py-2 bg-rose-50/70 border-b border-rose-100 text-[11px] text-[#3d1724] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="min-w-0 flex-1">
          {coupleDisplay ? (
            <div className="space-y-0.5">
              <span>
                <strong>
                  {coupleDisplay.partnerADisplay.label} &amp;{' '}
                  {coupleDisplay.partnerBDisplay.label}
                </strong>{' '}
                · {coupleDisplay.context.compatibilityScorePercent}% (
                {coupleDisplay.context.durationLabel})
              </span>
              <div className="text-[10px] text-[#6d3b4c]">
                Moolank {coupleDisplay.partnerADisplay.moolank}/
                {coupleDisplay.partnerBDisplay.moolank} · Bhagyank{' '}
                {coupleDisplay.partnerADisplay.bhagyank}/{coupleDisplay.partnerBDisplay.bhagyank}{' '}
                · Namank {coupleDisplay.partnerADisplay.namank}/
                {coupleDisplay.partnerBDisplay.namank}
              </div>
            </div>
          ) : (
            <span className="text-[#6d3b4c]">
              Private In-Browser Calculation · Zero Birth Dates Stored
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowCoupleForm((prev) => !prev)}
          className="px-2.5 py-1 rounded-full bg-white hover:bg-rose-50 text-[#7b1e3a] font-bold text-[10px] border border-rose-300 cursor-pointer shrink-0"
        >
          {showCoupleForm
            ? 'Hide Form'
            : coupleDisplay
            ? 'Update Couple'
            : 'Check Compatibility'}
        </button>
      </div>

      {/* Body — unclipped in inline mode so the entire Couple Compatibility form is immediately visible */}
      <div
        ref={scrollRef}
        className={`flex-1 p-4 space-y-4 bg-[#fcfafb] ${
          isInline ? 'overflow-visible' : 'overflow-y-auto min-h-[260px]'
        }`}
      >
        {/* Compatibility Calculator Form — ALWAYS unclipped above consent */}
        {showCoupleForm && <InlineCoupleForm onComputed={handleCoupleComputed} />}

        {/* Milan Opening Greeting */}
        {messages.length === 0 && (
          <div className="space-y-2.5">
            <div className="flex items-start gap-2.5">
              <MilanAvatar
                sizeClass="w-8 h-8"
                speaking={speech.speakingId === 'milan_greeting'}
              />
              <div className="flex-1 text-xs bg-white border border-rose-100 text-[#1f2f46] rounded-2xl rounded-tl-sm p-3.5 leading-relaxed space-y-1.5 shadow-2xs">
                <p className="m-0 font-semibold">{MILAN_OPENING_GREETING}</p>
                <ol className="m-0 pl-4 space-y-0.5 text-[11px] text-slate-700 list-decimal">
                  <li>Both partners&apos; Full Names</li>
                  <li>Both partners&apos; Dates of Birth (DD/MM/YYYY)</li>
                  <li>Duration of your relationship (how long you have been together)</li>
                </ol>
                {speech.supported && (
                  <button
                    type="button"
                    onClick={() =>
                      speech.speakingId === 'milan_greeting'
                        ? speech.stop()
                        : speech.speak(MILAN_OPENING_GREETING, 'milan_greeting')
                    }
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-[#7b1e3a] hover:underline bg-transparent border-none p-0 cursor-pointer"
                  >
                    <span aria-hidden="true">
                      {speech.speakingId === 'milan_greeting' ? '⏹' : '🔊'}
                    </span>
                    <span>
                      {speech.speakingId === 'milan_greeting' ? 'Stop' : 'Listen'}
                    </span>
                  </button>
                )}
              </div>
            </div>
            {milanConsent && (
              <div className="flex flex-wrap gap-1.5 pl-10">
                {[
                  'Check our marriage compatibility',
                  'How do our names match?',
                  'Best marriage timing themes',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={requiresTurnstileBeforeStart || isStreaming}
                    onClick={() => handleStarterClick(prompt)}
                    className="text-left text-[11px] font-semibold text-[#7b1e3a] bg-white hover:bg-rose-50 border border-rose-200 rounded-full px-3 py-1.5 cursor-pointer disabled:opacity-50 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Conversation Messages (with proper safe Markdown rendering) */}
        {messages.map((m, idx) => {
          const isLastStreaming =
            m.role === 'assistant' && isStreaming && idx === messages.length - 1;
          const isThisSpeaking = speech.speakingId === m.id;
          return (
            <div key={m.id} className="space-y-2">
              {m.role === 'user' ? (
                <div className="rounded-2xl rounded-br-sm px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line bg-[#1f2f46] text-white ml-8">
                  {m.text}
                </div>
              ) : (
                <div className="flex items-start gap-2.5 mr-1">
                  <MilanAvatar
                    sizeClass="w-7 h-7"
                    speaking={isLastStreaming || isThisSpeaking}
                  />
                  <div className="flex-1 min-w-0 rounded-2xl rounded-tl-sm px-4 py-3 text-xs bg-white border border-rose-100 text-[#1f2f46] shadow-2xs">
                    {m.text ? (
                      <MarkdownText text={m.text} />
                    ) : isStreaming ? (
                      <span>...</span>
                    ) : null}
                    <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-[#6d3b4c] font-semibold truncate">
                        {m.metaTag || ''}
                      </span>
                      {speech.supported && m.text && !isLastStreaming && (
                        <button
                          type="button"
                          onClick={() =>
                            isThisSpeaking ? speech.stop() : speech.speak(m.text, m.id)
                          }
                          aria-label={isThisSpeaking ? 'Stop' : 'Listen'}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-[#7b1e3a] hover:underline bg-transparent border-none p-0 cursor-pointer shrink-0"
                        >
                          <span aria-hidden="true">{isThisSpeaking ? '⏹' : '🔊'}</span>
                          <span>{isThisSpeaking ? 'Stop' : 'Listen'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Dedicated Relationship Consent Card — compact and BELOW the form so it never clips inputs */}
        {!milanConsent && (
          <MilanRelationshipConsent
            checked={consentChecked}
            onToggle={setConsentChecked}
            onAccept={acceptConsent}
            language={language}
            compact={showCoupleForm}
          />
        )}

        {TURNSTILE_SITE_KEY && milanConsent && !session && (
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
        className="p-3 border-t border-rose-100 bg-white space-y-1.5 shrink-0"
      >
        <div className="flex items-center justify-between text-[10px] text-[#6d3b4c] px-0.5">
          <span>
            Turn {turnsUsed} / {maxTurns}
          </span>
          {turnsUsed >= maxTurns && (
            <button
              type="button"
              onClick={resetChatSession}
              className="text-[#7b1e3a] font-bold underline bg-transparent border-none cursor-pointer p-0"
            >
              New Chat
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={
              !milanConsent ||
              isStreaming ||
              turnsUsed >= maxTurns ||
              requiresTurnstileBeforeStart
            }
            placeholder={
              milanConsent
                ? 'Ask Milan about marriage timing, trust, or compatibility...'
                : 'Enable relationship assistant above to chat...'
            }
            aria-label="Message Milan"
            className="flex-1 min-h-[40px] px-3 py-2 text-xs rounded-xl border border-rose-200 focus:border-[#7b1e3a] outline-none disabled:bg-gray-50 disabled:text-gray-500"
          />
          <button
            type="submit"
            disabled={
              !milanConsent ||
              !input.trim() ||
              isStreaming ||
              turnsUsed >= maxTurns ||
              requiresTurnstileBeforeStart
            }
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#7b1e3a] hover:bg-[#5e162b] text-white font-bold text-xs border-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {isStreaming ? '...' : 'Send'}
          </button>
        </div>
      </form>
    </div>
  );
}
