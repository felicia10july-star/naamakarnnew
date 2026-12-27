'use client';

import Link from 'next/link';
import { useAppContext } from '@/context/AppContext';
import { useTranslation } from '@/lib/dictionaries';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  ALL_LOCALES,
  LANGUAGE_LABELS,
  getAvailableLocalesForPath,
  resolveIndexableNavHref,
} from '@/lib/seo/locales';

type NavLink = {
  href: string;
  en: string;
  hi: string;
  ta: string;
  te: string;
  kn: string;
  ml: string;
  bn: string;
  gu: string;
  pa: string;
  mr: string;
};

const LINKS: NavLink[] = [
  { href: '/',                                  en: '🏠 Home',               hi: '🏠 होम',                 ta: '🏠 முகப்பு',            te: '🏠 హోమ్',              kn: '🏠 ಮನೆ',                ml: '🏠 ഹോം',               bn: '🏠 হোম',               gu: '🏠 હોમ',              pa: '🏠 ਹੋਮ',            mr: '🏠 होम'               },
  { href: '/name-starting-letter-by-dob-time', en: '✨ Letters by DOB',     hi: '✨ जन्म तिथि से अक्षर',    ta: '✨ பிறந்த தேதி எழுத்து', te: '✨ పుట్టిన తేదీ అక్షరం',  kn: '✨ ದಿನಾಂಕದಿಂದ ಅಕ್ಷರ',  ml: '✨ ജനന തീയതി അക്ഷരം',   bn: '✨ জন্ম তারিখের অক্ষর',  gu: '✨ જન્મ તારીખથી અক্ষર', pa: '✨ ਜਨਮ ਮਿਤੀ ਤੋਂ ਅੱਖਰ', mr: '✨ जन्म तारखेवरून अक्षर' },
  { href: '/combine-parents-names',             en: '🧬 Combine Names',      hi: '🧬 नाम जोड़ें',         ta: '🧬 பெயர் சேர்க்க',     te: '🧬 పేర్లు కలపండి',      kn: '🧬 ಹೆಸರು ಸೇರಿಸಿ',      ml: '🧬 പേര് ചേർക്കുക',       bn: '🧬 নাম মেলান',         gu: '🧬 નામ જોડો',          pa: '🧬 ਨਾਮ ਜੋੜੋ',        mr: '🧬 नाव जोडा'       },
  { href: '/milan',                             en: '💞 Milan (Marriage & Compatibility)', hi: '💞 मिलन (विवाह एवं अनुकूलता)', ta: '💞 மிலன் (திருமணம்)', te: '💞 మిలన్ (వివాహం)', kn: '💞 ಮಿಲನ್ (ವಿವಾಹ)', ml: '💞 മിലൻ (വിവാഹം)', bn: '💞 মিলন (বিবাহ)', gu: '💞 મિલન (લગ્ન)', pa: '💞 ਮਿਲਨ (ਵਿਆਹ)', mr: '💞 मिलन (विवाह)' },
  { href: '/names',                             en: '🔤 Names (A–Z)',        hi: '🔤 नाम (A–Z)',           ta: '🔤 பெயர்கள் (A–Z)',      te: '🔤 పేర్లు (A–Z)',       kn: '🔤 ಹೆಸರುಗಳು (A–Z)',     ml: '🔤 പേരുകൾ (A–Z)',       bn: '🔤 নাম (A–Z)',         gu: '🔤 નામો (A–Z)',       pa: '🔤 ਨਾਮ (A–Z)',       mr: '🔤 नावे (A–Z)'        },
  { href: '/rashi',                             en: '🔭 By Rashi',           hi: '🔭 राशि अनुसार',         ta: '🔭 ராசி',              te: '🔭 రాశి',              kn: '🔭 ರಾಶಿ',               ml: '🔭 രാശി',              bn: '🔭 রাশি',              gu: '🔭 રાશિ',             pa: '🔭 ਰਾਸ਼ੀ',          mr: '🔭 राशी'              },
  { href: '/nakshatra',                         en: '⭐ By Nakshatra',       hi: '⭐ नक्षत्र अनुसार',      ta: '⭐ நட்சத்திரம்',        te: '⭐ నక్షత్రం',           kn: '⭐ ನಕ್ಷತ್ರ',            ml: '⭐ നക്ഷത്രം',           bn: '⭐ নক্ষত্র',          gu: '⭐ નક્ષત્ર',          pa: '⭐ ਨਕਸ਼ਤਰ',          mr: '⭐ नक्षत्र'           },
  { href: '/kundli',                            en: '🕉️ Kundli',             hi: '🕉️ कुंडली',             ta: '🕉️ ஜாதகம்',           te: '🕉️ జాతకం',            kn: '🕉️ ಜಾತಕ',              ml: '🕉️ ജാതകം',            bn: '🕉️ কুণ্ডলী',         gu: '🕉️ કુંડળી',          pa: '🕉️ ਕੁੰਡਲੀ',         mr: '🕉️ कुंडली'           },
  { href: '/blog',                              en: '📖 Blog',               hi: '📖 ब्लॉग',               ta: '📖 வலைப்பதிவு',        te: '📖 బ్లాగ్',            kn: '📖 ಬ್ಲಾಗ್',             ml: '📖 ബ്ലോഗ്',           bn: '📖 ব্লগ',              gu: '📖 બ્લૉગ',           pa: '📖 ਬਲੌਗ',           mr: '📖 ब्लॉग'             },
  { href: '/about',                             en: 'About',                hi: 'हमारे बारे में',         ta: 'பற்றி',                 te: 'గురించి',              kn: 'ಬಗ್ಗೆ',                ml: 'ഞങ്ങളെ',               bn: 'আমাদের',               gu: 'વિશે',                pa: 'ਸਾਡੇ ਬਾਰੇ',         mr: 'आमच्याबद्दल'         },
];

