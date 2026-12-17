'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { AstrologyContext } from '@/lib/astrology-context';

export type { AstrologyContext };

// ==========================================
// TYPES
// ==========================================
export type Gender = 'boy' | 'girl' | 'unisex';
export type RashiKey =
  | 'mesha' | 'vrishabha' | 'mithuna' | 'karka'
  | 'simha' | 'kanya' | 'tula' | 'vrishchika'
  | 'dhanu' | 'makara' | 'kumbha' | 'meena';

export interface NameEntry {
  id: string;
  name_latin: string;
  name_native: string;
  meaning: string;
  gender: 'Boy' | 'Girl' | 'Unisex';
  rashi: RashiKey;
  nakshatra?: string;
  chaldean_destiny?: number;
  classification?: 'Modern' | 'Traditional' | 'Mythological';
}

export type Language = 'en' | 'hi' | 'ta' | 'te' | 'kn' | 'ml' | 'bn' | 'gu' | 'pa' | 'mr';

interface AppState {
  // Language
  language: Language;
  setLanguage: (lang: Language) => void;

  // Name generation flow
  selectedGender: Gender;
  setSelectedGender: (g: Gender) => void;
  selectedRashi: RashiKey | null;
  setSelectedRashi: (r: RashiKey | null) => void;
  generatedNames: NameEntry[];
  setGeneratedNames: (names: NameEntry[]) => void;

  // Shortlist (saved names)
  shortlist: NameEntry[];
  addToShortlist: (name: NameEntry) => void;
  removeFromShortlist: (id: string) => void;
  isShortlisted: (id: string) => boolean;

  // Premium state
  premiumUnlocked: boolean;
  setPremiumUnlocked: (v: boolean) => void;

  // Ephemeral non-identifying chart context & chat consent (memory / sessionStorage only)
  astrologyContext: AstrologyContext | null;
  setAstrologyContext: (ctx: AstrologyContext | null) => void;
  chatConsentAccepted: boolean;
  setChatConsentAccepted: (v: boolean) => void;
}

// ==========================================
// CONTEXT
// ==========================================
import { useParams } from 'next/navigation';

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const params = useParams();
  const urlLang = (params?.lang as Language) || 'en';
  const [language, setLanguage] = useState<Language>(urlLang);

  // Sync state if URL changes
  React.useEffect(() => {
    if (urlLang && urlLang !== language) {
      setLanguage(urlLang);
    }
  }, [urlLang, language]);

  const [selectedGender, setSelectedGender] = useState<Gender>('boy');
  const [selectedRashi, setSelectedRashi] = useState<RashiKey | null>(null);
  const [generatedNames, setGeneratedNames] = useState<NameEntry[]>([]);
  const [shortlist, setShortlist] = useState<NameEntry[]>([]);
  const [shortlistHydrated, setShortlistHydrated] = useState(false);
  const [premiumUnlocked, setPremiumUnlocked] = useState(false);
  const [astrologyContext, setAstrologyContextState] = useState<AstrologyContext | null>(null);
  const [chatConsentAccepted, setChatConsentAcceptedState] = useState(false);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedShortlist = window.localStorage.getItem('naamakaran_shortlist_v1');
      if (savedShortlist) {
        const parsed = JSON.parse(savedShortlist);
        if (Array.isArray(parsed)) setShortlist(parsed as NameEntry[]);
      }
      const savedCtx = window.sessionStorage.getItem('naamakaran_astro_context');
      if (savedCtx) {
        setAstrologyContextState(JSON.parse(savedCtx) as AstrologyContext);
      }
      if (window.sessionStorage.getItem('naamakaran_chat_consent') === 'true') {
        setChatConsentAcceptedState(true);
      }
    } catch {
      // Ignore storage access errors in private browsing modes
    } finally {
      setShortlistHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    if (!shortlistHydrated || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem('naamakaran_shortlist_v1', JSON.stringify(shortlist));
    } catch {
      // Ignore quota or storage restriction errors
    }
  }, [shortlist, shortlistHydrated]);

  const setAstrologyContext = (ctx: AstrologyContext | null) => {
    setAstrologyContextState(ctx);
    if (typeof window !== 'undefined') {
      try {
        if (ctx) {
          window.sessionStorage.setItem('naamakaran_astro_context', JSON.stringify(ctx));
        } else {
          window.sessionStorage.removeItem('naamakaran_astro_context');
        }
      } catch {}
    }
  };

  const setChatConsentAccepted = (v: boolean) => {
    setChatConsentAcceptedState(v);
    if (typeof window !== 'undefined') {
      try {
        if (v) {
          window.sessionStorage.setItem('naamakaran_chat_consent', 'true');
        } else {
          window.sessionStorage.removeItem('naamakaran_chat_consent');
        }
      } catch {}
    }
  };

  const addToShortlist = (name: NameEntry) => {
    setShortlist((prev) =>
      prev.find((n) => n.id === name.id) ? prev : [...prev, name]
    );
  };

  const removeFromShortlist = (id: string) => {
    setShortlist((prev) => prev.filter((n) => n.id !== id));
  };

  const isShortlisted = (id: string) => shortlist.some((n) => n.id === id);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        selectedGender,
        setSelectedGender,
        selectedRashi,
        setSelectedRashi,
        generatedNames,
        setGeneratedNames,
        shortlist,
        addToShortlist,
        removeFromShortlist,
        isShortlisted,
        premiumUnlocked,
        setPremiumUnlocked,
        astrologyContext,
        setAstrologyContext,
        chatConsentAccepted,
        setChatConsentAccepted,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
