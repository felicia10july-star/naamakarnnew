export type LangKey = 'en' | 'hi' | 'ta' | 'te' | 'kn' | 'ml' | 'bn' | 'gu' | 'pa' | 'mr';

export const UI_DICT: Record<LangKey, Record<string, string>> = {
  en: {
    kundliTitle: "Janam Kundli Generator",
    kundliDesc: "Generate your complete Vedic birth chart — Rashi, Nakshatra, Lagna, Vimshottari Dasha, Manglik Dosha analysis and more. 100% free, computed in real-time.",
    nameLabel: "Name (optional)",
    namePlaceholder: "e.g. Arjun Sharma",
    dobLabel: "Date of Birth",
    timeLabel: "Time of Birth",
    timeHint: "(for accurate Lagna)",
    timeUnknown: "I don't know the exact time",
    placeLabel: "Place of Birth",
    placeHint: "(city name)",
    placePlaceholder: "e.g. Mumbai, Delhi, Bengaluru",
    consentText: "I agree that this data is used only to generate my birth chart and is not stored. All computations run in-memory for complete privacy.",
    errorConsent: "Please agree to continue.",
    errorDob: "Please enter the date of birth.",
    generatingBtn: "Generating Kundli...",
    generateBtn: "Generate Free Kundli",
    featureMoon: "Moon Sign (Rashi)",
    featureMoonDesc: "Your Vedic zodiac sign",
    featureStar: "Nakshatra & Pada",
    featureStarDesc: "Birth star details",
    featureLagna: "Lagna (Ascendant)",
    featureLagnaDesc: "Rising sign at birth",
    featureDasha: "Vimshottari Dasha",
    featureDashaDesc: "Planetary period timeline",
    kundliHeader: "Janam Kundli",
    bornOn: "Born",
    backBtn: "Back",
    moonRashi: "Moon Rashi",
    nakshatra: "Nakshatra",
    lagna: "Lagna",
    sunSign: "Sun Sign",
    tabChart: "Birth Chart",
    tabDasha: "Dasha",
    tabDetails: "Details",
    chartTitle: "Birth Chart — South Indian Style",
    chartWarning: "Ascendant (Lagna) requires exact birth time. Chart shows Moon sign houses.",
    tableTitle: "Planetary Positions & Degrees",
    colPlanet: "Planet",
    colSign: "Sign",
    colDegree: "Degree",
    colHouse: "House",
    dashaTitle: "Vimshottari Dasha Timeline",
    yearsSuffix: "years",
    detailsNakshatra: "Nakshatra Details",
    lblSanskrit: "Sanskrit",
    lblPada: "Pada",
    lblLetter: "Namaakshara",
    lblLord: "Dasha Lord",
    lblDeity: "Deity",
    lblSymbol: "Symbol",
    detailsLucky: "Lucky Attributes",
    lblColor: "Lucky Color",
    lblDay: "Lucky Day",
    lblNum: "Lucky Number",
    lblElement: "Element",
    lblRuling: "Ruling Planet",
    lblQuality: "Quality",
    manglikTitle: "Manglik Dosha Analysis",
    manglikYes: "Manglik Dosha Present",
    manglikNo: "No Manglik Dosha",
    manglikDescYes: "Mars occupies a sensitive house in this birth chart. Consult a qualified astrologer for a detailed assessment and appropriate remedies.",
    manglikDescNo: "Mars is positioned in a favourable house. The birth chart indicates a harmonious marital life without Manglik afflictions.",
    manglikUnknown: "Exact Manglik Dosha analysis requires birth time and place. Please re-generate with that information.",
    privacyFooter: "Your data is not stored. All calculations are performed in-memory and discarded immediately.",
    btnAnother: "Generate Another Kundli",
    btnSaved: "Saved",
    // Planets
    Sun: "Sun", Moon: "Moon", Mars: "Mars", Mercury: "Mercury", Jupiter: "Jupiter",
    Venus: "Venus", Saturn: "Saturn", Rahu: "Rahu", Ketu: "Ketu", Ascendant: "Ascendant (ASC)", Uranus: "Uranus", Neptune: "Neptune", Pluto: "Pluto",
  },
  hi: {
    kundliTitle: "जन्म कुंडली जनरेटर",
    kundliDesc: "अपनी संपूर्ण वैदिक जन्म कुंडली बनाएं — राशि, नक्षत्र, लग्न, विंशोत्तरी दशा, मांगलिक दोष विश्लेषण और बहुत कुछ। 100% निःशुल्क।",
    nameLabel: "नाम (वैकल्पिक)",
    namePlaceholder: "जैसे अर्जुन शर्मा",
    dobLabel: "जन्म तिथि",
    timeLabel: "जन्म का समय",
    timeHint: "(सटीक लग्न के लिए)",
    timeUnknown: "मुझे सही समय नहीं पता",
    placeLabel: "जन्म स्थान",
    placeHint: "(शहर का नाम)",
    placePlaceholder: "जैसे मुंबई, दिल्ली, बेंगलुरु",
    consentText: "मैं सहमत हूं कि इस डेटा का उपयोग केवल मेरी जन्म कुंडली बनाने के लिए किया जाएगा। पूर्ण गोपनीयता के लिए कोई डेटा सहेजा नहीं जाता है।",
    errorConsent: "कृपया जारी रखने के लिए सहमत हों।",
    errorDob: "कृपया जन्म तिथि दर्ज करें।",
    generatingBtn: "कुंडली बना रहा है...",
    generateBtn: "निःशुल्क कुंडली बनाएं",
    featureMoon: "चंद्र राशि",
    featureMoonDesc: "आपकी वैदिक राशि",
    featureStar: "नक्षत्र और पद",
    featureStarDesc: "जन्म नक्षत्र विवरण",
    featureLagna: "लग्न",
    featureLagnaDesc: "जन्म के समय उदित राशि",
    featureDasha: "विंशोत्तरी दशा",
    featureDashaDesc: "ग्रहों की दशा अवधि",
    kundliHeader: "जन्म कुंडली",
    bornOn: "जन्म",
    backBtn: "वापस",
    moonRashi: "चंद्र राशि",
    nakshatra: "नक्षत्र",
    lagna: "लग्न",
    sunSign: "सूर्य राशि",
    tabChart: "जन्म कुंडली",
    tabDasha: "दशा",
    tabDetails: "विवरण",
    chartTitle: "जन्म कुंडली चार्ट (दक्षिण भारतीय शैली)",
    chartWarning: "लग्न की गणना के लिए जन्म समय आवश्यक है। चार्ट चंद्र राशि भाव दर्शाता है।",
    tableTitle: "ग्रहीय स्थिति और अंश",
    colPlanet: "ग्रह",
    colSign: "राशि",
    colDegree: "अंश",
    colHouse: "भाव",
    dashaTitle: "विंशोत्तरी दशा",
    yearsSuffix: "वर्ष",
    detailsNakshatra: "नक्षत्र विवरण",
    lblSanskrit: "संस्कृत",
    lblPada: "पद",
    lblLetter: "नामाक्षर",
    lblLord: "दशा स्वामी",
    lblDeity: "देवता",
    lblSymbol: "चिह्न",
    detailsLucky: "शुभ विशेषताएँ",
    lblColor: "शुभ रंग",
    lblDay: "शुभ दिन",
    lblNum: "शुभ अंक",
    lblElement: "तत्व",
    lblRuling: "स्वामी ग्रह",
    lblQuality: "गुण",
    manglikTitle: "मांगलिक दोष विश्लेषण",
    manglikYes: "मांगलिक दोष उपस्थित",
    manglikNo: "कोई मांगलिक दोष नहीं",
    manglikDescYes: "मंगल ग्रह जन्म कुंडली में एक संवेदनशील स्थान पर है। विशेषज्ञ ज्योतिषी से परामर्श अनुशंसित है।",
    manglikDescNo: "मंगल ग्रह जन्म कुंडली में अनुकूल स्थान पर स्थित है। वैवाहिक जीवन सामंजस्यपूर्ण रहने की संभावना है।",
    manglikUnknown: "मांगलिक दोष की सटीक गणना के लिए जन्म समय और स्थान आवश्यक हैं।",
    privacyFooter: "आपका डेटा संग्रहीत नहीं किया जाता। सभी गणनाएँ मेमोरी में होती हैं।",
    btnAnother: "दूसरी कुंडली बनाएं",
    btnSaved: "सहेजे गए",
    Sun: "सूर्य", Moon: "चंद्र", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु",
    Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु", Ascendant: "लग्न", Uranus: "अरुण", Neptune: "वरुण", Pluto: "यम",
  },
  ta: {
    kundliTitle: "ஜாதக கட்டம் ஜெனரேட்டர்",
    kundliDesc: "உங்கள் முழுமையான வேத ஜாதகத்தை உருவாக்குங்கள் — ராசி, நட்சத்திரம், லக்னம், விம்சொத்தரி தசை, மாங்கல்ய தோஷ பகுப்பாய்வு மற்றும் பல. 100% இலவசம்.",
    nameLabel: "பெயர் (விருப்பமான)",
    namePlaceholder: "உதாரணம் அர்ஜுன் சர்மா",
    dobLabel: "பிறந்த தேதி",
    timeLabel: "பிறந்த நேரம்",
    timeHint: "(சரியான லக்னத்திற்கு)",
    timeUnknown: "சரியான நேரம் எனக்கு தெரியாது",
    placeLabel: "பிறந்த இடம்",
    placeHint: "(நகரத்தின் பெயர்)",
    placePlaceholder: "உதாரணம் சென்னை, மதுரை",
    consentText: "என் ஜாதகத்தை உருவாக்க மட்டுமே இந்த தரவு பயன்படுத்தப்படும் என்பதை நான் ஒப்புக்கொள்கிறேன். தனியுரிமைக்காக எந்த தரவும் சேமிக்கப்படுவதில்லை.",
    errorConsent: "தொடர ஒப்புக்கொள்ளுங்கள்.",
    errorDob: "பிறந்த தேதியை உள்ளிடவும்.",
    generatingBtn: "ஜாதகம் உருவாக்கப்படுகிறது...",
    generateBtn: "இலவச ஜாதகம் உருவாக்கு",
    featureMoon: "சந்திர ராசி",
    featureMoonDesc: "உங்கள் வேத ராசி",
    featureStar: "நட்சத்திரம் & பாதம்",
    featureStarDesc: "பிறந்த நட்சத்திர விவரங்கள்",
    featureLagna: "லக்னம்",
    featureLagnaDesc: "பிறந்த லக்னம்",
    featureDasha: "விம்சொத்தரி தசை",
    featureDashaDesc: "தசை காலம்",
    kundliHeader: "ஜனன ஜாதகம்",
    bornOn: "பிறப்பு",
    backBtn: "திரும்பு",
    moonRashi: "சந்திர ராசி",
    nakshatra: "நட்சத்திரம்",
    lagna: "லக்னம்",
    sunSign: "சூரிய ராசி",
    tabChart: "ஜாதக கட்டம்",
    tabDasha: "தசை",
    tabDetails: "விவரங்கள்",
    chartTitle: "ஜாதக கட்டம் — தென்னிந்திய முறை",
    chartWarning: "லக்னத்திற்கு சரியான பிறந்த நேரம் அவசியம்.",
    tableTitle: "கிரக நிலைகள் & பாகைகள்",
    colPlanet: "கிரகம்",
    colSign: "ராசி",
    colDegree: "பாகை",
    colHouse: "வீடு",
    dashaTitle: "விம்சொத்தரி தசை காலக்கோடு",
    yearsSuffix: "ஆண்டுகள்",
    detailsNakshatra: "நட்சத்திர விவரங்கள்",
    lblSanskrit: "சமஸ்கிருதம்",
    lblPada: "பாதம்",
    lblLetter: "நாமஅக்‌ஷரம்",
    lblLord: "தசை நாதன்",
    lblDeity: "தெய்வம்",
    lblSymbol: "சின்னம்",
    detailsLucky: "அதிர்ஷ்ட அம்சங்கள்",
    lblColor: "அதிர்ஷ்ட நிறம்",
    lblDay: "அதிர்ஷ்ட நாள்",
    lblNum: "அதிர்ஷ்ட எண்",
    lblElement: "மூலகம்",
    lblRuling: "ஆளும் கிரகம்",
    lblQuality: "குணம்",
    manglikTitle: "செவ்வாய் தோஷ பகுப்பாய்வு",
    manglikYes: "செவ்வாய் தோஷம் உள்ளது",
    manglikNo: "செவ்வாய் தோஷம் இல்லை",
    manglikDescYes: "ஜாதகத்தில் செவ்வாய் தோஷ அமைப்பில் உள்ளார். தகுதியான ஜோதிடரை அணுகவும்.",
    manglikDescNo: "செவ்வாய் தோஷம் இல்லை. திருமண வாழ்க்கை சிறப்பாக இருக்கும்.",
    manglikUnknown: "செவ்வாய் தோஷத்தை அறிய சரியான நேரம் தேவை.",
    privacyFooter: "உங்கள் தரவு சேமிக்கப்படுவதில்லை. முழுமையாக பாதுகாப்பானது.",
    btnAnother: "மற்றொரு ஜாதகம் உருவாக்கு",
    btnSaved: "சேர்த்தவை",
    Sun: "சூரியன்", Moon: "சந்திரன்", Mars: "செவ்வாய்", Mercury: "புதன்", Jupiter: "குரு",
    Venus: "சுக்கிரன்", Saturn: "சனி", Rahu: "ராகு", Ketu: "கேது", Ascendant: "லக்னம்", Uranus: "யுரேனஸ்", Neptune: "நெப்டியூன்", Pluto: "புளூட்டோ",
  },
  te: {
    kundliTitle: "జాతక చక్రం జెనరేటర్",
    kundliDesc: "మీ పూర్తి వేద జాతకాన్ని రూపొందించండి — రాశి, నక్షత్రం, లగ్నం, వింశోత్తరి దశ, కుజ దోష విశ్లేషణ మరియు మరిన్ని. 100% ఉచితం.",
    nameLabel: "పేరు (ఐచ్ఛికం)",
    namePlaceholder: "ఉదాహరణకు అర్జున్ శర్మ",
    dobLabel: "పుట్టిన తేదీ",
    timeLabel: "పుట్టిన సమయం",
    timeHint: "(ఖచ్చితమైన లగ్నం కోసం)",
    timeUnknown: "ఖచ్చితమైన సమయం నాకు తెలియదు",
    placeLabel: "పుట్టిన స్థలం",
    placeHint: "(నగరం పేరు)",
    placePlaceholder: "ఉదాహరణకు హైదరాబాద్, విజయవాడ",
    consentText: "నా జాతకాన్ని రూపొందించడానికి మాత్రమే ఈ డేటా ఉపయోగించబడుతుందని నేను అంగీకరిస్తున్నాను. గోప్యత కోసం ఏ డేటా సేవ్ చేయబడదు.",
    errorConsent: "కొనసాగడానికి దయచేసి అంగీకరించండి.",
    errorDob: "దయచేసి పుట్టిన తేదీని నమోదు చేయండి.",
    generatingBtn: "జాతకాన్ని రూపొందిస్తోంది...",
    generateBtn: "ఉచిత జాతకాన్ని రూపొందించండి",
    featureMoon: "చంద్ర రాశి",
    featureMoonDesc: "మీ వేద రాశి",
    featureStar: "నక్షత్రం & పాదం",
    featureStarDesc: "పుట్టిన నక్షత్ర వివరాలు",
    featureLagna: "లగ్నం",
    featureLagnaDesc: "పుట్టినప్పుడు ఉదయించే రాశి",
    featureDasha: "వింశోత్తరి దశ",
    featureDashaDesc: "గ్రహాల దశల కాలం",
    kundliHeader: "జనన జాతకం",
    bornOn: "జననం",
    backBtn: "వెనుకకు",
    moonRashi: "చంద్ర రాశి",
    nakshatra: "నక్షత్రం",
    lagna: "లగ్నం",
    sunSign: "సూర్య రాశి",
    tabChart: "జాతక చక్రం",
    tabDasha: "దశ",
    tabDetails: "వివరాలు",
    chartTitle: "జాతక చక్రం — దక్షిణ భారత శైలి",
    chartWarning: "లగ్నానికి ఖచ్చితమైన పుట్టిన సమయం అవసరం.",
    tableTitle: "గ్రహ స్థానాలు & డిగ్రీలు",
    colPlanet: "గ్రహం",
    colSign: "రాశి",
    colDegree: "డిగ్రీ",
    colHouse: "స్థానం",
    dashaTitle: "వింశోత్తరి దశల కాలక్రమం",
    yearsSuffix: "సంవత్సరాలు",
    detailsNakshatra: "నక్షత్ర వివరాలు",
    lblSanskrit: "సంస్కృతం",
    lblPada: "పాదం",
    lblLetter: "నామాక్షరం",
    lblLord: "దశా నాథుడు",
    lblDeity: "దేవత",
    lblSymbol: "చిహ్నం",
    detailsLucky: "అదృష్ట లక్షణాలు",
    lblColor: "అదృష్ట రంగు",
    lblDay: "అదృష్ట రోజు",
    lblNum: "అదృష్ట సంఖ్య",
    lblElement: "మూలకం",
    lblRuling: "అధిపతి గ్రహం",
    lblQuality: "గుణం",
    manglikTitle: "కుజ దోష విశ్లేషణ",
    manglikYes: "కుజ దోషం ఉంది",
    manglikNo: "కుజ దోషం లేదు",
    manglikDescYes: "జాతకంలో కుజుడు సున్నితమైన స్థానంలో ఉన్నాడు. అర్హత కలిగిన జ్యోతిష్యుడిని సంప్రదించండి.",
    manglikDescNo: "కుజ దోషం లేదు. వైవాహిక జీవితం సానుకూలంగా ఉంటుంది.",
    manglikUnknown: "కుజ దోషాన్ని తెలుసుకోవడానికి ఖచ్చితమైన సమయం అవసరం.",
    privacyFooter: "మీ డేటా భద్రంగా ఉంటుంది. ఏదీ నిల్వ చేయబడదు.",
    btnAnother: "మరో జాతకాన్ని రూపొందించండి",
    btnSaved: "సేవ్ చేయబడినవి",
    Sun: "సూర్యుడు", Moon: "చంద్రుడు", Mars: "అంగారకుడు", Mercury: "బుధుడు", Jupiter: "గురుడు",
    Venus: "శుక్రుడు", Saturn: "శని", Rahu: "రాహువు", Ketu: "కేతువు", Ascendant: "లగ్నం", Uranus: "యురేనస్", Neptune: "నెప్ట్యూన్", Pluto: "ప్లూటో",
  },
  // Fallback structures for remaining 6 languages so TypeScript doesn't complain, mapping to EN text initially 
  kn: {}, ml: {}, bn: {}, gu: {}, pa: {}, mr: {}
};