function getLinkLabel(link: NavLink, lang: string): string {
  return (link as Record<string, string>)[lang] ?? link.en;
}

function getCompactDesktopLabel(link: NavLink, lang: string): string {
  const full = getLinkLabel(link, lang);
  if (link.href === '/milan' && lang === 'en') return '💞 Milan';
  return full;
}

export default function Navbar() {
  const { language, setLanguage, shortlist } = useAppContext();
  const t = useTranslation(language);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langSheetOpen, setLangSheetOpen] = useState(false);
  const pathname = usePathname();
  const effectivePath = pathname || `/${language}`;
  const availableLocales = getAvailableLocalesForPath(effectivePath);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangSheetOpen(false);
        setMobileOpen(false);
      }
    };
    if (langSheetOpen || mobileOpen) {
      document.addEventListener('keydown', onKeyDown);
      return () => document.removeEventListener('keydown', onKeyDown);
    }
  }, [langSheetOpen, mobileOpen]);

  const getLanguageHref = (langCode: string) => {
    const segments = effectivePath.split('/');
    if (segments.length > 1 && (ALL_LOCALES as readonly string[]).includes(segments[1])) {
      segments[1] = langCode;
      return segments.join('/') || `/${langCode}`;
    }
    return `/${langCode}${effectivePath === '/' ? '' : effectivePath}`;
  };

  const getLocalizedHref = (path: string) => resolveIndexableNavHref(path, language);
  const currentCode = (language || 'en').toUpperCase();
  const currentLangLabel = LANGUAGE_LABELS[language] || 'English';

  return (
    <>
      <nav
        aria-label="Primary navigation"
        className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-orange-100 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <Link
            href={resolveIndexableNavHref('/', language)}
            className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#9e3c00] no-underline shrink-0 whitespace-nowrap"
          >
            Naam<span className="text-[#d96b00]">akaran</span>
            <span className="text-xs sm:text-sm font-normal text-[#b34200] ml-0.5">.com</span>
          </Link>

          {/* Desktop single-row links */}
          <ul className="hidden lg:flex items-center gap-1.5 list-none m-0 p-0 overflow-x-auto no-scrollbar">
            {LINKS.map((link) => {
              const isHighlight =
                link.href === '/name-starting-letter-by-dob-time' ||
                link.href === '/combine-parents-names';
              const fullLabel = getLinkLabel(link, language);
              return (
                <li key={link.href} className="shrink-0">
                  <Link
                    href={getLocalizedHref(link.href)}
                    aria-label={link.href === '/milan' ? fullLabel : undefined}
                    title={link.href === '/milan' ? fullLabel : undefined}
                    className={`relative font-bold text-[13px] rounded-full px-2.5 py-2 transition-all no-underline whitespace-nowrap flex items-center gap-1.5 ${
                      isHighlight
                        ? 'bg-gradient-to-r from-orange-500/10 via-rose-500/15 to-amber-500/15 border border-orange-400 text-[#b34200] hover:border-rose-500 shadow-sm'
                        : 'text-[#5a2200] bg-white/75 border border-orange-200 hover:border-orange-400 hover:text-[#9e3c00]'
                    }`}
                  >
                    <span>{getCompactDesktopLabel(link, language)}</span>
                    {isHighlight && (
                      <>
                        {' '}
                        <span className="sr-only">(new)</span>
                        <span
                          aria-hidden="true"
                          className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 text-white"
                        >
                          NEW
                        </span>
                      </>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right compact controls (desktop + mobile) */}
          <div className="flex items-center gap-2 shrink-0">
            {shortlist.length > 0 && (
              <Link
                href={resolveIndexableNavHref('/shortlist', language)}
                aria-label={`${t('btnSaved')} (${shortlist.length})`}
                className="relative hidden sm:inline-flex items-center gap-1 text-[#5a2200] font-bold text-xs bg-orange-50 border border-orange-300 rounded-full px-2.5 min-h-[40px] hover:border-orange-500 transition-all no-underline whitespace-nowrap"
              >
                <span aria-hidden="true">❤️</span>
                <span className="hidden xl:inline">{t('btnSaved')}</span>
                <span className="bg-[#c84300] text-white text-[11px] min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center font-bold">
                  {shortlist.length}
                </span>
              </Link>
            )}

            {/* Compact Language Switcher trigger (opens accessible modal / bottom sheet) */}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setLangSheetOpen(true);
              }}
              aria-label={`Select language (current: ${currentLangLabel})`}
              aria-haspopup="dialog"
              aria-expanded={langSheetOpen}
              className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-[#3d0c02] bg-orange-50 border border-orange-300 rounded-full px-3 min-h-[44px] min-w-[64px] cursor-pointer hover:border-[#9e3c00] hover:bg-orange-100 transition-colors whitespace-nowrap"
            >
              <span aria-hidden="true">🌐</span>
              <span>{currentCode}</span>
            </button>

            {/* Mobile drawer toggle */}
            <button
              type="button"
              className="lg:hidden inline-flex items-center justify-center text-[#9e3c00] text-2xl font-bold bg-orange-50/70 border border-orange-200 rounded-full w-11 h-11 cursor-pointer hover:bg-orange-100 transition-colors"
              onClick={() => {
                setLangSheetOpen(false);
                setMobileOpen((prev) => !prev);
              }}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-controls="mobile-nav-drawer"
              aria-expanded={mobileOpen}
            >
              <span aria-hidden="true">{mobileOpen ? '✕' : '☰'}</span>
            </button>
          </div>
        </div>

        {/* Mobile drawer — always mounted with hidden/inert when closed so links aren't duplicated in a11y tree */}
        <div
          id="mobile-nav-drawer"
          hidden={!mobileOpen}
          inert={!mobileOpen}
          className={`${mobileOpen ? 'lg:hidden' : 'hidden'} bg-white border-t border-orange-100 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto`}
        >
          <ul className="flex flex-col gap-1.5 list-none m-0 p-0">
            {LINKS.map((l) => {
              const isHighlight =
                l.href === '/name-starting-letter-by-dob-time' ||
                l.href === '/combine-parents-names';
              return (
                <li key={l.href}>
                  <Link
                    href={getLocalizedHref(l.href)}
                    className={`font-bold no-underline min-h-[48px] px-3 py-2.5 flex items-center justify-between gap-2 rounded-xl transition-colors ${
                      isHighlight
                        ? 'text-[#9e3c00] bg-orange-50 border border-orange-300'
                        : 'text-[#5a2200] hover:bg-orange-50/60 border-b border-orange-50'
                    }`}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span>{getLinkLabel(l, language)}</span>
                    {isHighlight && (
                      <>
                        {' '}
                        <span className="sr-only">(new)</span>
                        <span
                          aria-hidden="true"
                          className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white shrink-0"
                        >
                          NEW
                        </span>
                      </>
                    )}
                  </Link>
                </li>
              );
            })}
            {shortlist.length > 0 && (
              <li>
                <Link
                  href={resolveIndexableNavHref('/shortlist', language)}
                  className="text-[#5a2200] font-bold no-underline min-h-[48px] px-3 py-2.5 flex items-center justify-between rounded-xl hover:bg-orange-50"
                  onClick={() => setMobileOpen(false)}
                >
                  <span>
                    <span aria-hidden="true">❤️</span> {t('btnSaved')}
                  </span>
                  <span className="bg-[#9e3c00] text-white text-xs px-2.5 py-0.5 rounded-full font-bold">
                    {shortlist.length}
                  </span>
                </Link>
              </li>
            )}
          </ul>
        </div>
      </nav>

      {/* Accessible 10-language modal / mobile bottom sheet */}
      <div
        hidden={!langSheetOpen}
        inert={!langSheetOpen}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lang-sheet-title"
        className={`fixed inset-0 z-[70] ${langSheetOpen ? 'flex' : 'hidden'} items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setLangSheetOpen(false);
        }}
      >
        <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-orange-200 px-5 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] max-h-[85dvh] overflow-y-auto">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h2 id="lang-sheet-title" className="text-lg font-extrabold text-[#9e3c00] m-0">
                Choose Language
              </h2>
              <p className="text-xs text-gray-600 m-0 mt-0.5">
                Full indexed editions link directly; other scripts preview UI labels.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLangSheetOpen(false)}
              aria-label="Close language selector"
              className="w-11 h-11 rounded-full bg-orange-50 border border-orange-200 text-[#9e3c00] font-bold text-lg flex items-center justify-center cursor-pointer hover:bg-orange-100 shrink-0"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 list-none m-0 p-0">
            {ALL_LOCALES.map((code) => {
              const isAvailable = availableLocales.includes(code);
              const isActive = language === code;
              const sharedClass = `w-full min-h-[48px] px-4 py-2.5 rounded-xl border font-bold text-sm flex items-center justify-between gap-2 transition-colors no-underline cursor-pointer ${
                isActive
                  ? 'bg-[#9e3c00] text-white border-[#9e3c00]'
                  : isAvailable
                  ? 'bg-orange-50 text-[#5a2200] border-orange-300 hover:border-[#9e3c00]'
                  : 'bg-white text-[#5a2200] border-orange-100 hover:bg-orange-50/70'
              }`;

              return (
                <li key={code}>
                  {isAvailable ? (
                    <Link
                      href={getLanguageHref(code)}
                      onClick={() => {
                        setLanguage(code);
                        setLangSheetOpen(false);
                      }}
                      className={sharedClass}
                    >
                      <span>{LANGUAGE_LABELS[code]}</span>
                      <span className={`text-[11px] uppercase ${isActive ? 'text-orange-100' : 'text-[#9e3c00]'}`}>
                        {code}
                      </span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setLanguage(code);
                        setLangSheetOpen(false);
                      }}
                      className={sharedClass}
                      aria-label={`Switch UI language to ${LANGUAGE_LABELS[code]} (preview)`}
                    >
                      <span className="truncate">{LANGUAGE_LABELS[code]}</span>
                      <span
                        className={`text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                          isActive ? 'bg-white/20 text-white' : 'bg-orange-100 text-[#5a2200]'
                        }`}
                      >
                        UI
                      </span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </>
  );
}
