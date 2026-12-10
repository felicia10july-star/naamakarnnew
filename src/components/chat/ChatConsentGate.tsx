'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { resolveIndexableNavHref } from '@/lib/seo/locales';

interface ChatConsentGateProps {
  language: string;
  onAccept: () => void;
}

const CONSENT_COPY: Record<
  string,
  {
    title: string;
    lead: string;
    b1: string;
    b2: string;
    b3: string;
    checkbox: string;
    privacy: string;
    terms: string;
    cta: string;
  }
> = {
  en: {
    title: 'Private & Stateless Naming Assistant',
    lead: 'Before sending your first message, please review how this optional assistant works:',
    b1: 'Raw birth date, time, and city remain strictly in your browser; only derived, non-identifying chart metadata (Rashi/Nakshatra/syllables) is shared when active.',
    b2: 'No server database stores your birth details or chat history. Messages live only in browser session memory.',
    b3: 'Outputs are strictly cultural and educational (no medical, pregnancy, financial, or fatalistic claims).',
    checkbox: 'I understand and consent to optional stateless AI naming assistance.',
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
    cta: 'Enable Assistant',
  },
  hi: {
    title: 'गोपनीयता-प्रथम नामकरण सहायक',
    lead: 'पहला संदेश भेजने से पहले कृपया इस वैकल्पिक सहायक की शर्तें स्वीकार करें:',
    b1: 'जन्म तिथि, समय और शहर केवल आपके ब्राउज़र में रहते हैं; केवल व्युत्पन्न राशि/नक्षत्र संदर्भ भेजा जाता है।',
    b2: 'सर्वर डेटाबेस में कोई चैट या कुंडली सहेजी नहीं जाती।',
    b3: 'यह केवल सांस्कृतिक एवं शैक्षिक मार्गदर्शन है (कोई चिकित्सा या वित्तीय सलाह नहीं)।',
    checkbox: 'मैं वैकल्पिक स्टेटलेस AI नामकरण सहायता के लिए सहमत हूँ।',
    privacy: 'गोपनीयता नीति',
    terms: 'नियम और शर्तें',
    cta: 'चैट सक्षम करें',
  },
  ta: {
    title: 'தனியுரிமை-முதல் பெயர் உதவியாளர்',
    lead: 'முதல் செய்தியை அனுப்பும் முன் தயவுசெய்து கீழ்க்கண்டவற்றை உறுதிப்படுத்தவும்:',
    b1: 'பிறந்த தேதி, நேரம், நகரம் உங்கள் உலாவியில் மட்டுமே இருக்கும்; அடையாளம் இல்லாத ராசி/நட்சத்திர சுருக்கம் மட்டுமே அனுப்பப்படும்.',
    b2: 'எங்கள் சேவையகங்களில் உரையாடலோ ஜாதகமோ சேமிக்கப்படாது.',
    b3: 'இது கலாச்சார மற்றும் கல்வி வழிகாட்டலுக்கு மட்டுமே.',
    checkbox: 'விருப்ப AI பெயர் உதவியாளரைப் பயன்படுத்த ஒப்புக்கொள்கிறேன்.',
    privacy: 'தனியுரிமைக் கொள்கை',
    terms: 'விதிமுறைகள்',
    cta: 'தொடங்கவும்',
  },
  te: {
    title: 'ప్రైవసీ-ఫస్ట్ నామకరణ సహాయకుడు',
    lead: 'మొదటి సందేశం పంపే ముందు దయచేసి ఈ నిబంధనలను అంగీకరించండి:',
    b1: 'పుట్టిన తేదీ, సమయం, నగరం మీ బ్రౌజర్‌లోనే ఉంటాయి; కేవలం లెక్కించిన రాశి/నక్షత్ర సారాంశం మాత్రమే పంపబడుతుంది.',
    b2: 'సర్వర్ డేటాబేస్‌లో ఏ చాట్ లేదా జాతక డేటా నిల్వ చేయబడదు.',
    b3: 'ఇది సాంస్కృతిక మరియు విద్యా సూచన కోసం మాత్రమే.',
    checkbox: 'ఐచ్ఛిక AI పేరు సహాయకుడిని ఉపయోగించడానికి అంగీకరిస్తున్నాను.',
    privacy: 'గోప్యతా విధానం',
    terms: 'నిబంధనలు',
    cta: 'చాట్ ప్రారంభించండి',
  },
};

export default function ChatConsentGate({ language, onAccept }: ChatConsentGateProps) {
  const [checked, setChecked] = useState(false);
  const copy = CONSENT_COPY[language] || CONSENT_COPY.en;

  return (
    <div className="rounded-2xl border border-orange-200 bg-orange-50/80 p-4 text-xs text-[#4a2600] space-y-3">
      <div className="font-extrabold text-sm text-[#9e3c00] flex items-center gap-1.5">
        <span aria-hidden="true">🔒</span>
        <span>{copy.title}</span>
      </div>
      <p className="m-0 text-[#5a2200] leading-relaxed">{copy.lead}</p>
      <ul className="m-0 pl-4 space-y-1.5 list-disc leading-relaxed">
        <li>{copy.b1}</li>
        <li>{copy.b2}</li>
        <li>{copy.b3}</li>
      </ul>
      <div className="flex flex-wrap gap-3 pt-1">
        <Link
          href={resolveIndexableNavHref('/privacy', language)}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#9e3c00] underline"
        >
          {copy.privacy}
        </Link>
        <Link
          href={resolveIndexableNavHref('/terms', language)}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#9e3c00] underline"
        >
          {copy.terms}
        </Link>
      </div>
      <label className="flex items-start gap-2 cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
          className="mt-0.5 rounded border-orange-300 text-[#9e3c00] focus:ring-[#9e3c00]"
        />
        <span className="font-semibold leading-snug">{copy.checkbox}</span>
      </label>
      <button
        type="button"
        disabled={!checked}
        onClick={onAccept}
        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl font-extrabold text-xs text-white bg-[#9e3c00] hover:bg-[#7d2e00] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer border-none"
      >
        {copy.cta}
      </button>
    </div>
  );
}
