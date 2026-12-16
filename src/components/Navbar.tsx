'use client';

import Link from 'next/link';
import { useAppContext } from '@/context/AppContext';
import { useTranslation } from '@/lib/dictionaries';
import { useState } from 'react';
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
  { href: '/name-starting-letter-by-dob-time', en: '✨ Letters by DOB',     hi: '✨ जन्म तिथि से अक्षर',    ta: '✨ பிறந்த தேதி எழுத்து', te: '✨ పుట్టిన తేదీ అక్షరం',  kn: '✨ ದಿನಾಂಕದಿಂದ ಅಕ್ಷರ',  ml: '✨ ജനന തീയതി അക്ഷരം',   bn: '✨ জন্ম তারিখের অক্ষর',  gu: '✨ જન્મ તારીખથી અક્ષર', pa: '✨ ਜਨਮ ਮਿਤੀ ਤੋਂ ਅੱਖਰ', mr: '✨ जन्म तारखेवरून अक्षर' },
  { href: '/combine-parents-names',             en: '🧬 Combine Names',      hi: '🧬 नाम जोड़ें',         ta: '🧬 பெயர் சேர்க்க',     te: '🧬 పేర్లు కలపండి',      kn: '🧬 ಹೆಸರು ಸೇರಿಸಿ',      ml: '🧬 പേര് ചേർക്കുക',       bn: '🧬 নাম মেলান',         gu: '🧬 નામ જોડો',          pa: '🧬 ਨਾਮ ਜੋੜੋ',        mr: '🧬 नाव जोडा'       },
  { href: '/milan',                             en: '💞 Milan (Marriage & Compatibility)', hi: '💞 मिलन (विवाह एवं अनुकूलता)', ta: '💞 மிலன் (திருமணம்)', te: '💞 మిలన్ (వివాహం)', kn: '💞 ಮಿಲನ್ (ವಿವಾಹ)', ml: '💞 മിലൻ (വിവാഹം)', bn: '💞 মিলন (বিবাহ)', gu: '💞 મિલન (લગ્ન)', pa: '💞 ਮਿਲਨ (ਵਿਆਹ)', mr: '💞 मिलन (विवाह)' },
  { href: '/names',                             en: '🔤 Names (A–Z)',        hi: '🔤 नाम (A–Z)',           ta: '🔤 பெயர்கள் (A–Z)',      te: '🔤 పేర్లు (A–Z)',       kn: '🔤 ಹೆಸರುಗಳು (A–Z)',     ml: '🔤 പേരുകൾ (A–Z)',       bn: '🔤 নাম (A–Z)',         gu: '🔤 નામો (A–Z)',       pa: '🔤 ਨਾਮ (A–Z)',       mr: '🔤 नावे (A–Z)'        },
  { href: '/rashi',                             en: '🔭 By Rashi',           hi: '🔭 राशि अनुसार',         ta: '🔭 ராசி',              te: '🔭 రాశి',              kn: '🔭 ರಾಶಿ',               ml: '🔭 രാശി',              bn: '🔭 রাশি',              gu: '🔭 રાશિ',             pa: '🔭 ਰਾਸ਼ੀ',          mr: '🔭 राशी'              },
  { href: '/nakshatra',                         en: '⭐ By Nakshatra',       hi: '⭐ नक्षत्र अनुसार',      ta: '⭐ நட்சத்திரம்',        te: '⭐ నక్షత్రం',           kn: '⭐ ನಕ್ಷತ್ರ',            ml: '⭐ ನಕ್ಷത്രം',           bn: '⭐ নক্ষত্র',          gu: '⭐ નક્ષત્ર',          pa: '⭐ ਨਕਸ਼ਤਰ',          mr: '⭐ नक्षत्र'           },
  { href: '/kundli',                            en: '🕉️ Kundli',             hi: '🕉️ कुंडली',             ta: '🕉️ ஜாதகம்',           te: '🕉️ జాతకం',            kn: '🕉️ ಜಾತಕ',              ml: '🕉️ ജാതകം',            bn: '🕉️ কুণ্ডলী',         gu: '🕉️ કુંડળી',          pa: '🕉️ ਕੁੰਡਲੀ',         mr: '🕉️ कुंडली'           },
  { href: '/blog',                              en: '📖 Blog',               hi: '📖 ब्लॉग',               ta: '📖 வலைப்பதிவு',        te: '📖 బ్లాగ్',            kn: '📖 ಬ್ಲಾಗ್',             ml: '📖 બ્ಲോഗ്',           bn: '📖 ব্লগ',              gu: '📖 બ્લૉગ',           pa: '📖 ਬਲੌਗ',           mr: '📖 ब्लॉग'             },
  { href: '/about',                             en: 'About',                hi: 'हमारे बारे में',         ta: 'பற்றி',                 te: 'గురించి',              kn: 'ಬಗ್ಗೆ',                ml: 'ഞങ്ങളെ',               bn: 'আমাদের',               gu: 'વિશે',                pa: 'ਸਾਡੇ ਬਾਰੇ',         mr: 'आमच्याबद्दल'         },
];

