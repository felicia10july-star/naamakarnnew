'use client';

import Link from 'next/link';
import { useAppContext } from '@/context/AppContext';

interface SeoLangContent {
  h1: string;
  h2: string;
  faq: string;
  s1Title: string;
  s1Desc: string;
  s2Title: string;
  s2Desc: string;
  s3Title: string;
  s3Desc: string;
  p1: string;
  p2: string;
  // Keyword-rich sections
  rashiByNameTitle: string;
  rashiByNameDesc: string;
  nameWithRashifalTitle: string;
  nameWithRashifalDesc: string;
  rashiAndNameTitle: string;
  rashiAndNameDesc: string;
  rashiNameTitle: string;
  rashiNameDesc: string;
  faqs: { q: string; a: string }[];
}

const SEO_LANGS: Record<string, SeoLangContent> = {
  en: {
    h1: 'How Does Hindu Baby Naming Work? (Rashi Names & Vedic Astrology)',
    h2: 'What is Namkaran Sanskar & Rashi by Name?',
    faq: 'Frequently Asked Questions (Rashi by Name, Name with Rashifal & More)',
    s1Title: 'Select Gender',
    s1Desc: 'Choose boy, girl, or unisex to discover auspicious Vedic rashi names.',
    s2Title: 'Enter Birth Date & Time',
    s2Desc: 'Our engine auto-calculates your Moon Sign (Rashi by Name & Date) and Nakshatra.',
    s3Title: 'Get Vedic Rashi Names',
    s3Desc: 'Browse name with rashifal insights aligned to the exact Nakshatra Pada acoustic syllable.',
    p1: 'The Namkaran Sanskar (नामकरण संस्कार) is one of the sixteen sacred Hindu sacraments (Shodasha Samskaras). Performed typically on the eleventh day after birth, it is the ceremony where the child officially receives their Vedic Rashi name.',
    p2: 'In Vedic Jyotish tradition, sound carries immense cosmic power. Selecting an auspicious baby name by rashi aligns personal vibrations with celestial planetary influences for lifelong health, wisdom, and prosperity.',
    rashiByNameTitle: 'Find Rashi by Name (नाम से राशि जाने)',
    rashiByNameDesc: 'Searching for your Rashi by Name? In Vedic astrology, every person\'s calling name is linked to one of the 12 Moon signs through their initial acoustic syllable (Namaakshara). Our intelligent tool helps you discover your true Janma Rashi and find matching baby names effortlessly.',
    nameWithRashifalTitle: 'Baby Name with Rashifal & Horoscope Alignment',
    nameWithRashifalDesc: 'Auspicious baby naming goes beyond phonetics — choosing a name with rashifal harmony ensures your child\'s destiny number, ruling planet, and zodiac strengths work in harmony, mitigating malefic planetary periods and promoting fortune.',
    rashiAndNameTitle: 'The Cosmic Connection: Rashi and Name',
    rashiAndNameDesc: 'Understanding the relationship between Rashi and name is essential for Vedic naming. While the Rashi provides the broad 30-degree zodiac energy, the Nakshatra quarter pinpoints the exact first letter for the ultimate name synergy.',
    rashiNameTitle: 'Explore All 12 Rashi Names',
    rashiNameDesc: 'Browse curated boy and girl names for all 12 Vedic Rashis — Mesha, Vrishabha, Mithuna, Karka, Simha, Kanya, Tula, Vrishchika, Dhanu, Makara, Kumbha, and Meena with Sanskrit origins, modern NRI appeal, and numerology scores.',
    faqs: [
      {
        q: 'How do I find my Rashi by Name (नाम से राशि कैसे पता करें)?',
        a: 'To determine your Rashi by Name, look at the first syllable of your name. Each of the 12 Vedic Rashis corresponds to specific starting sounds (e.g., A, L, E, I for Mesha; B, V, U for Vrishabha). You can also use our Date of Birth calculator for 100% astronomical accuracy.',
      },
      {
        q: 'Why should I choose a baby name with rashifal compatibility?',
        a: 'Choosing a baby name with rashifal compatibility ensures the first sound your baby hears resonates with their Moon sign lord and astrological element, creating positive vibrational energy and emotional balance.',
      },
      {
        q: 'What is the difference between Rashi and Nakshatra for baby naming?',
        a: 'Rashi represents the Moon\'s position across 12 zodiac signs (30° span each), offering 3–4 general letters. Nakshatra is a finer division of 27 lunar mansions and 108 quarters (Padas), providing the exact primordial sound.',
      },
      {
        q: 'Can I find both modern and traditional Rashi names here?',
        a: 'Yes! Naamakaran provides thousands of curated Sanskrit, Vedic, and contemporary Hindu baby names for all 12 Rashis with English transliterations, Devanagari script, meanings, and global NRI ratings.',
      },
    ],
  },
  hi: {
    h1: 'हिंदू बच्चों का नामकरण कैसे काम करता है? (राशि नाम एवं वैदिक ज्योतिष)',
    h2: 'नामकरण संस्कार और नाम से राशि का महत्व',
    faq: 'अक्सर पूछे जाने वाले प्रश्न (नाम से राशि, नाम के साथ राशिफल एवं राशि नाम)',
    s1Title: 'लिंग चुनें',
    s1Desc: 'शुभ वैदिक राशि नाम खोजने के लिए लड़का, लड़की या उभयलिंगी चुनें।',
    s2Title: 'जन्म तिथि व समय दर्ज करें',
    s2Desc: 'हमारा सिस्टम जन्म तिथि और समय से आपकी चंद्र राशि व नक्षत्र की सटीक गणना करता है।',
    s3Title: 'वैदिक राशि नाम प्राप्त करें',
    s3Desc: 'नाम के साथ राशिफल एवं सटीक नक्षत्र पद के आधार पर शुभ नामाक्षर देखें।',
    p1: 'नामकरण संस्कार (Namkaran Sanskar) सोलह पवित्र हिंदू संस्कारों में से एक है। यह आमतौर पर जन्म के ग्यारहवें दिन किया जाता है, जहाँ बच्चे को उसका शुभ वैदिक राशि नाम दिया जाता है।',
    p2: 'वैदिक ज्योतिष में, ध्वनि में अपार ब्रह्मांडीय शक्ति होती है। राशि और नाम के सामंजस्य से चुना गया नाम जीवन में सकारात्मक ऊर्जा, स्वास्थ्य और समृद्धि लाता है।',
    rashiByNameTitle: 'नाम से राशि जानें (Rashi by Name)',
    rashiByNameDesc: 'क्या आप नाम से राशि (Rashi by Name) जानना चाहते हैं? वैदिक ज्योतिष के अनुसार किसी भी व्यक्ति के नाम का पहला अक्षर (नामाक्षर) 12 में से किसी एक राशि से संबंधित होता है। हमारे टूल से आप नाम के पहले अक्षर या जन्म तिथि से तुरंत सही राशि जान सकते हैं।',
    nameWithRashifalTitle: 'नाम के साथ राशिफल और भविष्यफल (Name with Rashifal)',
    nameWithRashifalDesc: 'नाम के साथ राशिफल का गहरा संबंध होता है। सही राशि और नक्षत्र के अनुसार नाम रखने से बच्चे की कुंडली के ग्रह मजबूत होते हैं, जिससे जीवन में सफलता, सुख और संतुलन प्राप्त होता है।',
    rashiAndNameTitle: 'राशि और नाम का संबंध (Rashi and Name Connection)',
    rashiAndNameDesc: 'राशि और नाम एक-दूसरे के पूरक हैं। राशि से व्यक्ति के स्वभाव और मूल तत्वों का पता चलता है, जबकि शुभ नाम उस ऊर्जा को सही दिशा प्रदान करता है।',
    rashiNameTitle: 'सभी 12 राशियों के अनुसार राशि नाम (Rashi Names)',
    rashiNameDesc: 'मेष, वृषभ, मिथुन, कर्क, सिंह, कन्या, तुला, वृश्चिक, धनु, मकर, कुंभ और मीन — सभी 12 राशियों के लिए लड़कों और लड़कियों के शुभ, आधुनिक और अर्थपूर्ण वैदिक नाम खोजें।',
    faqs: [
      {
        q: 'नाम से राशि कैसे पता करें (How to find Rashi by Name)?',
        a: 'नाम से राशि जानने के लिए नाम के पहले अक्षर को देखा जाता है। उदाहरण के लिए अ, ल, ई से शुरू होने वाले नाम मेष राशि के अंतर्गत आते हैं। सटीक गणना के लिए जन्म तिथि और समय का उपयोग करें।',
      },
      {
        q: 'नाम के साथ राशिफल देखने का क्या महत्व है?',
        a: 'नाम के साथ राशिफल देखने से यह सुनिश्चित होता है कि बच्चे का नाम उसके स्वामी ग्रह और चंद्र राशि के अनुकूल है, जो सकारात्मक जीवन पथ का निर्माण करता है।',
      },
      {
        q: 'राशि और नक्षत्र में क्या अंतर है?',
        a: 'राशि 12 भागों (30° प्रत्येक) में विभाजित है, जबकि नक्षत्र 27 भागों और 108 चरणों (3°20\' प्रत्येक) में। नक्षत्र पद सबसे सटीक नामाक्षर ध्वनि प्रदान करता है।',
      },
      {
        q: 'क्या यहाँ सभी 12 राशियों के आधुनिक राशि नाम उपलब्ध हैं?',
        a: 'हाँ! Naamakaran पर सभी 12 राशियों के लिए हजारों पारंपरिक, वैदिक और आधुनिक हिंदू नाम हिंदी अर्थ, संस्कृत मूल और ग्लोबल रेटिंग के साथ उपलब्ध हैं।',
      },
    ],
  },
  bn: {
    h1: 'শিশুর নামকরণ কীভাবে কাজ করে? (রাশি নাম ও বৈদিক জ্যোতিষ)',
    h2: 'নামকরণ সংস্কার ও নাম অনুসারে রাশি',
    faq: 'সাধারণ প্রশ্ন (নাম অনুসারে রাশি, নাম দিয়ে রাশিফল ও রাশি নাম)',
    s1Title: 'লিঙ্গ নির্বাচন করুন',
    s1Desc: 'ছেলে, মেয়ে বা উভয়ের জন্য শুভ রাশি নাম খুঁজুন।',
    s2Title: 'জন্ম তারিখ ও সময় দিন',
    s2Desc: 'আমাদের বৈদিক ইঞ্জিন সঠিক চন্দ্র রাশি ও নক্ষত্র গণনা করে।',
    s3Title: 'শুভ বৈদিক নাম পান',
    s3Desc: 'নাম দিয়ে রাশিফল ও শুভ নামাক্ষর অনুসারে সুন্দর নাম দেখুন।',
    p1: 'নামকরণ সংস্কার হলো সনাতন ধর্মের ষোলটি পবিত্র সংস্কারের অন্যতম। জন্মের একাদশ দিনে শিশুর রাশি অনুযায়ী শুভ নাম রাখা হয়।',
    p2: 'বৈদিক জ্যোতিষে শব্দের ধ্বনি অত্যন্ত গুরুত্বপূর্ণ। রাশি এবং নাম সমন্বয় শিশুর জীবনে শুভ প্রভাব ফেলে।',
    rashiByNameTitle: 'নাম অনুসারে রাশি জানুন (Rashi by Name)',
    rashiByNameDesc: 'নাম থেকে রাশি জানতে চান? নামের প্রথম অক্ষরের ধ্বনি নির্দেশ করে আপনার রাশি। আমাদের টুলের মাধ্যমে সহজেই নাম অনুসারে রাশি জানুন।',
    nameWithRashifalTitle: 'নাম দিয়ে রাশিফল ও ভাগ্য বিচার (Name with Rashifal)',
    nameWithRashifalDesc: 'নামের সাথে রাশিফল গভীরভাবে যুক্ত। সঠিক রাশি ও নক্ষত্রের নাম শিশুর গ্রহের অবস্থানকে শক্তিশালী করে এবং জীবনে সাফল্য আনে।',
    rashiAndNameTitle: 'রাশি এবং নাম এর সম্পর্ক (Rashi and Name)',
    rashiAndNameDesc: 'রাশি ও নামের সঠিক মেলবন্ধন ব্যক্তিত্ব ও মানসিক বিকাশে ইতিবাচক শক্তি যোগায়।',
    rashiNameTitle: '১২টি রাশির শুভ রাশি নাম (Rashi Names)',
    rashiNameDesc: 'মেষ, বৃষ, মিথুন, কর্কট, সিংহ, কন্যা, তুলা, বৃশ্চিক, ধনু, মকর, কুম্ভ ও মীন — সমস্ত রাশির ছেলে ও মেয়েদের সুন্দর নাম দেখুন।',
    faqs: [
      {
        q: 'নাম থেকে রাশি কীভাবে জানব?',
        a: 'নামের প্রথম অক্ষর দিয়ে রাশি নির্ণয় করা যায়। যেমন অ, ল অক্ষর মেষ রাশির অন্তর্গত। সম্পূর্ণ নির্ভুলতার জন্য জন্ম তারিখ ব্যবহার করুন।',
      },
      {
        q: 'নামের সাথে রাশিফল জানার গুরুত্ব কী?',
        a: 'নামের সাথে রাশিফল জানলে বোঝা যায় নামের ধ্বনি গ্রহাধিপতির সাথে সামঞ্জস্যপূর্ণ কি না, যা শিশুর ভাগ্যকে উন্নত করে।',
      },
      {
        q: 'রাশি এবং নক্ষত্রের মধ্যে পার্থক্য কী?',
        a: 'রাশি হলো ১২টি ভাগ আর নক্ষত্র হলো ২৭টি ক্ষুদ্র ভাগ। নক্ষত্র পদ সবচেয়ে সূক্ষ্ম ও শুভ প্রথম অক্ষর দেয়।',
      },
    ],
  },
  ta: {
    h1: 'இந்து குழந்தை பெயரிடல் எவ்வாறு செயல்படுகிறது? (ராசி பெயர்கள்)',
    h2: 'நாமகரண சம்ஸ்காரம் மற்றும் பெயர் மூலம் ராசி',
    faq: 'அடிக்கடி கேட்கப்படும் கேள்விகள் (பெயர் மூலம் ராசி, பெயருடன் ராசிபலன்)',
    s1Title: 'பாலினம் தேர்வு',
    s1Desc: 'ஆண், பெண் அல்லது இருபாலருக்கும் பொருந்தும் ராசி பெயர்களைத் தேர்ந்தெடுக்கவும்.',
    s2Title: 'பிறந்த தேதி & நேரம்',
    s2Desc: 'எங்கள் அமைப்பு பிறந்த நேரத்தைக் கொண்டு சந்திர ராசியைக் கணக்கிடுகிறது.',
    s3Title: 'வேதப் பெயர்கள்',
    s3Desc: 'துல்லியமான நட்சத்திர பாதம் மற்றும் பெயருடன் ராசிபலன் தகவல்களைப் பெறுங்கள்.',
    p1: 'நாமகரண சம்ஸ்காரம் பதினாறு புனித இந்து சடங்குகளில் ஒன்றாகும். குழந்தையின் நட்சத்திரத்திற்கு ஏற்ப பெயர் வைப்பது நல்வாழ்வை உறுதி செய்யும்.',
    p2: 'வேத மரபில், ஒலிக்கு அபார சக்தி உண்டு. குழந்தையின் ராசி மற்றும் பெயர் இணைந்து நல்வாழ்க்கையை உருவாக்கும்.',
    rashiByNameTitle: 'பெயர் மூலம் ராசி அறிய (Rashi by Name)',
    rashiByNameDesc: 'பெயரின் முதல் எழுத்தை வைத்து பெயர் மூலம் ராசியை சுலபமாக கண்டறியலாம். எங்கள் தளம் துல்லியமான ராசி கண்டறியும் வசதியை வழங்குகிறது.',
    nameWithRashifalTitle: 'பெயருடன் ராசிபலன் மற்றும் பலன்கள் (Name with Rashifal)',
    nameWithRashifalDesc: 'பெயருடன் ராசிபலன் அறிவது குழந்தையின் ஆளுமை, கல்வி, எதிர்காலம் ஆகியவற்றை சிறப்பாக்க உதவும்.',
    rashiAndNameTitle: 'ராசி மற்றும் பெயர் தொடர்பு (Rashi and Name)',
    rashiAndNameDesc: 'ராசியும் பெயரும் சரியான பொருத்தத்தில் அமையும்போது குழந்தையின் நேர்மறை ஆற்றல் பன்மடங்கு அதிகரிக்கிறது.',
    rashiNameTitle: '12 ராசி பெயர்கள் (Rashi Names)',
    rashiNameDesc: 'மேஷம், ரிஷபம், மிதுனம், கடகம், சிம்மம், கன்னி, துலாம், விருச்சிகம், தனுசு, மகரம், கும்பம், மீனம் ஆகிய அனைத்து ராசிகளுக்கான பெயர்கள்.',
    faqs: [
      {
        q: 'பெயர் மூலம் ராசி எப்படி கண்டறிவது?',
        a: 'பெயரின் முதல் எழுத்தின் ஒலியைக் கொண்டு ராசியை அறியலாம். பிறந்த தேதி மற்றும் நேரத்தைப் பயன்படுத்தி மிக துல்லியமாக அறியலாம்.',
      },
      {
        q: 'ராசி மற்றும் நட்சத்திரத்திற்கு என்ன வித்தியாசம்?',
        a: 'ராசி 12 பிரிவுகளாகவும், நட்சத்திரம் 27 பிரிவுகளாகவும் பிரிக்கப்பட்டுள்ளன. நட்சத்திர பாதம் மிகத் துல்லியமான தொடக்க எழுத்தைத் தரும்.',
      },
    ],
  },
  te: {
    h1: 'హిందూ శిశువు నామకరణం ఎలా పనిచేస్తుంది? (రాశి పేర్లు & వేద జ్యోతిష్యం)',
    h2: 'నామకరణ సంస్కారం మరియు పేరు ద్వారా రాశి',
    faq: 'తరచుగా అడిగే ప్రశ్నలు (పేరు ద్వారా రాశి, పేరుతో రాశిఫలాలు & రాశి పేర్లు)',
    s1Title: 'లింగాన్ని ఎంచుకోండి',
    s1Desc: 'అబ్బాయి, అమ్మాయి లేదా ఉభయలింగ రాశి పేర్లను అన్వేషించండి.',
    s2Title: 'పుట్టిన తేదీ నమోదు',
    s2Desc: 'పుట్టిన తేదీ మరియు సమయం ద్వారా ఖచ్చితమైన చంద్ర రాశిని లెక్కిస్తుంది.',
    s3Title: 'వేద పేర్లను పొందండి',
    s3Desc: 'పేరుతో రాశిఫలాలు మరియు ఖచ్చితమైన నక్షత్ర పాదం ఆధారంగా పేర్లను పొందండి.',
    p1: 'నామకరణ సంస్కారం పవిత్రమైన హిందూ సంస్కారాలలో ఒకటి. బిడ్డకు శుభప్రదమైన రాశి పేరు పెట్టడం వల్ల శ్రేయస్సు కలుగుతుంది.',
    p2: 'వేద సంప్రదాయంలో, శబ్దానికి అపారమైన శక్తి ఉంటుంది. రాశి మరియు పేరు సమతుల్యత జీవితంలో విజయాన్ని అందిస్తుంది.',
    rashiByNameTitle: 'పేరు ద్వారా రాశి తెలుసుకోండి (Rashi by Name)',
    rashiByNameDesc: 'మీ పేరులోని మొదటి అక్షరం ఆధారంగా పేరు ద్వారా రాశిని సులభంగా తెలుసుకోవచ్చు. మా ఆన్‌లైన్ టూల్ ద్వారా మీ రాశిని కనుగొనండి.',
    nameWithRashifalTitle: 'పేరుతో రాశిఫలాలు & జ్యోతిష్య విశ్లేషణ (Name with Rashifal)',
    nameWithRashifalDesc: 'పేరుతో రాశిఫలాలు తెలుసుకోవడం ద్వారా బిడ్డ భవిష్యత్తు, అధిపతి గ్రహం మరియు శుభ లక్షణాలను సమన్వయం చేసుకోవచ్చు.',
    rashiAndNameTitle: 'రాశి మరియు పేరు ప్రాముఖ్యత (Rashi and Name)',
    rashiAndNameDesc: 'రాశి మరియు పేరు మధ్య అవినాభావ సంబంధం ఉంది. సరైన రాశి పేరు జీవితంలో సానుకూల ఫలితాలను ఇస్తుంది.',
    rashiNameTitle: '12 రాశుల ప్రకారం రాశి పేర్లు (Rashi Names)',
    rashiNameDesc: 'మేషం, వృషభం, మిథునం, కర్కాటకం, సింహం, కన్య, తుల, వృశ్చికం, ధనుస్సు, మకరం, కుంభం, మీనం రాశుల పిల్లల పేర్ల సమాహారం.',
    faqs: [
      {
        q: 'పేరు ద్వారా రాశి ఎలా తెలుసుకోవాలి?',
        a: 'పేరు మొదటి అక్షరం ద్వారా రాశిని తెలుసుకోవచ్చు. ఉదాహరణకు అ, ల అక్షరాలు మేష రాశికి చెందినవి.',
      },
      {
        q: 'రాశి మరియు నక్షత్రం మధ్య తేడా ఏమిటి?',
        a: 'రాశి 12 భాగాలుగా, నక్షత్రం 27 భాగాలుగా విభజించబడింది. నక్షత్ర పాదం అత్యంత ఖచ్చితమైన ప్రారంభ అక్షరాన్ని అందిస్తుంది.',
      },
    ],
  },
  mr: {
    h1: 'हिंदू नामकरण कसे कार्य करते? (राशीनुसार नावे आणि वैदिक ज्योतिष)',
    h2: 'नामकरण संस्कार आणि नावावरून राशीचे महत्त्व',
    faq: 'वारंवार विचारले जाणारे प्रश्न (नावावरून राशी, नावासह राशीभविष्य व राशी नाव)',
    s1Title: 'लिंग निवडा',
    s1Desc: 'मुलगा, मुलगी किंवा युनिसेक्स शुभ राशी नावे शोधण्यासाठी निवडा.',
    s2Title: 'जन्मतारीख व वेळ टाका',
    s2Desc: 'आमची प्रणाली जन्मतारखेवरून चंद्र राशी आणि नक्षत्र अचूक मोजते.',
    s3Title: 'वैदिक नावे मिळवा',
    s3Desc: 'नावासह राशीभविष्य आणि अचूक नक्षत्र चरणानुसार नावे शोधा.',
    p1: 'नामकरण संस्कार हा सोळा पवित्र हिंदू संस्कारांपैकी एक आहे. जन्म राशीनुसार बाळाचे नाव ठेवल्याने जीवनात सुख-समृद्धी येते.',
    p2: 'वैदिक परंपरेत ध्वनीला प्रचंड शक्ती असते. राशी आणि नाव यांच्या सुसंवादामुळे मुलाच्या आयुष्यात सकारात्मक ऊर्जा निर्माण होते.',
    rashiByNameTitle: 'नावावरून राशी शोधा (Rashi by Name)',
    rashiByNameDesc: 'नावावरून राशी (Rashi by Name) शोधत आहात? नावाच्या पहिल्या अक्षरावरून १२ पैकी कोणती राशी आहे हे लगेच जाणून घ्या.',
    nameWithRashifalTitle: 'नावासह राशीभविष्य आणि फलकथन (Name with Rashifal)',
    nameWithRashifalDesc: 'नावासह राशीभविष्य जाणून घेतल्यास राशी स्वामी ग्रह आणि भाग्यांकानुसार योग्य नाव निवडणे सोपे होते.',
    rashiAndNameTitle: 'राशी आणि नाव यांचा संबंध (Rashi and Name)',
    rashiAndNameDesc: 'राशी आणि नाव एकमेकांशी जोडलेले आहेत. योग्य अक्षरावरून ठेवलेले नाव मुलाच्या प्रगतीसाठी फायदेशीर ठरते.',
    rashiNameTitle: 'सर्व १२ राशींची राशी नावे (Rashi Names)',
    rashiNameDesc: 'मेष, वृषभ, मिथुन, कर्क, सिंह, कन्या, तूळ, वृश्चिक, धनु, मकर, कुंभ आणि मीन या सर्व राशींसाठी अर्थपूर्ण नावे.',
    faqs: [
      {
        q: 'नावावरून राशी कशी ओळखावी?',
        a: 'नावाच्या पहिल्या अक्षरावरून राशी ठरवली जाते. जसे अ, ल, ई अक्षरे मेष राशीची आहेत.',
      },
      {
        q: 'राशी आणि नक्षत्रात काय फरक आहे?',
        a: 'राशी १२ भागांमध्ये आणि नक्षत्र २७ भागांमध्ये विभागलेले असते.',
      },
    ],
  },
  gu: {
    h1: 'હિન્દુ નામકરણ કેવી રીતે કાર્ય કરે છે? (રાશિ મુજબ નામ અને જ્યોતિષ)',
    h2: 'નામકરણ સંસ્કાર અને નામ પરથી રાશિ',
    faq: 'વારંવાર પૂછાતા પ્રશ્નો (નામ પરથી રાશિ, નામ સાથે રાશિફળ)',
    s1Title: 'જાતિ પસંદ કરો',
    s1Desc: 'છોકરો, છોકરી અથવા યુનિસેક્સ રાશિ મુજબ નામ શોધો.',
    s2Title: 'જન્મ તારીખ અને સમય',
    s2Desc: 'અમારું સિસ્ટમ જન્મ તારીખ પરથી ચંદ્ર રાશિની ગણતરી કરે છે.',
    s3Title: 'વૈદિક રાશિ નામ',
    s3Desc: 'નામ સાથે રાશિફળ અને સચોટ નક્ષત્ર ચરણ પરથી નામ મેળવો.',
    p1: 'નામકરણ સંસ્કાર સોળ સંસ્કારોમાંથી એક પવિત્ર સંસ્કાર છે. રાશિ પ્રમાણે નામ રાખવું અતિ શુભ માનવામાં આવે છે.',
    p2: 'ધ્વનિમાં અદભુત શક્તિ હોય છે. રાશિ અને નામ ના સંગમથી જીવનમાં સકારાત્મક ઉર્જા આવે છે.',
    rashiByNameTitle: 'નામ પરથી રાશિ જાણો (Rashi by Name)',
    rashiByNameDesc: 'નામના પ્રથમ અક્ષર પરથી તમારી રાશિ સરળતાથી જાણી શકાય છે. નામ પરથી રાશિ શોધવાનું આ શ્રેષ્ઠ માધ્યમ છે.',
    nameWithRashifalTitle: 'નામ સાથે રાશિફળ અને ભવિષ્યફળ (Name with Rashifal)',
    nameWithRashifalDesc: 'નામ સાથે રાશિફળ જોવાથી બાળકના ગ્રહો અનુકૂળ બને છે અને જીવનમાં પ્રગતિ થાય છે.',
    rashiAndNameTitle: 'રાશિ અને નામ નો સંબંધ (Rashi and Name)',
    rashiAndNameDesc: 'રાશિ અને નામનો મેળ બાળકના વ્યક્તિત્વને આકાર આપે છે.',
    rashiNameTitle: 'બધી ૧૨ રાશિ મુજબ રાશિ નામ (Rashi Names)',
    rashiNameDesc: 'મેષ, વૃષભ, મિથુન, કર્ક, સિંહ, કન્યા, તુલા, વૃશ્ચિક, ધન, મકર, કુંભ અને મીન રાશિના સુંદર નામો.',
    faqs: [
      {
        q: 'નામ પરથી રાશિ કેવી રીતે જાણી શકાય?',
        a: 'નામના પહેલા અક્ષરથી રાશિ જાણી શકાય છે. જેમ કે અ, લ, ઈ અક્ષર મેષ રાશિના છે.',
      },
      {
        q: 'રાશિ અને નક્ષત્રમાં શું તફાવત છે?',
        a: 'રાશિ ૧૨ વિભાગોમાં અને નક્ષત્ર ૨૭ વિભાગોમાં વહેંચાયેલા છે.',
      },
    ],
  },
  kn: {
    h1: 'ಹಿಂದೂ ನಾಮಕರಣ ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ? (ರಾಶಿ ಹೆಸರುಗಳು)',
    h2: 'ನಾಮಕರಣ ಸಂಸ್ಕಾರ ಮತ್ತು ಹೆಸರಿನಿಂದ ರಾಶಿ',
    faq: 'ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು (ಹೆಸರಿನಿಂದ ರಾಶಿ, ಹೆಸರಿನೊಂದಿಗೆ ರಾಶಿಫಲ)',
    s1Title: 'ಲಿಂಗ ಆಯ್ಕೆಮಾಡಿ',
    s1Desc: 'ಗಂಡು, ಹೆಣ್ಣು ಅಥವಾ ಯುನಿಸೆಕ್ಸ್ ರಾಶಿ ಹೆಸರುಗಳನ್ನು ಹುಡುಕಿ.',
    s2Title: 'ಹುಟ್ಟಿದ ದಿನಾಂಕ ಮತ್ತು ಸಮಯ',
    s2Desc: 'ಹುಟ್ಟಿದ ದಿನಾಂಕದಿಂದ ನಿಖರವಾದ ಚಂದ್ರ ರಾಶಿಯನ್ನು ಲೆಕ್ಕಾಚಾರ ಮಾಡುತ್ತದೆ.',
    s3Title: 'ವೈದಿಕ ರಾಶಿ ಹೆಸರುಗಳು',
    s3Desc: 'ಹೆಸರಿನೊಂದಿಗೆ ರಾಶಿಫಲ ಮತ್ತು ನಕ್ಷತ್ರ ಪಾದದ ಪ್ರಕಾರ ಹೆಸರುಗಳನ್ನು ಪಡೆಯಿರಿ.',
    p1: 'ನಾಮಕರಣ ಸಂಸ್ಕಾರವು ಹದಿನಾರು ಪವಿತ್ರ ಹಿಂದೂ ಸಂಸ್ಕಾರಗಳಲ್ಲಿ ಒಂದಾಗಿದೆ. ರಾಶಿಗೆ ಅನುಗುಣವಾಗಿ ಹೆಸರಿಡುವುದು ಶುಭಕರ.',
    p2: 'ಧ್ವನಿಯಲ್ಲಿ ಅಪಾರ ಶಕ್ತಿಯಿದೆ. ರಾಶಿ ಮತ್ತು ಹೆಸರು ಹೊಂದಾಣಿಕೆಯು ಮಗುವಿನ ಭವಿಷ್ಯವನ್ನು ಉಜ್ವಲಗೊಳಿಸುತ್ತದೆ.',
    rashiByNameTitle: 'ಹೆಸರಿನಿಂದ ರಾಶಿ ತಿಳಿಯಿರಿ (Rashi by Name)',
    rashiByNameDesc: 'ಹೆಸರಿನ ಮೊದಲ ಅಕ್ಷರದಿಂದ ನಿಮ್ಮ ರಾಶಿಯನ್ನು ಸುಲಭವಾಗಿ ಕಂಡುಕೊಳ್ಳಬಹುದು.',
    nameWithRashifalTitle: 'ಹೆಸರಿನೊಂದಿಗೆ ರಾಶಿಫಲ (Name with Rashifal)',
    nameWithRashifalDesc: 'ಹೆಸರಿನೊಂದಿಗೆ ರಾಶಿಫಲ ನೋಡುವುದರಿಂದ ಮಗುವಿನ ಗ್ರಹಗಳ ಅನುಕೂಲತೆ ಹೆಚ್ಚಾಗುತ್ತದೆ.',
    rashiAndNameTitle: 'ರಾಶಿ ಮತ್ತು ಹೆಸರು ಸಂಬಂಧ (Rashi and Name)',
    rashiAndNameDesc: 'ರಾಶಿ ಮತ್ತು ಹೆಸರು ಒಂದಕ್ಕೊಂದು ಪೂರಕವಾಗಿವೆ.',
    rashiNameTitle: '12 ರಾಶಿಗಳ ರಾಶಿ ಹೆಸರುಗಳು (Rashi Names)',
    rashiNameDesc: 'ಮೇಷ, ವೃಷಭ, ಮಿಥುನ, ಕರ್ಕಾಟಕ, ಸಿಂಹ, ಕನ್ಯಾ, ತುಲಾ, ವೃಶ್ಚಿಕ, ಧನು, ಮಕರ, ಕುಂಭ, ಮೀನ ರಾಶಿಗಳ ಹೆಸರುಗಳು.',
    faqs: [
      {
        q: 'ಹೆಸರಿನಿಂದ ರಾಶಿ ತಿಳಿಯುವುದು ಹೇಗೆ?',
        a: 'ಹೆಸರಿನ ಮೊದಲ ಅಕ್ಷರದಿಂದ ರಾಶಿಯನ್ನು ಗುರುತಿಸಬಹುದು.',
      },
    ],
  },
  ml: {
    h1: 'ഹിന്ദു നാമകരണം എങ്ങനെ പ്രവർത്തിക്കുന്നു? (രാശി പേരുകൾ)',
    h2: 'നാമകരണ സംസ്കാരവും പേര് പ്രകാരം രാശിയും',
    faq: 'പതിവ് ചോദ്യങ്ങൾ (പേര് പ്രകാരം രാശി, പേര് വെച്ച് രാശിഫലം)',
    s1Title: 'ലിംഗം തിരഞ്ഞെടുക്കുക',
    s1Desc: 'ആൺകുട്ടി, പെൺകുട്ടി രാശി പേരുകൾ കണ്ടെത്തുക.',
    s2Title: 'ജനന തീയതി നൽകുക',
    s2Desc: 'ജനന തീയതിയിൽ നിന്ന് ചന്ദ്ര രാശി കൃത്യമായി കണക്കാക്കുന്നു.',
    s3Title: 'വേദ രാശി പേരുകൾ',
    s3Desc: 'പേര് വെച്ച് രാശിഫലം വിവരങ്ങളും ശുഭ അക്ഷരങ്ങളും നേടുക.',
    p1: 'നാമകരണ സംസ്കാരം ഹിന്ദു പാരമ്പര്യത്തിലെ പ്രധാന ചടങ്ങാണ്. രാശി അനുസരിച്ചുള്ള പേര് ശുഭകരമാണ്.',
    p2: 'ശബ്ദത്തിന് വലിയ ഊർജ്ജമുണ്ട്. രാശിയും പേരും ഒത്തുപോകുമ്പോൾ ശുഭഫലങ്ങൾ ഉണ്ടാകുന്നു.',
    rashiByNameTitle: 'പേര് പ്രകാരം രാശി അറിയുക (Rashi by Name)',
    rashiByNameDesc: 'പേരിന്റെ ആദ്യ അക്ഷരം ഉപയോഗിച്ച് പേര് പ്രകാരം രാശി എളുപ്പത്തിൽ കണ്ടെത്താം.',
    nameWithRashifalTitle: 'പേര് വെച്ച് രാശിഫലം (Name with Rashifal)',
    nameWithRashifalDesc: 'പേര് വെച്ച് രാശിഫലം മനസിലാക്കുന്നത് കുഞ്ഞിന്റെ ഭാവിയെ ശോഭനമാക്കാൻ സഹായിക്കുന്നു.',
    rashiAndNameTitle: 'രാശിയും പേരും തമ്മിലുള്ള ബന്ധം (Rashi and Name)',
    rashiAndNameDesc: 'രാശിയും പേരും കൃത്യമായി ചേരുമ്പോൾ കുഞ്ഞിന് പോസിറ്റീവ് എനർജി ലഭിക്കുന്നു.',
    rashiNameTitle: '12 രാശികളിലെ രാശി പേരുകൾ (Rashi Names)',
    rashiNameDesc: 'മേടം, ഇടവം, മിഥുനം, കർക്കിടകം, ചിങ്ങം, കന്നി, തുലാം, വൃശ്ചികം, ധനു, മകരം, കുംഭം, മീനം രാശി പേരുകൾ.',
    faqs: [
      {
        q: 'പേര് പ്രകാരം രാശി എങ്ങനെ കണ്ടെത്താം?',
        a: 'പേരിന്റെ ആദ്യ അക്ഷരം നോക്കി രാശി കണ്ടെത്താം.',
      },
    ],
  },
  pa: {
    h1: 'ਹਿੰਦੂ ਨਾਮਕਰਨ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ? (ਰਾਸ਼ੀ ਨਾਮ ਅਤੇ ਜੋਤਿਸ਼)',
    h2: 'ਨਾਮਕਰਨ ਸੰਸਕਾਰ ਅਤੇ ਨਾਮ ਤੋਂ ਰਾਸ਼ੀ',
    faq: 'ਅਕਸਰ ਪੁੱਛੇ ਜਾਣ ਵਾਲੇ ਸਵਾਲ (ਨਾਮ ਤੋਂ ਰਾਸ਼ੀ, ਨਾਮ ਦੇ ਨਾਲ ਰਾਸ਼ੀਫਲ)',
    s1Title: 'ਲਿੰਗ ਚੁਣੋ',
    s1Desc: 'ਲੜਕਾ, ਲੜਕੀ ਲਈ ਸ਼ੁਭ ਰਾਸ਼ੀ ਨਾਮ ਖੋਜੋ।',
    s2Title: 'ਜਨਮ ਮਿਤੀ ਤੇ ਸਮਾਂ',
    s2Desc: 'ਸਾਡਾ ਸਿਸਟਮ ਜਨਮ ਮਿਤੀ ਤੋਂ ਚੰਦਰ ਰਾਸ਼ੀ ਦੀ ਗਣਨਾ ਕਰਦਾ ਹੈ।',
    s3Title: 'ਵੈਦਿਕ ਰਾਸ਼ੀ ਨਾਮ',
    s3Desc: 'ਨਾਮ ਦੇ ਨਾਲ ਰਾਸ਼ੀਫਲ ਅਤੇ ਸ਼ੁਭ ਨਾਮਾਕਸ਼ਰ ਜਾਣੋ।',
    p1: 'ਨਾਮਕਰਨ ਸੰਸਕਾਰ ਸੋਲਾਂ ਪਵਿੱਤਰ ਸੰਸਕਾਰਾਂ ਵਿੱਚੋਂ ਇੱਕ ਹੈ। ਰਾਸ਼ੀ ਅਨੁਸਾਰ ਨਾਮ ਰੱਖਣਾ ਸ਼ੁਭ ਮੰਨਿਆ ਜਾਂਦਾ ਹੈ।',
    p2: 'ਧੁਨੀ ਵਿੱਚ ਅਥਾਹ ਸ਼ਕਤੀ ਹੁੰਦੀ ਹੈ। ਰਾਸ਼ੀ ਅਤੇ ਨਾਮ ਦਾ ਸੁਮੇਲ ਜੀਵਨ ਵਿੱਚ ਸੁੱਖ-ਸ਼ਾਂਤੀ ਲਿਆਉਂਦਾ ਹੈ।',
    rashiByNameTitle: 'ਨਾਮ ਤੋਂ ਰਾਸ਼ੀ ਜਾਣੋ (Rashi by Name)',
    rashiByNameDesc: 'ਨਾਮ ਦੇ ਪਹਿਲੇ ਅੱਖਰ ਤੋਂ ਆਪਣੀ ਰਾਸ਼ੀ ਦੀ ਆਸਾਨੀ ਨਾਲ ਪਛਾਣ ਕਰੋ।',
    nameWithRashifalTitle: 'ਨਾਮ ਦੇ ਨਾਲ ਰਾਸ਼ੀਫਲ (Name with Rashifal)',
    nameWithRashifalDesc: 'ਨਾਮ ਦੇ ਨਾਲ ਰਾਸ਼ੀਫਲ ਜਾਣ ਕੇ ਬੱਚੇ ਦਾ ਭਵਿੱਖ ਸੰਵਾਰਿਆ ਜਾ ਸਕਦਾ ਹੈ।',
    rashiAndNameTitle: 'ਰਾਸ਼ੀ ਅਤੇ ਨਾਮ ਦਾ ਸੰਬੰਧ (Rashi and Name)',
    rashiAndNameDesc: 'ਰਾਸ਼ੀ ਅਤੇ ਨਾਮ ਦਾ ਸਹੀ ਮੇਲ ਜੀਵਨ ਵਿੱਚ ਸਫਲਤਾ ਦਿੰਦਾ ਹੈ।',
    rashiNameTitle: 'ਸਾਰੀਆਂ 12 ਰਾਸ਼ੀਆਂ ਦੇ ਰਾਸ਼ੀ ਨਾਮ (Rashi Names)',
    rashiNameDesc: 'ਮੇਖ, ਬ੍ਰਿਖ, ਮਿਥੁਨ, ਕਰਕ, ਸਿੰਘ, ਕੰਨਿਆ, ਤੁਲਾ, ਬ੍ਰਿਸ਼ਚਕ, ਧਨੁ, ਮਕਰ, ਕੁੰਭ ਅਤੇ ਮੀਨ ਰਾਸ਼ੀ ਨਾਮ।',
    faqs: [
      {
        q: 'ਨਾਮ ਤੋਂ ਰਾਸ਼ੀ ਕਿਵੇਂ ਪਤਾ ਕਰੀਏ?',
        a: 'ਨਾਮ ਦੇ ਪਹਿਲੇ ਅੱਖਰ ਤੋਂ ਰਾਸ਼ੀ ਜਾਣੀ ਜਾ ਸਕਦੀ ਹੈ।',
      },
    ],
  },
};

