'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import KundliModal from './KundliModal';
import AdUnit from './AdUnit';
import { useAppContext } from '@/context/AppContext';
import { getNativeScript } from '@/lib/names-db';
import { resolveIndexableNavHref } from '@/lib/seo/locales';

const RASHIS = [
  { key: 'mesha',      emoji:'♈', en:'Mesha',      hi:'मेष',    ta:'மேஷம்',  te:'మేష',    kn:'ಮೇಷ',    ml:'മേഷം',   bn:'মেষ',    gu:'મેષ',    pa:'ਮੇਸ਼',   mr:'मेष',    sub:'Aries'       },
  { key: 'vrishabha',  emoji:'♉', en:'Vrishabha',  hi:'वृषभ',   ta:'ரிஷபம்', te:'వృషభ',   kn:'ವೃಷಭ',   ml:'വൃഷഭം',  bn:'বৃষভ',   gu:'વૃષભ',   pa:'ਵਿਸ਼ਭ',  mr:'वृषभ',   sub:'Taurus'      },
  { key: 'mithuna',    emoji:'♊', en:'Mithuna',    hi:'मिथुन',  ta:'மிதுனம்',te:'మిథున',  kn:'ಮಿಥುನ',  ml:'മിഥുനം', bn:'মিথুন',  gu:'મિથુન',  pa:'ਮਿਥੁਨ',  mr:'मिथुन',  sub:'Gemini'      },
  { key: 'karka',      emoji:'♋', en:'Karka',      hi:'कर्क',   ta:'கடகம்',  te:'కర్కాటక',kn:'ಕರ್ಕಾಟಕ',ml:'കർക്കടകം',bn:'কর্কট',  gu:'કર્ક',   pa:'ਕੈਂਸਰ',  mr:'कर्क',   sub:'Cancer'      },
  { key: 'simha',      emoji:'♌', en:'Simha',      hi:'सिंह',   ta:'சிம்மம்',te:'సింహ',   kn:'ಸಿಂಹ',   ml:'ചിങ്ങം', bn:'সিংহ',   gu:'સિંહ',   pa:'ਸਿੰਘ',   mr:'सिंह',   sub:'Leo'         },
  { key: 'kanya',      emoji:'♍', en:'Kanya',      hi:'कन्या',  ta:'கன்னி',  te:'కన్య',   kn:'ಕನ್ಯೆ',  ml:'കന്നി',  bn:'কন্যা',  gu:'કન્યા',  pa:'ਕੰਨਿਆ',  mr:'कन्या',  sub:'Virgo'       },
  { key: 'tula',       emoji:'♎', en:'Tula',       hi:'तुला',   ta:'துலாம்', te:'తుల',    kn:'ತುಲ',    ml:'തുലാം',  bn:'তুলা',   gu:'તુલા',   pa:'ਤੁਲਾ',   mr:'तुला',   sub:'Libra'       },
  { key: 'vrishchika', emoji:'♏', en:'Vrishchika', hi:'वृश्चिक',ta:'விருச்சிகம்',te:'వృశ్చిక',kn:'ವೃಶ್ಚಿಕ',ml:'വൃശ്ചികം',bn:'বৃশ্চিক',gu:'વૃશ્ચિક',pa:'ਬਿਛੂ',    mr:'वृश्चिक', sub:'Scorpio'    },
  { key: 'dhanu',      emoji:'♐', en:'Dhanu',      hi:'धनु',    ta:'தனுசு',  te:'ధను',    kn:'ಧನು',    ml:'ധനു',    bn:'ধনু',    gu:'ધનુ',    pa:'ਧਨੁ',    mr:'धनु',    sub:'Sagittarius' },
  { key: 'makara',     emoji:'♑', en:'Makara',     hi:'मकर',    ta:'மகரம்',  te:'మకర',    kn:'ಮಕರ',    ml:'മകരം',   bn:'মকর',    gu:'મકર',    pa:'ਮਕਰ',    mr:'मकर',    sub:'Capricorn'   },
  { key: 'kumbha',     emoji:'♒', en:'Kumbha',     hi:'कुंभ',   ta:'கும்பம்',te:'కుంభ',   kn:'ಕುಂಭ',   ml:'കുംഭം',  bn:'কুম্ভ',  gu:'કુંભ',   pa:'ਕੁੰਭ',   mr:'कुंभ',   sub:'Aquarius'    },
  { key: 'meena',      emoji:'♓', en:'Meena',      hi:'मीन',    ta:'மீனம்',  te:'మీన',    kn:'ಮೀನ',    ml:'മീനം',   bn:'মীন',    gu:'મીન',    pa:'ਮੀਨ',    mr:'मीन',    sub:'Pisces'      },
];

type LangKey = 'en'|'hi'|'ta'|'te'|'kn'|'ml'|'bn'|'gu'|'pa'|'mr';