// Fill in the rest of the languages with English as fallback
(['kn', 'ml', 'bn', 'gu', 'pa', 'mr'] as LangKey[]).forEach(lang => {
  UI_DICT[lang] = { ...UI_DICT.en };
});

// Add target keywords across dictionaries
UI_DICT.en.rashiByName = "Rashi by Name";
UI_DICT.en.nameWithRashifal = "Name with Rashifal";
UI_DICT.en.rashiAndName = "Rashi and Name";
UI_DICT.en.rashiName = "Rashi Name";

UI_DICT.hi.rashiByName = "नाम से राशि";
UI_DICT.hi.nameWithRashifal = "नाम के साथ राशिफल";
UI_DICT.hi.rashiAndName = "राशि और नाम";
UI_DICT.hi.rashiName = "राशि नाम";

UI_DICT.bn.rashiByName = "নাম অনুসারে রাশি";
UI_DICT.bn.nameWithRashifal = "নাম দিয়ে রাশিফল";
UI_DICT.bn.rashiAndName = "রাশি এবং নাম";
UI_DICT.bn.rashiName = "রাশি নাম";

UI_DICT.ta.rashiByName = "பெயர் மூலம் ராசி";
UI_DICT.ta.nameWithRashifal = "பெயருடன் ராசிபலன்";
UI_DICT.ta.rashiAndName = "ராசி மற்றும் பெயர்";
UI_DICT.ta.rashiName = "ராசி பெயர்கள்";