export default function SeoContent() {
  const { language } = useAppContext();
  const t = SEO_LANGS[language] || SEO_LANGS.en;

  return (
    <section className="seo-section">
      <div className="seo-container">
        {/* Main H1 */}
        <h2 className="text-2xl md:text-3xl font-extrabold text-[#cc5200] mb-6 pb-3 border-b-2 border-orange-200">
          {t.h1}
        </h2>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {[
            { num: '1', title: t.s1Title, desc: t.s1Desc },
            { num: '2', title: t.s2Title, desc: t.s2Desc },
            { num: '3', title: t.s3Title, desc: t.s3Desc },
          ].map((s) => (
            <div key={s.num} className="bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100 rounded-xl p-5 text-center">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-[#ff9933] to-[#ff5e00] text-white font-extrabold text-lg mb-3">
                {s.num}
              </div>
              <h3 className="font-extrabold text-[#cc5200] mb-2">{s.title}</h3>
              <p className="text-sm text-gray-600">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* What is Namkaran & Rashi */}
        <h2 className="text-2xl font-extrabold text-[#cc5200] mb-4 pb-3 border-b-2 border-orange-200">
          {t.h2}
        </h2>
        <p className="text-base text-[#4a2600] leading-relaxed mb-4">{t.p1}</p>
        <p className="text-base text-[#4a2600] leading-relaxed mb-8">{t.p2}</p>

        {/* Target Keyword Showcase Cards (rashi by name, name with rashifal, rashi and name, rashi name) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {/* Card 1: Rashi by Name */}
          <div className="card p-6 bg-white/90 border border-orange-200 rounded-2xl shadow-xs" style={{ animation: 'none' }}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">🔭</span>
              <h3 className="text-xl font-extrabold text-[#cc5200]">{t.rashiByNameTitle}</h3>
            </div>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-4">{t.rashiByNameDesc}</p>
            <Link
              href={`/${language}/name-starting-letter-by-dob-time`}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#ff5e00] hover:underline"
            >
              <span>{language === 'hi' ? 'नाम से राशि कैलकुलेटर चलाएं' : 'Calculate Rashi by Name & DOB'}</span>
              <span>→</span>
            </Link>
          </div>

          {/* Card 2: Name with Rashifal */}
          <div className="card p-6 bg-white/90 border border-orange-200 rounded-2xl shadow-xs" style={{ animation: 'none' }}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">✨</span>
              <h3 className="text-xl font-extrabold text-[#cc5200]">{t.nameWithRashifalTitle}</h3>
            </div>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-4">{t.nameWithRashifalDesc}</p>
            <Link
              href={`/${language}/kundli`}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#ff5e00] hover:underline"
            >
              <span>{language === 'hi' ? 'नाम के साथ मुफ्त जन्म कुंडली देखें' : 'View Name with Kundli & Rashifal'}</span>
              <span>→</span>
            </Link>
          </div>

          {/* Card 3: Rashi and Name */}
          <div className="card p-6 bg-white/90 border border-orange-200 rounded-2xl shadow-xs" style={{ animation: 'none' }}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">🕉️</span>
              <h3 className="text-xl font-extrabold text-[#cc5200]">{t.rashiAndNameTitle}</h3>
            </div>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-4">{t.rashiAndNameDesc}</p>
            <Link
              href={`/${language}/rashi`}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#ff5e00] hover:underline"
            >
              <span>{language === 'hi' ? 'राशि और नाम मार्गदर्शिका पढ़ें' : 'Explore Rashi & Name Guide'}</span>
              <span>→</span>
            </Link>
          </div>

          {/* Card 4: Rashi Name */}
          <div className="card p-6 bg-white/90 border border-orange-200 rounded-2xl shadow-xs" style={{ animation: 'none' }}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">📖</span>
              <h3 className="text-xl font-extrabold text-[#cc5200]">{t.rashiNameTitle}</h3>
            </div>
            <p className="text-sm text-[#4a2600] leading-relaxed mb-4">{t.rashiNameDesc}</p>
            <Link
              href={`/${language}/rashi`}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#ff5e00] hover:underline"
            >
              <span>{language === 'hi' ? 'सभी १२ राशि नाम ब्राउज़ करें' : 'Browse All 12 Rashi Names'}</span>
              <span>→</span>
            </Link>
          </div>
        </div>

        {/* FAQ Section */}
        <h2 className="text-2xl font-extrabold text-[#cc5200] mb-4 pb-3 border-b-2 border-orange-200">
          {t.faq}
        </h2>
        {t.faqs.map((item, i) => (
          <details key={i} className="border-b border-orange-100 py-4 cursor-pointer group">
            <summary className="font-bold text-[#3d0c02] text-base flex justify-between items-center list-none">
              {item.q}
              <span className="text-[#ff9933] text-xl ml-4 group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="text-[#4a2600] text-sm leading-relaxed mt-3">{item.a}</p>
          </details>
        ))}

        {/* Full Footer Nav */}
        <div className="mt-10 pt-8 border-t border-gray-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div>
              <h4 className="font-extrabold text-[#cc5200] text-sm uppercase tracking-wide mb-3">Explore</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href={`/${language}`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">Home</Link></li>
                <li><Link href={`/${language}/rashi`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">Browse Rashi Names</Link></li>
                <li><Link href={`/${language}/name-starting-letter-by-dob-time`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">Rashi by Name & DOB</Link></li>
                <li><Link href={`/${language}/kundli`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">Name with Rashifal & Kundli</Link></li>
                <li><Link href={`/${language}/blog`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">Vedic Blog</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-extrabold text-[#cc5200] text-sm uppercase tracking-wide mb-3">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href={`/${language}/about`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">About</Link></li>
                <li><Link href={`/${language}/contact`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">Contact</Link></li>
                <li><Link href={`/${language}/privacy`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">Privacy Policy</Link></li>
                <li><Link href={`/${language}/editorial-policy`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">Editorial Policy</Link></li>
                <li><Link href={`/${language}/terms`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">Terms &amp; Conditions</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-extrabold text-[#cc5200] text-sm uppercase tracking-wide mb-3">Popular Rashis</h4>
              <ul className="space-y-1.5 text-xs">
                <li><Link href={`/${language}/rashi/mesha`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">♈ Mesha (Aries) Names</Link></li>
                <li><Link href={`/${language}/rashi/vrishabha`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">♉ Vrishabha (Taurus) Names</Link></li>
                <li><Link href={`/${language}/rashi/mithuna`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">♊ Mithuna (Gemini) Names</Link></li>
                <li><Link href={`/${language}/rashi/karka`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">♋ Karka (Cancer) Names</Link></li>
                <li><Link href={`/${language}/rashi/simha`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">♌ Simha (Leo) Names</Link></li>
                <li><Link href={`/${language}/rashi/kanya`} className="text-[#5a2200] hover:text-[#ff9933] no-underline">♍ Kanya (Virgo) Names</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-extrabold text-[#cc5200] text-sm uppercase tracking-wide mb-3">Office Location</h4>
              <p className="text-xs text-[#5a2200] leading-relaxed mb-2">
                Palm Road, Shipra Suncity, Indirapuram, Ghaziabad, UP 201014, India
              </p>
              <a
                href="https://share.google/k0FKbGEEcQ2evO3dx"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#ff5e00] hover:underline inline-flex items-center gap-1"
              >
                <span>📍 View on Google Maps</span>
                <span>↗</span>
              </a>
            </div>
          </div>
          <div className="text-center text-xs text-gray-400 pt-4 border-t border-gray-100">
            <p className="mb-1">
              <Link href={`/${language}`} className="font-extrabold text-[#cc5200] no-underline">Naamakaran.com</Link> — Rashi by Name, Name with Rashifal & Vedic Baby Names
            </p>
            <p>© {new Date().getFullYear()} Naamakaran. All rights reserved.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