const T: Record<LangKey, Record<string,string>> = {
  en: {
    title:'Hindu Baby Name Generator', gender:'Gender', boy:'👦 Boy', girl:'👧 Girl', unisex:'🌟 Unisex',
    zodiac:'Zodiac Sign (Rashi)', dob:'Date of Birth (Auto-selects Rashi)', generate:'✨ Generate Names',
    generating:'Generating...', yourNames:'Your Baby Names', editDetails:'← Edit Details',
    noNames:'No names found. Try a different Rashi or gender.', kundliTitle:"Find Traditional Birth Chart Syllables",
    kundliDesc:'Get a fast Basic Naming Chart based on sidereal Moon Rashi and Nakshatra Pada syllables.',
    kundliBtn:'✨ Generate Basic Naming Chart', privacyText:'By continuing, you agree to our ',
    privacyLink:'Privacy Policy', saveBtn:'Save', savedBtn:'Saved ❤️',
    chaldean:'Chaldean Destiny', appeal:'Appeal', nri:'NRI-Friendly',
    pronunciation:'Pronounce', meaning:'Meaning',
  },
  hi: {
    title:'हिंदू शिशु नाम जनरेटर', gender:'लिंग', boy:'👦 लड़का', girl:'👧 लड़की', unisex:'🌟 दोनों',
    zodiac:'राशि', dob:'जन्म तिथि (स्वतः राशि चुनता है)', generate:'✨ उत्तम नाम खोजें',
    generating:'खोज रहा है...', yourNames:'आपके बच्चे के नाम', editDetails:'← वापस जाएं',
    noNames:'कोई नाम नहीं मिला। कोई अन्य राशि या लिंग चुनें।', kundliTitle:'अपने बच्चे का भविष्य जानें',
    kundliDesc:'तुरंत संपूर्ण जन्म कुंडली विश्लेषण प्राप्त करें। 100% निःशुल्क।',
    kundliBtn:'✨ निःशुल्क कुंडली बनाएँ', privacyText:'जारी रखकर, आप सहमत होते हैं ',
    privacyLink:'गोपनीयता नीति से।', saveBtn:'सहेजें', savedBtn:'सहेजा ❤️',
    chaldean:'चाल्डियन अंक', appeal:'लोकप्रियता', nri:'NRI-अनुकूल',
    pronunciation:'उच्चारण', meaning:'अर्थ',
  },
  ta: {
    title:'இந்து குழந்தை பெயர் ஜெனரேட்டர்', gender:'பாலினம்', boy:'👦 ஆண்', girl:'👧 பெண்', unisex:'🌟 பொதுவான',
    zodiac:'ராசி', dob:'பிறந்த தேதி', generate:'✨ பெயர்களை உருவாக்கு',
    generating:'தேடுகிறது...', yourNames:'உங்கள் குழந்தையின் பெயர்கள்', editDetails:'← திரும்பு',
    noNames:'பெயர்கள் கிடைக்கவில்லை. வேறு ராசி தேர்வு செய்யுங்கள்.', kundliTitle:'குழந்தையின் எதிர்காலம்',
    kundliDesc:'இலவச ஜாதகம் பெறுங்கள். 100% இலவசம்.',
    kundliBtn:'✨ இலவச ஜாதகம்', privacyText:'தொடர்வதன் மூலம் ', privacyLink:'தனியுரிமை கொள்கை',
    saveBtn:'சேமி', savedBtn:'சேமிக்கப்பட்டது ❤️', chaldean:'கால்டியன் எண்',
    appeal:'பிரபலம்', nri:'NRI-பொருத்தம்', pronunciation:'உச்சரிப்பு', meaning:'அர்த்தம்',
  },
  te: {
    title:'హిందూ శిశు నామ జెనరేటర్', gender:'లింగం', boy:'👦 అబ్బాయి', girl:'👧 అమ్మాయి', unisex:'🌟 ఉభయ',
    zodiac:'రాశి', dob:'పుట్టిన తేదీ', generate:'✨ పేర్లు రూపొందించు',
    generating:'వెతుకుతోంది...', yourNames:'మీ బిడ్డ పేర్లు', editDetails:'← తిరిగి వెళ్ళు',
    noNames:'పేర్లు దొరకలేదు. మరో రాశి ఎంచుకోండి.', kundliTitle:'మీ బిడ్డ భవిష్యత్తు',
    kundliDesc:'ఉచిత జాతకం పొందండి. 100% ఉచితం.',
    kundliBtn:'✨ ఉచిత కుండలి', privacyText:'కొనసాగించడం ద్వారా, ', privacyLink:'గోప్యతా విధానం',
    saveBtn:'సేవ్ చేయి', savedBtn:'సేవ్ చేయబడింది ❤️', chaldean:'కాల్డియన్ సంఖ్య',
    appeal:'ప్రాచుర్యం', nri:'NRI-అనుకూలం', pronunciation:'ఉచ్చారణ', meaning:'అర్థం',
  },
  kn: {
    title:'ಹಿಂದೂ ಶಿಶು ಹೆಸರು ಜನರೇಟರ್', gender:'ಲಿಂಗ', boy:'👦 ಹುಡುಗ', girl:'👧 ಹುಡುಗಿ', unisex:'🌟 ಉಭಯ',
    zodiac:'ರಾಶಿ', dob:'ಹುಟ್ಟಿದ ದಿನ', generate:'✨ ಹೆಸರುಗಳನ್ನು ರಚಿಸಿ',
    generating:'ಹುಡುಕುತ್ತಿದೆ...', yourNames:'ನಿಮ್ಮ ಮಗುವಿನ ಹೆಸರುಗಳು', editDetails:'← ಹಿಂದೆ ಹೋಗಿ',
    noNames:'ಹೆಸರುಗಳು ದೊರೆಯಲಿಲ್ಲ. ಬೇರೆ ರಾಶಿ ಆಯ್ಕೆ ಮಾಡಿ.', kundliTitle:'ನಿಮ್ಮ ಮಗುವಿನ ಭವಿಷ್ಯ',
    kundliDesc:'ಉಚಿತ ಜಾತಕ ಪಡೆಯಿರಿ. 100% ಉಚಿತ.',
    kundliBtn:'✨ ಉಚಿತ ಕುಂಡಲಿ', privacyText:'ಮುಂದುವರಿಯುವ ಮೂಲಕ, ', privacyLink:'ಗೌಪ್ಯತಾ ನೀತಿ',
    saveBtn:'ಉಳಿಸಿ', savedBtn:'ಉಳಿಸಲಾಗಿದೆ ❤️', chaldean:'ಕಾಲ್ಡಿಯನ್ ಸಂಖ್ಯೆ',
    appeal:'ಜನಪ್ರಿಯತೆ', nri:'NRI-ಸ್ನೇಹಿ', pronunciation:'ಉಚ್ಚಾರಣೆ', meaning:'ಅರ್ಥ',
  },
  ml: {
    title:'ഹിന്ദു ശിശു നാമ ജനറേറ്റർ', gender:'ലിംഗം', boy:'👦 ആൺകുട്ടി', girl:'👧 പെൺകുട്ടി', unisex:'🌟 ഇരു',
    zodiac:'രാശി', dob:'ജനന തീയതി', generate:'✨ പേരുകൾ ഉണ്ടാക്കൂ',
    generating:'തിരയുന്നു...', yourNames:'നിങ്ങളുടെ കുഞ്ഞിന്റെ പേരുകൾ', editDetails:'← തിരിച്ചു',
    noNames:'പേരുകൾ കിട്ടിയില്ല. മറ്റൊരു രാശി തിരഞ്ഞെടുക്കൂ.', kundliTitle:'കുഞ്ഞിന്റെ ഭാവി',
    kundliDesc:'സൗജന്യ ജാതകം നേടൂ. 100% സൗജന്യം.',
    kundliBtn:'✨ സൗജന്യ ജാതകം', privacyText:'തുടരുന്നതിലൂടെ, ', privacyLink:'സ്വകാര്യതാ നയം',
    saveBtn:'സേവ്', savedBtn:'സേവ് ചെയ്തു ❤️', chaldean:'കാൽഡിയൻ നമ്പർ',
    appeal:'ജനപ്രിയത', nri:'NRI-സൗഹൃദ', pronunciation:'ഉച്ചാരണം', meaning:'അർത്ഥം',
  },
  bn: {
    title:'হিন্দু শিশু নাম জেনারেটর', gender:'লিঙ্গ', boy:'👦 ছেলে', girl:'👧 মেয়ে', unisex:'🌟 উভয়',
    zodiac:'রাশি', dob:'জন্ম তারিখ', generate:'✨ নাম তৈরি করুন',
    generating:'খুঁজছে...', yourNames:'আপনার শিশুর নামসমূহ', editDetails:'← ফিরুন',
    noNames:'কোনো নাম পাওয়া যায়নি। অন্য রাশি বেছে নিন।', kundliTitle:'শিশুর ভবিষ্যৎ জানুন',
    kundliDesc:'বিনামূল্যে জন্মকুণ্ডলী পান। ১০০% বিনামূল্যে।',
    kundliBtn:'✨ বিনামূল্যে কুণ্ডলী', privacyText:'এগিয়ে গেলে, ', privacyLink:'গোপনীয়তা নীতি',
    saveBtn:'সংরক্ষণ', savedBtn:'সংরক্ষিত ❤️', chaldean:'কাল্ডিয়ান সংখ্যা',
    appeal:'জনপ্রিয়তা', nri:'NRI-বান্ধব', pronunciation:'উচ্চারণ', meaning:'অর্থ',
  },
  gu: {
    title:'હિન્દુ શિશુ નામ જનરેટર', gender:'લિંગ', boy:'👦 છોકરો', girl:'👧 છોકરી', unisex:'🌟 ઉભય',
    zodiac:'રાશિ', dob:'જન્મ તારીખ', generate:'✨ નામ ઉત્પન્ન કરો',
    generating:'શોધ ચાલુ...', yourNames:'તમારા બાળકના નામ', editDetails:'← પાછળ',
    noNames:'કોઈ નામ મળ્યું નહીં. બીજી રાશિ પસંદ કરો.', kundliTitle:'બાળકનું ભવિષ્ય',
    kundliDesc:'મફત જન્મ કુંડળી મેળવો. 100% મફત.',
    kundliBtn:'✨ મફત કુંડળી', privacyText:'આગળ વધવાથી, ', privacyLink:'ગોપનીયતા નીતિ',
    saveBtn:'સાચવો', savedBtn:'સચવાઈ ❤️', chaldean:'ચાલ્ડિયન અંક',
    appeal:'લોકપ્રિયતા', nri:'NRI-અનુકૂળ', pronunciation:'ઉચ્ચારણ', meaning:'અર્થ',
  },
  pa: {
    title:'ਹਿੰਦੂ ਬੱਚੇ ਦਾ ਨਾਮ ਜਨਰੇਟਰ', gender:'ਲਿੰਗ', boy:'👦 ਲੜਕਾ', girl:'👧 ਲੜਕੀ', unisex:'🌟 ਦੋਵੇਂ',
    zodiac:'ਰਾਸ਼ੀ', dob:'ਜਨਮ ਤਾਰੀਖ਼', generate:'✨ ਨਾਮ ਬਣਾਓ',
    generating:'ਖੋਜ ਰਿਹਾ ਹੈ...', yourNames:'ਤੁਹਾਡੇ ਬੱਚੇ ਦੇ ਨਾਮ', editDetails:'← ਵਾਪਸ',
    noNames:'ਕੋਈ ਨਾਮ ਨਹੀਂ ਮਿਲਿਆ। ਕੋਈ ਹੋਰ ਰਾਸ਼ੀ ਚੁਣੋ।', kundliTitle:'ਬੱਚੇ ਦਾ ਭਵਿੱਖ',
    kundliDesc:'ਮੁਫ਼ਤ ਜਨਮ ਕੁੰਡਲੀ ਪ੍ਰਾਪਤ ਕਰੋ। 100% ਮੁਫ਼ਤ।',
    kundliBtn:'✨ ਮੁਫ਼ਤ ਕੁੰਡਲੀ', privacyText:'ਜਾਰੀ ਰੱਖ ਕੇ, ', privacyLink:'ਗੋਪਨੀਯਤਾ ਨੀਤੀ',
    saveBtn:'ਸੁਰੱਖਿਅਤ', savedBtn:'ਸੁਰੱਖਿਅਤ ❤️', chaldean:'ਕਾਲਡੀਅਨ ਅੰਕ',
    appeal:'ਪ੍ਰਸਿੱਧਤਾ', nri:'NRI-ਅਨੁਕੂਲ', pronunciation:'ਉਚਾਰਣ', meaning:'ਅਰਥ',
  },
  mr: {
    title:'हिंदू बाळाचे नाव जनरेटर', gender:'लिंग', boy:'👦 मुलगा', girl:'👧 मुलगी', unisex:'🌟 उभय',
    zodiac:'राशी', dob:'जन्म तारीख', generate:'✨ नावे तयार करा',
    generating:'शोधत आहे...', yourNames:'तुमच्या बाळाची नावे', editDetails:'← मागे',
    noNames:'नावे सापडली नाहीत. दुसरी राशी निवडा.', kundliTitle:'बाळाचे भविष्य',
    kundliDesc:'मोफत जन्म कुंडली मिळवा. 100% मोफत.',
    kundliBtn:'✨ मोफत कुंडली', privacyText:'पुढे जाताना, ', privacyLink:'गोपनीयता धोरण',
    saveBtn:'जतन करा', savedBtn:'जतन ❤️', chaldean:'काल्डियन अंक',
    appeal:'लोकप्रियता', nri:'NRI-अनुकूल', pronunciation:'उच्चार', meaning:'अर्थ',
  },
};