function getLinkLabel(link: NavLink, lang: string): string {
  return (link as any)[lang] ?? link.en;
}

export default function Navbar() {
  const { language, setLanguage, shortlist } = useAppContext();
  const t = useTranslation(language);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const pathname = usePathname();
  const effectivePath = pathname || `/${language}`;
  const availableLocales = getAvailableLocalesForPath(effectivePath);

  const getLanguageHref = (langCode: string) => {
    const segments = effectivePath.split('/');
    if (segments.length > 1 && (ALL_LOCALES as readonly string[]).includes(segments[1])) {
      segments[1] = langCode;
      return segments.join('/') || `/${langCode}`;
    }
    return `/${langCode}${effectivePath === '/' ? '' : effectivePath}`;
  };

  const getLocalizedHref = (path: string) => resolveIndexableNavHref(path, language);

  const currentLangLabel =
    LANGUAGE_LABELS[language] || (availableLocales.length === 1 ? 'English' : 'English');

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-orange-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href={resolveIndexableNavHref('/', language)} className="text-2xl font-extrabold tracking-tight text-[#9e3c00] no-underline shrink-0">
          Naam<span className="text-[#d96b00]">akaran</span>
          <span className="text-sm font-normal text-[#b34200] ml-1">.com</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-2 flex-wrap">
          {LINKS.map((link) => {
            const isHighlight = link.href === '/name-starting-letter-by-dob-time' || link.href === '/combine-parents-names';
            return (
              <Link
                key={link.href}
                href={getLocalizedHref(link.href)}
                className={`relative font-bold text-sm rounded-full px-3 py-2 transition-all no-underline whitespace-nowrap flex items-center gap-1.5 ${isHighlight
                  ? 'bg-gradient-to-r from-orange-500/10 via-rose-500/15 to-amber-500/15 border-2 border-orange-400 text-[#cc5200] hover:border-rose-500 hover:scale-105 shadow-sm hover:shadow-md'
                  : 'text-[#5a2200] bg-white/75 border border-orange-200 hover:border-orange-400 hover:text-[#cc5200]'
                  }`}
              >
                <span>{getLinkLabel(link, language)}</span>
                {isHighlight && (
                  <span className="relative flex items-center ml-0.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 text-white shadow-xs animate-pulse">
                      NEW
                    </span>
                  </span>
                )}
              </Link>
            );
          })}

          {/* Shortlist badge */}
          {shortlist.length > 0 && (
            <Link
              href={`/${language}/shortlist`}
              className="relative text-[#5a2200] font-bold text-sm bg-orange-50 border border-orange-300 rounded-full px-3 py-2 hover:border-orange-500 transition-all no-underline"
            >
              ❤️ {t('btnSaved')}
              <span className="absolute -top-1 -right-1 bg-[#ff5e00] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {shortlist.length}
              </span>
            </Link>
          )}

          {/* Server-rendered <a href> language switcher listing only available languages */}
          {availableLocales.length > 1 ? (
            <div className="relative flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="text-sm font-bold text-[#3d0c02] bg-white border-2 border-yellow-500 rounded-lg px-3 py-2 cursor-pointer outline-none hover:border-orange-500 transition-all flex items-center gap-1"
                aria-label="Select language"
                aria-expanded={langDropdownOpen}
              >
                <span>🌐 {currentLangLabel}</span>
                <span className="text-xs">▾</span>
              </button>

              <div
                className={`${langDropdownOpen ? 'grid' : 'hidden'} absolute right-0 top-full mt-2 w-48 bg-white border border-orange-200 rounded-xl shadow-xl py-2 z-50 grid-cols-1`}
                onMouseLeave={() => setLangDropdownOpen(false)}
              >
                {availableLocales.map((code) => (
                  <Link
                    key={code}
                    href={getLanguageHref(code)}
                    onClick={() => {
                      setLanguage(code);
                      setLangDropdownOpen(false);
                    }}
                    className={`px-4 py-2 text-sm font-bold no-underline transition-colors flex items-center justify-between ${language === code
                      ? 'bg-orange-100 text-[#9e3c00]'
                      : 'text-[#5a2200] hover:bg-orange-50 hover:text-[#9e3c00]'
                      }`}
                  >
                    <span>{LANGUAGE_LABELS[code]}</span>
                    <span className="text-xs text-gray-600 uppercase">{code}</span>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <span className="text-sm font-bold text-[#3d0c02] bg-orange-50 border border-orange-200 rounded-lg px-3 py-1.5">
              🌐 English
            </span>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="md:hidden text-[#9e3c00] text-2xl font-bold bg-none border-none cursor-pointer"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-orange-100 px-4 py-4 flex flex-col gap-3">
          {LINKS.map((l) => {
            const isHighlight = l.href === '/name-starting-letter-by-dob-time' || l.href === '/combine-parents-names';
            return (
              <Link
                key={l.href}
                href={getLocalizedHref(l.href)}
                className={`font-bold no-underline py-2.5 border-b border-orange-50 flex items-center justify-between ${isHighlight
                  ? 'text-[#9e3c00] bg-orange-50/80 px-3 rounded-xl border border-orange-300'
                  : 'text-[#5a2200]'
                  }`}
                onClick={() => setMobileOpen(false)}
              >
                <span>{getLinkLabel(l, language)}</span>
                {isHighlight && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white">
                    NEW
                  </span>
                )}
              </Link>
            );
          })}
          {shortlist.length > 0 && (
            <Link
              href={`/en/shortlist`}
              className="text-[#5a2200] font-bold no-underline py-2.5 flex items-center justify-between"
              onClick={() => setMobileOpen(false)}
            >
              <span>❤️ {t('btnSaved')}</span>
              <span className="bg-[#9e3c00] text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {shortlist.length}
              </span>
            </Link>
          )}

          {/* Mobile Language Selector with available languages only */}
          {availableLocales.length > 1 && (
            <div className="pt-2">
              <span className="block text-xs font-bold text-gray-600 mb-2">Available Languages</span>
              <div className="grid grid-cols-2 gap-2">
                {availableLocales.map((code) => (
                  <Link
                    key={code}
                    href={getLanguageHref(code)}
                    onClick={() => {
                      setLanguage(code);
                      setMobileOpen(false);
                    }}
                    className={`text-xs font-bold py-2 px-3 rounded-lg border text-left transition-all no-underline ${language === code
                      ? 'bg-[#9e3c00] text-white border-[#9e3c00]'
                      : 'bg-orange-50 text-[#5a2200] border-orange-200 hover:border-orange-400'
                      }`}
                  >
                    {LANGUAGE_LABELS[code]}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
