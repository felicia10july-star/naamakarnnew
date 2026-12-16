'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const LANG_BCP47: Record<string, string[]> = {
  en: ['en-IN', 'en-GB', 'en-US'],
  hi: ['hi-IN', 'en-IN'],
  ta: ['ta-IN', 'en-IN'],
  te: ['te-IN', 'en-IN'],
  kn: ['kn-IN', 'en-IN'],
  ml: ['ml-IN', 'en-IN'],
  bn: ['bn-IN', 'en-IN'],
  gu: ['gu-IN', 'en-IN'],
  pa: ['pa-IN', 'en-IN'],
  mr: ['mr-IN', 'hi-IN', 'en-IN'],
};

const FEMALE_VOICE_HINTS =
  /\b(female|woman|heera|veena|lekha|priya|raveena|aditi|neerja|kalpana|swara|ananya|isha|sangeeta|kavya|pallavi|shruti|vani|shreya|samantha|victoria|kate|serena|moira|karen|zira|aria|jenny|ava)\b/i;

const MALE_VOICE_HINTS =
  /\b(male|man|ravi|prabhat|madhur|daniel|alex|david|mark|george|oliver|thomas|rishi|mohan)\b/i;

/** Strips markdown formatting so spoken prose sounds calm and natural. */
export function stripMarkdownForSpeech(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/#{1,6}\s*/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[•·|✨🔒🗓️🔊🔇]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickWarmVoice(
  voices: SpeechSynthesisVoice[],
  language: string
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const preferredTags = LANG_BCP47[language] || LANG_BCP47.en;

  for (const tag of preferredTags) {
    const tagLower = tag.toLowerCase();
    const prefix = tagLower.split('-')[0];
    const matching = voices.filter((v) => {
      const vl = (v.lang || '').toLowerCase().replace('_', '-');
      return vl === tagLower || (tagLower === 'en-in' ? false : vl.startsWith(`${prefix}-`));
    });
    if (!matching.length) continue;

    const female = matching.find(
      (v) => FEMALE_VOICE_HINTS.test(v.name) && !MALE_VOICE_HINTS.test(v.name)
    );
    if (female) return female;

    const nonMale = matching.find((v) => !MALE_VOICE_HINTS.test(v.name));
    if (nonMale) return nonMale;

    return matching[0];
  }

  return (
    voices.find((v) => FEMALE_VOICE_HINTS.test(v.name) && !MALE_VOICE_HINTS.test(v.name)) ||
    voices.find((v) => /en-in/i.test(v.lang)) ||
    voices[0] ||
    null
  );
}

export function useSpeechSynthesis(language: string) {
  const [supported, setSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      setSupported(false);
      return;
    }

    setSupported(true);
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      voicesRef.current = synth.getVoices() || [];
    };
    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);

    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
      synth.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeakingId(null);
  }, []);

  const speak = useCallback(
    (text: string, id = 'default') => {
      if (!supported || typeof window === 'undefined') return;
      const cleaned = stripMarkdownForSpeech(text);
      if (!cleaned) return;

      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(cleaned);
      const voices = voicesRef.current.length ? voicesRef.current : synth.getVoices() || [];
      const voice = pickWarmVoice(voices, language);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = (LANG_BCP47[language] || LANG_BCP47.en)[0];
      }
      utterance.rate = 0.94;
      utterance.pitch = 1.02;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSpeakingId(id);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setSpeakingId(null);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSpeakingId(null);
      };

      synth.speak(utterance);
    },
    [supported, language]
  );

  return { supported, isSpeaking, speakingId, speak, stop };
}