function getRashiLabel(rashi: typeof RASHIS[0], lang: string): string {
  return (rashi as any)[lang] ?? rashi.en;
}

const APPEAL_COLORS = { High:'bg-green-100 text-green-700', Medium:'bg-yellow-100 text-yellow-700', Classic:'bg-purple-100 text-purple-700' };
const NRI_COLORS = { Excellent:'bg-blue-100 text-blue-700', Good:'bg-teal-100 text-teal-700', Fair:'bg-gray-100 text-gray-600' };

const COMBINE_BANNER_TEXT: Record<LangKey, { badge: string; title: string; desc: string; btn: string }> = {
  en: { badge: 'NEW FEATURE', title: "🧬 Combine Parents' Names for Your Kid", desc: "Blend Mother + Father names into unique, meaningful baby names with letter visualizer!", btn: 'Try Now →' },
  hi: { badge: 'नया फीचर', title: '🧬 माता-पिता के नाम मिलाकर सुंदर शिशु नाम बनाएं', desc: 'माता और पिता के अक्षरों को मिलाकर अपने बच्चे के लिए अर्थपूर्ण नाम खोजें!', btn: 'अभी आज़माएं →' },
  ta: { badge: 'புதிய வசதி', title: '🧬 தாய் மற்றும் தந்தையின் பெயரை இணைத்து பெயர் உருவாக்குங்கள்', desc: 'பெற்றோர் பெயர்களை இணைத்து குழந்தைக்கு அழகான பெயர் உருவாக்குங்கள்!', btn: 'முயற்சிக்கவும் →' },
  te: { badge: 'కొత్త ఫీచర్', title: '🧬 తల్లిదండ్రుల పేర్లను కలిపి పాప/బాబు కోసం ప్రత్యేకమైన పేరు', desc: 'అమ్మ నాన్న పేర్లను కలిపి అందమైన పిల్లల పేర్లను సృష్టించండి!', btn: 'ప్రయత్నించండి →' },
  kn: { badge: 'ಹೊಸ ವೈಶಿಷ್ಟ್ಯ', title: '🧬 ಪೋಷಕರ ಹೆಸರುಗಳನ್ನು ಸಂಯೋಜಿಸಿ ಮಗುವಿಗೆ ಹೆಸರು ರಚಿಸಿ', desc: 'ತಾಯಿ ಮತ್ತು ತಂದೆಯ ಹೆಸರುಗಳನ್ನು ಮಿಶ್ರಣ ಮಾಡಿ ಸುಂದರ ಹೆಸರುಗಳನ್ನು ಹುಡುಕಿ!', btn: 'ಈಗ ಪ್ರಯತ್ನಿಸಿ →' },
  ml: { badge: 'പുതിയ ഫീച്ചർ', title: '🧬 മാതാപിതാക്കളുടെ പേര് സംയോജിപ്പിച്ച് പേര് കണ്ടെത്തുക', desc: 'മാതാപിതാക്കളുടെ പേരുകൾ യോജിപ്പിച്ച് കുഞ്ഞിനായി മനോഹരമായ പേര് കണ്ടെത്തുക!', btn: 'ഇപ്പോൾ പരീക്ഷിക്കൂ →' },
  bn: { badge: 'নতুন ফিচার', title: '🧬 মা ও বাবার নাম মিলিয়ে শিশুর সুন্দর নাম তৈরি করুন', desc: 'মা ও বাবার নামের সংমিশ্রণে অর্থপূর্ণ ও আধুনিক শিশুর নাম পান!', btn: 'এখনই দেখুন →' },
  gu: { badge: 'નવું ફીચર', title: '🧬 માતા-પિતાના નામોનું મિશ્રણ કરીને બાળકના સુંદર નામ શોધો', desc: 'માતા અને પિતાના નામો ભેગા કરીને અદ્ભુત અને અર્થપૂર્ણ બાળકના નામ બનાવો!', btn: 'અત્યારે અજમાવો →' },
  pa: { badge: 'ਨਵਾਂ ਫੀਚਰ', title: '🧬 ਮਾਤਾ-ਪਿਤਾ ਦੇ ਨਾਵਾਂ ਨੂੰ ਮਿਲਾ ਕੇ ਬੱਚੇ ਦਾ ਨਾਮ ਬਣਾਓ', desc: 'ਮਾਂ ਅਤੇ ਪਿਓ ਦੇ ਨਾਵਾਂ ਨੂੰ ਮਿਲਾ ਕੇ ਸੁੰਦਰ ਤੇ ਅਰਥਪੂਰਨ ਨਾਮ ਲੱਭੋ!', btn: 'ਹੁਣੇ ਕੋਸ਼ਿਸ਼ ਕਰੋ →' },
  mr: { badge: 'नवीन वैशिष्ट्य', title: '🧬 आई-वडिलांच्या नावांचे मिश्रण करून बाळासाठी सुंदर नाव शोधा', desc: 'आई आणि वडिलांच्या अक्षरांचे मिश्रण करून बाळासाठी गोड नाव तयार करा!', btn: 'आता वापरून पहा →' },
};