UI_DICT.te.rashiByName = "పేరు ద్వారా రాశి";
UI_DICT.te.nameWithRashifal = "పేరుతో రాశిఫలాలు";
UI_DICT.te.rashiAndName = "రాశి మరియు పేరు";
UI_DICT.te.rashiName = "రాశి పేర్లు";

UI_DICT.mr.rashiByName = "नावावरून राशी";
UI_DICT.mr.nameWithRashifal = "नावासह राशीभविष्य";
UI_DICT.mr.rashiAndName = "राशी आणि नाव";
UI_DICT.mr.rashiName = "राशी नाव";

UI_DICT.gu.rashiByName = "નામ પરથી રાશિ";
UI_DICT.gu.nameWithRashifal = "નામ સાથે રાશિફળ";
UI_DICT.gu.rashiAndName = "રાશિ અને નામ";
UI_DICT.gu.rashiName = "રાશિ નામ";

UI_DICT.kn.rashiByName = "ಹೆಸರಿನಿಂದ ರಾಶಿ";
UI_DICT.kn.nameWithRashifal = "ಹೆಸರಿನೊಂದಿಗೆ ರಾಶಿಫಲ";
UI_DICT.kn.rashiAndName = "ರಾಶಿ ಮತ್ತು ಹೆಸರು";
UI_DICT.kn.rashiName = "ರಾಶಿ ಹೆಸರುಗಳು";

UI_DICT.ml.rashiByName = "പേര് പ്രകാരം രാശി";
UI_DICT.ml.nameWithRashifal = "പേര് വെച്ച് രാശിഫലം";
UI_DICT.ml.rashiAndName = "രാശിയും പേരും";
UI_DICT.ml.rashiName = "രാശി പേരുകൾ";

UI_DICT.pa.rashiByName = "ਨਾਮ ਤੋਂ ਰਾਸ਼ੀ";
UI_DICT.pa.nameWithRashifal = "ਨਾਮ ਦੇ ਨਾਲ ਰਾਸ਼ੀਫਲ";
UI_DICT.pa.rashiAndName = "ਰਾਸ਼ੀ ਅਤੇ ਨਾਮ";
UI_DICT.pa.rashiName = "ਰਾਸ਼ੀ ਨਾਮ";

export function useTranslation(lang: string) {
  const dictionary = UI_DICT[lang as LangKey] || UI_DICT.en;
  return (key: string) => dictionary[key] || UI_DICT.en[key] || key;
}