const DOB_LETTERS_BANNER_TEXT: Record<LangKey, { badge: string; title: string; desc: string; btn: string }> = {
  en: { badge: 'VEDIC TOOL', title: '✨ Find Name Letters by Date & Time of Birth', desc: 'Explore traditional Janma Nakshatra, Pada & 108 Vedic Namaakshara letters in real-time!', btn: 'Calculate →' },
  hi: { badge: 'वैदिक टूल', title: '✨ जन्म तिथि और समय से नाम का पहला अक्षर जानें', desc: 'सटीक जन्म नक्षत्र, चरण और १०८ वैदिक नामाक्षर तुरंत प्राप्त करें!', btn: 'अक्षर जानें →' },
  ta: { badge: 'வேத வசதி', title: '✨ பிறந்த தேதி & நேரம் மூலம் பெயர் தொடங்கும் எழுத்து', desc: 'துல்லியமான ஜென்ம நட்சத்திரம், பாதம் மற்றும் சுப நாமாக்ஷர எழுத்துக்கள்!', btn: 'கணக்கிடுங்கள் →' },
  te: { badge: 'వైదిక టూల్', title: '✨ పుట్టిన తేదీ & సమయం ఆధారంగా మొదటి అక్షరం', desc: 'ఖచ్చితమైన జన్మ నక్షత్రం, పాదం మరియు శుభ నామాక్షరాలు తెలుసుకోండి!', btn: 'తెలుసుకోండి →' },
  kn: { badge: 'ವೈದಿಕ ಟೂಲ್', title: '✨ ಹುಟ್ಟಿದ ದಿನಾಂಕ & ಸಮಯದಿಂದ ಹೆಸರಿನ ಮೊದಲ ಅಕ್ಷರ', desc: 'ನಿಖರವಾದ ಜನ್ಮ ನಕ್ಷತ್ರ, ಪಾದ ಮತ್ತು ಶುಭ ನಾಮಾಕ್ಷರಗಳನ್ನು ಲೆಕ್ಕಹಾಕಿ!', btn: 'ಲೆಕ್ಕಹಾಕಿ →' },
  ml: { badge: 'വേദ ടൂൾ', title: '✨ ജനന തീയതി & സമയ പ്രകാരം ആദ്യ അക്ഷരം', desc: 'കൃത്യമായ ജന്മ നക്ഷത്രം, പാദം, ശുഭ നാമാക്ഷരങ്ങൾ കണ്ടെത്തുക!', btn: 'കണ്ടെത്തുക →' },
  bn: { badge: 'বৈদিক টুল', title: '✨ জন্ম তারিখ ও সময় দিয়ে শিশুর শুভ অক্ষর', desc: 'সঠিক জন্ম নক্ষত্র, চরণ ও ১০৮ বৈদিক নামাক্ষর ক্যালকুলেটর!', btn: 'অক্ষর জানুন →' },
  gu: { badge: 'વૈદિક ટૂલ', title: '✨ જન્મ તારીખ અને સમયથી બાળકનું શુભ નામાક્ષર', desc: 'સચોટ જન્મ નક્ષત્ર, ચરણ અને ૧૦૮ વૈદિક નામાક્ષર ગણતરી!', btn: 'અક્ષર શોધો →' },
  pa: { badge: 'ਵੈਦਿਕ ਟੂਲ', title: '✨ ਜਨਮ ਮਿਤੀ ਅਤੇ ਸਮੇਂ ਤੋਂ ਨਾਮ ਦਾ ਪਹਿਲਾ ਅੱਖਰ', desc: 'ਸਹੀ ਜਨਮ ਨਕਸ਼ਤਰ, ਚਰਣ ਅਤੇ ਸ਼ੁਭ ਨਾਮਾਕਸ਼ਰ ਜਾਣੋ!', btn: 'ਅੱਖਰ ਲੱਭੋ →' },
  mr: { badge: 'वैदिक टूल', title: '✨ जन्मतारीख व वेळेवरून नावाचे पहिले अक्षर शोधा', desc: 'अचूक जन्म नक्षत्र, चरण आणि १०८ वैदिक नामाक्षर कॅल्क्युलेटर!', btn: 'अक्षर शोधा →' },
};

export default function PhysicsEngine() {
  const { language, shortlist, addToShortlist, removeFromShortlist, isShortlisted, setAstrologyContext } = useAppContext();
  const t = T[language as LangKey] || T.en;

  const [formData, setFormData] = useState({ gender: 'boy', rashi: 'mesha', dob: '' });
  const [names, setNames] = useState<any[]>([]);
  const [hasNames, setHasNames] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAILoading, setIsAILoading] = useState(false);
  const [aiNames, setAiNames] = useState<any[]>([]);
  const [showKundliModal, setShowKundliModal] = useState(false);
  const [kundliData, setKundliData] = useState<any>(null);
  const [showLegal, setShowLegal] = useState(false);

  const handleNameGeneration = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setNames([]);
    
    try {
      const genderParam = formData.gender === 'boy' ? 'Boy' : formData.gender === 'girl' ? 'Girl' : 'Unisex';
      const { getNamesByRashi } = await import('@/lib/names-db');
      
      // Get exact matches from the static, deeply-translated local database first
      const dbNames = getNamesByRashi(formData.rashi as any, genderParam);
      
      // Check if we have enough names in the DB to show immediately. 
      // It's much faster and guarantees correct Tamil/Telugu/etc translations.
      if (dbNames.length > 0) {
        const initialNames = dbNames.slice(0, 18).map(n => ({
          ...n,
          rashi: formData.rashi
        }));
        setNames(initialNames);
        setHasNames(true);
        setIsLoading(false);
        return;
      }
      
      // (Fallback) If absolutely no names found in DB (unlikely), call API
      const rashiInfo = RASHIS.find(r => r.key === formData.rashi);
      let syllable = "A"; // default
      if (formData.rashi === 'mesha') syllable = "A, L, E, I";
      else if (formData.rashi === 'vrishabha') syllable = "B, V, U";
      else if (formData.rashi === 'mithuna') syllable = "K, Ch, Gh";
      else if (formData.rashi === 'karka') syllable = "D, H";
      else if (formData.rashi === 'simha') syllable = "M, T";
      else if (formData.rashi === 'kanya') syllable = "P, Th";
      else if (formData.rashi === 'tula') syllable = "R, T";
      else if (formData.rashi === 'vrishchika') syllable = "N, Y";
      else if (formData.rashi === 'dhanu') syllable = "Bh, Dh, Ph";
      else if (formData.rashi === 'makara') syllable = "Kh, J";
      else if (formData.rashi === 'kumbha') syllable = "G, S, Sh";
      else if (formData.rashi === 'meena') syllable = "D, Ch, Z, Th";
      
      const res = await fetch('/api/generate-names', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          syllable,
          gender: genderParam,
          rashi: rashiInfo?.en || formData.rashi,
          language
        })
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate AI names');
      }
      
      const data = await res.json();
      const newNames = (data.names || []).map((n: any) => ({
        ...n,
        id: 'ai_' + Math.random().toString(36).substring(7),
        rashi: formData.rashi
      }));
      
      setNames(newNames);
      setHasNames(true);
    } catch (err: any) {
      alert(`Generation Failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAIGeneration = async () => {
    setIsAILoading(true);
    try {
      const rashiInfo = RASHIS.find(r => r.key === formData.rashi);
      let syllable = "A"; // default
      if (formData.rashi === 'mesha') syllable = "A, L, E, I";
      else if (formData.rashi === 'vrishabha') syllable = "B, V, U";
      else if (formData.rashi === 'mithuna') syllable = "K, Ch, Gh";
      else if (formData.rashi === 'karka') syllable = "D, H";
      else if (formData.rashi === 'simha') syllable = "M, T";
      else if (formData.rashi === 'kanya') syllable = "P, Th";
      else if (formData.rashi === 'tula') syllable = "R, T";
      else if (formData.rashi === 'vrishchika') syllable = "N, Y";
      else if (formData.rashi === 'dhanu') syllable = "Bh, Dh, Ph";
      else if (formData.rashi === 'makara') syllable = "Kh, J";
      else if (formData.rashi === 'kumbha') syllable = "G, S, Sh";
      else if (formData.rashi === 'meena') syllable = "D, Ch, Z, Th";

      const genderParam = formData.gender === 'boy' ? 'Boy' : formData.gender === 'girl' ? 'Girl' : 'Unisex';
      
      // Pass existing names so the AI doesn't generate duplicates
      const excludeNames = names.map(n => n.name_latin);
      
      const res = await fetch('/api/generate-names', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          syllable,
          gender: genderParam,
          rashi: rashiInfo?.en || formData.rashi,
          language,
          exclude: excludeNames
        })
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate AI names');
      }
      
      const data = await res.json();
      
      // Filter out names that already exist in the list (case-insensitive check on name_latin)
      const existingNameKeys = new Set(names.map(n => n.name_latin.toLowerCase()));
      
      const newNames = (data.names || [])
        .filter((n: any) => !existingNameKeys.has(n.name_latin.toLowerCase()))
        .map((n: any) => ({
          ...n,
          id: 'ai_' + Math.random().toString(36).substring(7),
          rashi: formData.rashi
        }));
      
      setNames([...names, ...newNames]);
    } catch (err: any) {
      alert(`AI Generation Failed: ${err.message}`);
    } finally {
      setIsAILoading(false);
    }
  };

  const handleKundliSubmit = (kundliResult: any) => {
    setShowKundliModal(false);
    setKundliData(kundliResult);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getNativeName = (item: any) => {
    if (language === 'en') return item.name_latin;
    return getNativeScript(item, language) || item.name_native;
  };

  const getSecondaryName = (item: any) => {
    if (language === 'en') return item.name_native;
    return item.name_latin;
  };

  // ===== KUNDLI DASHBOARD =====
  if (kundliData) {
    return (
      <div className="bg-[#fcfaf8] min-h-[80vh] p-4 md:p-8 rounded-3xl mt-4">
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#a84000] mb-2">
              🕉️ {t.yourNames}
            </h2>
            <p className="text-gray-600">{kundliData.dob || 'Unknown Date'} · {kundliData.place}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100">
              <h3 className="font-bold text-lg mb-4 text-[#cc5200]">🌙 {t.yourNames}</h3>
              <ul className="space-y-3 text-gray-700 text-sm">
                <li className="flex justify-between border-b pb-2"><span>Moon Rashi</span><span className="font-bold">{kundliData.basic_data?.moon_sign}</span></li>
                <li className="flex justify-between border-b pb-2"><span>Nakshatra</span><span className="font-bold">{kundliData.basic_data?.nakshatra}</span></li>
                <li className="flex justify-between border-b pb-2"><span>Pada</span><span className="font-bold">{kundliData.basic_data?.pada} ({kundliData.basic_data?.pada_syllable})</span></li>
              </ul>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100">
              <h3 className="font-bold text-lg mb-4 text-[#cc5200]">📅 Dasha</h3>
              <ul className="space-y-2 text-sm">
                {(kundliData.dasha || []).slice(0,4).map((d: any) => (
                  <li key={d.planet} className="flex items-center gap-2 border-b pb-1">
                    <span className="w-3 h-3 rounded-full" style={{backgroundColor:d.color}} />
                    <strong>{d.planet}:</strong> {d.startYear}–{d.endYear}
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-2 text-center pt-4">
              <button onClick={() => setKundliData(null)} className="px-6 py-2 bg-gray-200 text-gray-700 rounded-full font-bold hover:bg-gray-300 transition-colors mr-3">
                ← Back to Names
              </button>
              <Link href={`/${language}/kundli`} className="inline-block px-6 py-2 bg-gradient-to-r from-[#ff9933] to-[#cc5200] text-white rounded-full font-bold hover:shadow-lg transition-all">
                Full Kundli →
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const bannerInfo = COMBINE_BANNER_TEXT[language as LangKey] || COMBINE_BANNER_TEXT.en;
  const dobBannerInfo = DOB_LETTERS_BANNER_TEXT[language as LangKey] || DOB_LETTERS_BANNER_TEXT.en;

  return (
    <div className="max-w-4xl mx-auto min-h-[80vh] pb-20">
      {/* Featured Tools Grid */}
      <div className="mt-4 md:mt-6 mb-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* DOB & Time Name Letters Tool */}
        <Link
          href={resolveIndexableNavHref('/name-starting-letter-by-dob-time', language)}
          className="group relative block bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 p-[2px] rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 no-underline overflow-hidden"
        >
          <div className="bg-gradient-to-r from-white via-amber-50/60 to-orange-50/50 rounded-[14px] p-3.5 sm:p-4 h-full flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3.5 w-3.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500"></span>
              </span>
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="bg-gradient-to-r from-amber-600 to-orange-600 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full shadow-xs tracking-wide shrink-0">
                    {dobBannerInfo.badge}
                  </span>
                  <span className="text-[11px] font-bold text-amber-800">108 Syllables</span>
                </div>
                <span className="font-extrabold text-sm sm:text-base text-[#3d0c02] group-hover:text-[#cc5200] transition-colors block">
                  {dobBannerInfo.title}
                </span>
                <p className="text-xs text-stone-500 hidden sm:block m-0 font-medium line-clamp-1">
                  {dobBannerInfo.desc}
                </p>
              </div>
            </div>
            <span className="bg-gradient-to-r from-[#ff8800] to-[#cc5200] text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-xs group-hover:shadow-md transition-all flex items-center gap-1 shrink-0 whitespace-nowrap">
              <span>{dobBannerInfo.btn}</span>
            </span>
          </div>
        </Link>

        {/* Parent Name Combiner Tool */}
        <Link
          href={resolveIndexableNavHref('/combine-parents-names', language)}
          className="group relative block bg-gradient-to-r from-orange-500 via-rose-500 to-pink-500 p-[2px] rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 no-underline overflow-hidden"
        >
          <div className="bg-gradient-to-r from-white via-orange-50/60 to-rose-50/50 rounded-[14px] p-3.5 sm:p-4 h-full flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3.5 w-3.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500"></span>
              </span>
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="bg-gradient-to-r from-red-600 via-rose-600 to-pink-600 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full shadow-xs animate-pulse tracking-wide shrink-0">
                    {bannerInfo.badge} 🔥
                  </span>
                  <span className="text-[11px] font-bold text-rose-800">Visualizer</span>
                </div>
                <span className="font-extrabold text-sm sm:text-base text-[#3d0c02] group-hover:text-[#cc5200] transition-colors block">
                  {bannerInfo.title}
                </span>
                <p className="text-xs text-stone-500 hidden sm:block m-0 font-medium line-clamp-1">
                  {bannerInfo.desc}
                </p>
              </div>
            </div>
            <span className="bg-gradient-to-r from-[#ff5e00] to-[#e6007e] text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-xs group-hover:shadow-md transition-all flex items-center gap-1 shrink-0 whitespace-nowrap">
              <span>{bannerInfo.btn}</span>
            </span>
          </div>
        </Link>
      </div>

      {/* FORM */}
      {!hasNames && (
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-[0_10px_40px_rgba(204,82,0,0.08)] border border-orange-50 mt-4">
          <h2 className="text-3xl md:text-4xl font-extrabold text-center text-[#a84000] mb-8">{t.title}</h2>
          <form onSubmit={handleNameGeneration} className="space-y-6">
            {/* Gender */}
            <div>
              <span className="block text-sm font-bold text-gray-800 mb-2">{t.gender}</span>
              <div className="grid grid-cols-3 gap-3">
                {[['boy',t.boy],['girl',t.girl],['unisex',t.unisex]].map(([val,label]) => (
                  <button type="button" key={val}
                    onClick={() => setFormData({...formData, gender: val})}
                    className={`py-3 px-2 rounded-xl font-bold transition-all ${formData.gender===val ? 'bg-[#a84000] text-white shadow-md' : 'bg-orange-50 text-[#9e3c00] hover:bg-orange-100'}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {/* Rashi */}
            <div>
              <span className="block text-sm font-bold text-gray-800 mb-2">{t.zodiac}</span>
              <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                {RASHIS.map((r) => (
                  <button type="button" key={r.key}
                    onClick={() => setFormData({...formData, rashi: r.key})}
                    className={`p-2 rounded-lg text-center transition-all ${formData.rashi===r.key ? 'bg-[#a84000] text-white shadow-md' : 'bg-gray-50 text-gray-700 hover:bg-orange-100 hover:text-[#9e3c00]'}`}>
                    <div className="text-2xl mb-1" role="img" aria-label={r.en}>{r.emoji}</div>
                    <div className="text-[10px] font-bold uppercase truncate">{getRashiLabel(r, language)}</div>
                  </button>
                ))}
              </div>
            </div>
            {/* DOB */}
            <div>
              <label htmlFor="generator-dob" className="block text-sm font-bold text-gray-800 mb-2">{t.dob}</label>
              <input id="generator-dob" type="date" aria-label={t.dob}
                className="w-full p-4 rounded-xl border border-gray-300 focus:border-[#a84000] focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                value={formData.dob}
                onChange={async (e) => {
                  const dob = e.target.value;
                  setFormData({...formData, dob});
                  if (dob && /^\d{4}-\d{2}-\d{2}$/.test(dob)) {
                    const { getAstrologyContextFromDOB } = await import('@/lib/astro');
                    const { result, context } = getAstrologyContextFromDOB(dob, undefined, undefined, false);
                    if (result.rashi?.key) {
                      setFormData(p => ({...p, dob, rashi: result.rashi.key}));
                    }
                    setAstrologyContext(context);
                  }
                }} />
            </div>
            <button type="submit" disabled={isLoading}
              className="w-full py-4 bg-gradient-to-r from-[#c84300] to-[#9e3500] text-white rounded-xl font-extrabold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed">
              {isLoading ? t.generating : t.generate}
            </button>
            <p className="text-center text-xs text-gray-600">
              {t.privacyText}<button type="button" onClick={() => setShowLegal(true)} className="underline hover:text-gray-800">{t.privacyLink}</button>
            </p>
          </form>
        </div>
      )}

      {/* NAMES GRID */}
      {hasNames && (
        <div className="pt-6 animate-fade-in">
          <div className="flex justify-between items-center mb-6 px-2">
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#cc5200]">{t.yourNames}</h2>
            <button onClick={() => setHasNames(false)} className="text-sm font-bold text-gray-500 hover:text-[#cc5200] transition-colors">
              {t.editDetails}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {names.map((item, i) => {
              const saved = isShortlisted(item.id);
              return (
                <React.Fragment key={`${item.id}-${i}`}>

                  <div className="bg-white p-5 rounded-2xl shadow-sm border border-orange-100 hover:shadow-md transition-shadow group">
                    {/* Name header */}
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-xl font-extrabold text-gray-900">{getNativeName(item)}</h3>
                        <p className="text-orange-500 font-bold text-sm">{getSecondaryName(item)}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="bg-orange-50 text-orange-600 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wide">
                          <span role="img" aria-label={item.rashi}>{RASHIS.find(r => r.key === item.rashi)?.emoji}</span> {item.rashi}
                        </span>
                        {item.gender && (
                          <span className="text-[10px] text-gray-400 font-medium">{item.gender}</span>
                        )}
                      </div>
                    </div>

                    {/* Meaning */}
                    <p className="text-sm text-gray-600 leading-relaxed border-t border-gray-50 pt-3 mb-3">
                      {item.meaning}
                    </p>

                    {/* Metadata badges */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {item.modern_appeal && (
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${APPEAL_COLORS[item.modern_appeal as keyof typeof APPEAL_COLORS] || 'bg-gray-100 text-gray-600'}`}>
                          {t.appeal}: {item.modern_appeal}
                        </span>
                      )}
                      {item.nri_friendliness && (
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${NRI_COLORS[item.nri_friendliness as keyof typeof NRI_COLORS] || 'bg-gray-100 text-gray-600'}`}>
                          {t.nri}: {item.nri_friendliness}
                        </span>
                      )}
                      {item.classification && (
                        <span className="bg-orange-50 text-orange-700 text-[10px] font-bold px-2 py-1 rounded-full">
                          {item.classification}
                        </span>
                      )}
                      {item.chaldean_destiny && (
                        <span className="bg-purple-50 text-purple-700 text-[10px] font-bold px-2 py-1 rounded-full">
                          {t.chaldean}: {item.chaldean_destiny}
                        </span>
                      )}
                    </div>

                    {/* Pronunciation */}
                    {item.pronunciation && (
                      <p className="text-xs text-gray-400 mb-3 italic">
                        🔊 {t.pronunciation}: {item.pronunciation}
                      </p>
                    )}

                    {/* Save & View Details buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => saved ? removeFromShortlist(item.id) : addToShortlist(item)}
                        className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${saved ? 'bg-orange-100 text-[#9e3c00] border border-orange-200' : 'bg-gray-50 text-gray-700 hover:bg-orange-50 hover:text-[#9e3c00] border border-gray-200'}`}>
                        {saved ? t.savedBtn : t.saveBtn}
                      </button>
                      {!String(item.id).startsWith('ai_') && (
                        <Link href={`/en/name/${item.id}`} className="flex-1 py-2 text-center rounded-xl text-sm font-bold bg-white text-[#9e3c00] border border-orange-200 hover:bg-orange-50 transition-colors no-underline">
                          ℹ️ Details
                        </Link>
                      )}
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
            {names.length === 0 && (
              <div className="col-span-full p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">
                {t.noNames}
              </div>
            )}
            
            <div className="col-span-full mt-4">
              <button 
                onClick={handleAIGeneration}
                disabled={isAILoading}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-extrabold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {isAILoading ? '✨ AI is thinking...' : '✨ Use AI to Generate 18 More Unique Names'}
              </button>
              <p className="text-center text-xs text-gray-500 mt-2">Powered by Google Gemini 3.5 Flash</p>
            </div>
          </div>

          {/* FREE KUNDLI CTA */}
          <div className="mt-10 bg-gradient-to-br from-[#cc5200] to-[#8a3700] rounded-3xl p-8 text-center shadow-xl text-white">
            <h2 className="text-2xl font-extrabold mb-2 text-orange-100">{t.kundliTitle}</h2>
            <p className="mb-6 text-orange-200">{t.kundliDesc}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button onClick={() => setShowKundliModal(true)}
                className="bg-white text-[#cc5200] px-8 py-3 rounded-full font-extrabold hover:scale-105 transition-transform shadow-lg">
                {t.kundliBtn}
              </button>
              <Link href={resolveIndexableNavHref('/kundli', language)}
                className="border-2 border-white text-white px-8 py-3 rounded-full font-extrabold hover:bg-white hover:text-[#cc5200] transition-all">
                🗺️ Detailed Kundli →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* KUNDLI MODAL */}
      {showKundliModal && (
        <KundliModal dob={formData.dob} onClose={() => setShowKundliModal(false)} onSubmit={handleKundliSubmit} />
      )}

      {/* LEGAL MODAL */}
      {showLegal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowLegal(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <h2 className="font-bold text-xl mb-3">{t.privacyLink}</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              This platform processes birth data solely to generate astrological outputs.
              No Personally Identifiable Information (PII) is stored. All computations are
              ephemeral and run in-memory for your complete privacy.
            </p>
            <button onClick={() => setShowLegal(false)}
              className="mt-5 w-full py-3 bg-gray-100 text-gray-800 font-bold rounded-xl hover:bg-gray-200 transition-colors">
              Understood
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
