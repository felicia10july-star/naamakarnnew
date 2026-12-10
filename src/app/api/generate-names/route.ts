import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// Rich prefix/suffix dictionary to dynamically generate unlimited unique baby names on fallback
interface RashiAstroSetup {
  boyPrefixes: string[];
  girlPrefixes: string[];
  boySuffixes: string[];
  girlSuffixes: string[];
  meanings: string[];
  syllables: string;
}

const ASTRO_NAMING_DB: Record<string, RashiAstroSetup> = {
  mesha: {
    boyPrefixes: ["Aar", "Abhi", "Adit", "Amit", "Anik", "Avan", "Lalit", "Laksh", "Lokesh", "Ish", "Inder", "Esh"],
    girlPrefixes: ["Aara", "Anan", "Avan", "Lali", "Lish", "Ish", "Indu", "Esh", "Eka"],
    boySuffixes: ["av", "an", "ay", "esh", "endra", "it", "ish", "as", "al"],
    girlSuffixes: ["a", "ika", "ita", "ini", "a", "ya", "a", "i", "isha"],
    meanings: ["Peaceful and wise", "Lord Shiva, ruling power", "Sun god, light bearer", "Fearless, brave protector", "Goddess of wealth, Lakshmi", "Unity, harmony, singleness", "Aim, target, goal", "First ray of winter sun", "Matchless, unique, peerless"],
    syllables: "A, L, E, I"
  },
  vrishabha: {
    boyPrefixes: ["Bhav", "Bhup", "Vih", "Vats", "Var", "Vir", "Udt", "Utk", "Um"],
    girlPrefixes: ["Bhavya", "Vaid", "Varu", "Urvi", "Unna", "Ujwa", "Bini"],
    boySuffixes: ["in", "al", "an", "aj", "am", "esh", "endra", "it"],
    girlSuffixes: ["ika", "i", "ita", "a", "ehi", "ati", "a"],
    meanings: ["Grand, splendid, beautiful", "Dawn, morning, new beginning", "Earth, base, mother goddess", "Modest, humble, polite", "Progress, development, rise", "Affectionate, loving, dear", "Bright, lustrous, flaming"],
    syllables: "B, V, U"
  },
  mithuna: {
    boyPrefixes: ["Kab", "Kav", "Kar", "Che", "Chir", "Gir", "Kam", "Kish"],
    girlPrefixes: ["Kavy", "Krit", "Chha", "Char", "Giti", "Kish", "Komal"],
    boySuffixes: ["ir", "an", "ag", "esh", "al", "endra", "it"],
    girlSuffixes: ["a", "ika", "i", "a", "ita", "ya", "i"],
    meanings: ["Great, famous saint", "Poetry, beautiful poem", "Reflection, shadow, image", "Agreeable, beautiful, sweet", "Conscious, life, spirit", "Lamp, source of light", "Lord of mountain, Shiva"],
    syllables: "K, Ch, Gh"
  },
  karka: {
    boyPrefixes: ["Dev", "Dak", "Har", "Hem", "Div", "Deep", "Dharm"],
    girlPrefixes: ["Divy", "Deep", "Harsh", "Hem", "Dhiy", "Hars"],
    boySuffixes: ["ash", "an", "esh", "al", "endra", "it", "aksh"],
    girlSuffixes: ["a", "ika", "ini", "a", "ya", "i", "isha"],
    meanings: ["Divine light, pure", "Joy, delight, happiness", "Capable, strong ruler", "Lamp, source of brightness", "Golden, beautiful goddess Lakshmi", "Divine protector, guardian of faith"],
    syllables: "D, H"
  },
  simha: {
    boyPrefixes: ["Man", "Mad", "Tar", "Tush", "Mith", "Tej", "Mrid"],
    girlPrefixes: ["Meer", "Mit", "Tany", "Tris", "Mrid", "Tanu", "Mina"],
    boySuffixes: ["av", "an", "ar", "esh", "al", "endra", "it"],
    girlSuffixes: ["a", "ika", "a", "i", "ya", "isha"],
    meanings: ["Human, youth, thoughtful", "Lord Krishna, sweet as honey", "Young, youth, tender", "Snow, morning mist", "Friendly, relationship, companion", "Thirst, wish, noble desire"],
    syllables: "M, T"
  },
  kanya: {
    boyPrefixes: ["Pran", "Piy", "Tej", "Tan", "Par", "Prak", "Pun"],
    girlPrefixes: ["Priy", "Pris", "Tanu", "Trup", "Poo", "Parn", "Prer"],
    boySuffixes: ["av", "ush", "as", "ay", "esh", "al", "it"],
    girlSuffixes: ["a", "ika", "i", "ti", "a", "ya", "isha"],
    meanings: ["Sacred syllable OM, cosmic sound", "Beloved, dear one", "Satisfied, content, peaceful", "Sharpness, brightness, energy", "Beloved, God's gift", "Amrit, nectar, sweet water"],
    syllables: "P, Th"
  },
  tula: {
    boyPrefixes: ["Roh", "Rish", "Tap", "Tar", "Raj", "Ram", "Rup"],
    girlPrefixes: ["Riy", "Ruch", "Tar", "Tany", "Rupa", "Ridh", "Rash"],
    boySuffixes: ["an", "abh", "an", "esh", "al", "endra", "it"],
    girlSuffixes: ["a", "ika", "i", "ya", "a", "ti", "a"],
    meanings: ["Ascending, rising, mountain", "Singer, graceful, wealth", "Sun, summer season, heat", "Star, cosmic guide, light", "Superior, morality, note", "Beautiful, shining, desirable"],
    syllables: "R, T"
  },
  vrishchika: {
    boyPrefixes: ["Nam", "Nikh", "Yash", "Yuv", "Nir", "Nav", "Yug"],
    girlPrefixes: ["Neh", "Nish", "Yam", "Yash", "Nirm", "Navya", "Yuti"],
    boySuffixes: ["an", "il", "esh", "al", "endra", "it", "raj"],
    girlSuffixes: ["a", "ika", "i", "ini", "a", "ya", "i"],
    meanings: ["Salutation, bowing in respect", "Love, rain, affection", "Fame, glory, victory", "Night, dark beauty, peace", "Whole, complete, universal", "New, modern, fresh beginning"],
    syllables: "N, Y"
  },
  dhanu: {
    boyPrefixes: ["Bhav", "Dhan", "Phal", "Bhas", "Dhru", "Phan"],
    girlPrefixes: ["Bhum", "Dhar", "Pran", "Bhav", "Dhru", "Phal"],
    boySuffixes: ["esh", "al", "an", "aj", "am", "it", "uv"],
    girlSuffixes: ["ika", "a", "ati", "a", "ya", "i"],
    meanings: ["Lord of world, Shiva", "Earth, base, mother goddess", "Bow, cosmic weapon, focus", "Earth, flow, constant stream", "Spring season, red dye, beauty", "Salutation, prayer, devotion"],
    syllables: "Bh, Dh, Ph"
  },
  makara: {
    boyPrefixes: ["Jai", "Jat", "Jas", "Jig", "Khush", "Kush", "Khem", "Jag", "Kshir", "Jiv"],
    girlPrefixes: ["Jyo", "Jaya", "Janv", "Jiy", "Khush", "Krip", "Jagr", "Kshi", "Jasm"],
    boySuffixes: ["dev", "in", "want", "ar", "al", "endra", "it", "dish", "aj", "itesh"],
    girlSuffixes: ["ti", "a", "vi", "a", "i", "a", "uti", "pra", "in"],
    meanings: ["God of victory, triumphant", "Flame, divine light, brightness", "Clever, expert, prosperous", "Happiness, joy, delight", "Lord Shiva, disciplined ascetic", "Victorious, Durga Goddess", "Lord of welfare, protector", "Fame, good reputation", "Heart, courage, spirit", "River Ganga, daughter of Yaksha", "Water, source of life", "Moon, born of milk ocean", "Grace, compassion, blessing", "Hero of fame, victorious warrior"],
    syllables: "Kh, J"
  },
  kumbha: {
    boyPrefixes: ["Gaur", "Gir", "Sau", "Shiv", "Gop", "Shas", "Shy"],
    girlPrefixes: ["Gar", "Gaur", "Shre", "Shiv", "Gop", "Shal", "Shy"],
    boySuffixes: ["av", "ish", "abh", "an", "al", "endra", "it"],
    girlSuffixes: ["ima", "i", "ya", "a", "ita", "i", "a"],
    meanings: ["Honor, pride, respect", "Warmth, dignity, honor", "Fragrance, scent, pleasant", "Auspicious, goddess Lakshmi", "God of mountain, Shiva", "Fair skin, Parvati Goddess"],
    syllables: "G, S, Sh"
  },
  meena: {
    boyPrefixes: ["Dev", "Chi", "Ziy", "Tej", "Dar", "Deep", "Dha"],
    girlPrefixes: ["Dish", "Cha", "Zoy", "Tan", "Dar", "Dee", "Dha"],
    boySuffixes: ["ansh", "ayu", "an", "esh", "al", "endra", "it"],
    girlSuffixes: ["a", "ulata", "a", "i", "a", "ya", "i"],
    meanings: ["Part of God, divine soul", "Direction, focus, path", "Long life, immortal", "Beautiful creeper, grace", "Elegance, ornament, helper", "Alive, loving, caring"],
    syllables: "D, Ch, Z, Th"
  }
};

// Devanagari transliterator helper for fallback names
const TRANSLIT_MAP: Record<string, string> = {
  "Aarav": "आरव", "Ananya": "अनन्या", "Ishaan": "ईशान", "Ekta": "एकता", "Lalit": "ललित", "Lisha": "लिषा", "Aaditya": "आदित्य", "Avani": "अवनी", "Abhay": "अभय", "Alka": "अलका",
  "Vihaan": "विहान", "Bhavya": "भव्या", "Udit": "उदित", "Urvi": "उर्वी", "Bhavin": "भाविन", "Vaidehi": "वैदेही", "Vatsal": "वत्सल", "Bhumika": "भूमिका", "Uttam": "उत्तम", "Ujwala": "उज्वला",
  "Kabir": "कबीर", "Kavya": "काव्य", "Chirag": "चिराग", "Chhavi": "छवि", "Girish": "गिरीश", "Gitika": "गीतिका", "Karan": "करण", "Kriti": "कृति", "Chetan": "चेतन", "Charu": "चारू",
  "Dev": "देव", "Divya": "दिव्या", "Harsh": "हर्ष", "Harshini": "हर्षिणी", "Daksh": "दक्ष", "Deepa": "दीपा", "Hemant": "हेमंत", "Hema": "हेमा",
  "Manav": "मानव", "Meera": "मीरा", "Tushar": "तुषार", "Tanya": "तन्या", "Madhav": "माधव", "Mitali": "मितली", "Tarun": "तरुण", "Trisha": "त्रिषा",
  "Pranav": "प्रणव", "Priya": "प्रिया", "Tanmay": "तन्मय", "Trupti": "तृप्ति", "Piyush": "पीयूष", "Prisha": "प्रिशा", "Tejas": "तेजस", "Tanu": "तनु",
  "Rohan": "रोहन", "Riya": "रिया", "Tapan": "तपन", "Tara": "तारा", "Rishabh": "ऋषभ", "Ruchika": "रुचिका",
  "Naman": "नमन", "Neha": "नेहा", "Yash": "यश", "Yamini": "यामिनी", "Nikhil": "निखिल", "Nisha": "निशा",
  "Bhavyesh": "भव्येश", "Dhanush": "धनुष", "Dhara": "धारा", "Phalgun": "फाल्गुन", "Pranati": "प्रणति",
  "Jaidev": "जयदेव", "Jyoti": "ज्योति", "Kushal": "कushal", "Khushi": "खुशी", "Jatin": "जतिन", "Jaya": "जया", "Khemraj": "खेमराज", "Khyati": "ख्याति", "Jigar": "जिगर", "Janvi": "जानवी", "Jaswant": "जसवंत", "Jeevika": "जीविका", "Khush": "खुश", "Kripa": "कृपा", "Jagdish": "जगदीश", "Jagruti": "जागृति", "Kshiraj": "क्षीरज", "Kshipra": "क्षिप्रा", "Jasvir": "जसवीर", "Jasmin": "जैस्मीन", "Jivitesh": "जीवितेश", "Jiya": "जिया", "Khushvant": "खुशवंत", "Kunjal": "कुंजल",
  "Gaurav": "गौरव", "Garima": "गरिमा", "Saurabh": "सौरभ", "Shreya": "श्रेया", "Gouri": "गौरी",
  "Devansh": "देवांश", "Disha": "दिशा", "Chirayu": "चिरायु", "Charulata": "चारुलता", "Ziyan": "ज़ियान", "Zoya": "ज़ोया"
};

function generateFallbackNames(rashi: string, gender: string, exclude: string[]): Array<{
  name_latin: string,
  name_native: string,
  meaning: string,
  gender: string,
  classification: string,
  syllable_root: string
}> {
  const rashiKey = (rashi || 'mesha').toLowerCase();
  const setup = ASTRO_NAMING_DB[rashiKey] || ASTRO_NAMING_DB['mesha'];
  const isGirl = gender.toLowerCase() === 'girl';
  
  const prefixes = isGirl ? setup.girlPrefixes : setup.boyPrefixes;
  const suffixes = isGirl ? setup.girlSuffixes : setup.boySuffixes;
  const genderLabel = isGirl ? "Girl" : "Boy";

  const list: Array<{
    name_latin: string,
    name_native: string,
    meaning: string,
    gender: string,
    classification: string,
    syllable_root: string
  }> = [];

  // 1. First, attempt to match predefined full names from transliteration table to preserve high accuracy
  for (const nameLatin in TRANSLIT_MAP) {
    const native = TRANSLIT_MAP[nameLatin];
    // Check if this predefined name belongs to current starting syllables/prefixes
    const matchesPrefix = prefixes.some(p => nameLatin.toLowerCase().startsWith(p.toLowerCase()));
    if (matchesPrefix && !exclude.includes(nameLatin)) {
      list.push({
        name_latin: nameLatin,
        name_native: native,
        meaning: setup.meanings[list.length % setup.meanings.length],
        gender: genderLabel,
        classification: list.length % 3 === 0 ? "Modern" : (list.length % 3 === 1 ? "Traditional" : "Mythological"),
        syllable_root: setup.syllables.split(',')[0].trim()
      });
    }
  }

  // 2. Dynamically generate combinatorial names to ensure we have a virtually infinite pool of unique names
  let combinationCount = 0;
  while (list.length < 50 && combinationCount < 1000) {
    combinationCount++;
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    
    // Combine prefix + suffix
    let candidate = prefix + suffix;
    // Capitalize first letter
    candidate = candidate.charAt(0).toUpperCase() + candidate.slice(1);

    // Ensure it is not already in list, not in exclude list, and doesn't look weird (length limits)
    if (!list.some(item => item.name_latin === candidate) && !exclude.includes(candidate) && candidate.length >= 3 && candidate.length <= 9) {
      // Map to Devanagari automatically
      const native = TRANSLIT_MAP[candidate] || candidate; // fallback to latin if not mapped
      list.push({
        name_latin: candidate,
        name_native: native,
        meaning: setup.meanings[list.length % setup.meanings.length],
        gender: genderLabel,
        classification: list.length % 3 === 0 ? "Modern" : (list.length % 3 === 1 ? "Traditional" : "Mythological"),
        syllable_root: setup.syllables.split(',')[0].trim()
      });
    }
  }

  return list.slice(0, 18);
}

export async function OPTIONS(req: NextRequest) {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  let body: any = {};
  try {
    body = await req.json();
  } catch (e) {
    // Ignore body parse errors
  }

  const { syllable, gender, theme, rashi, nakshatra, language, exclude } = body;

  try {
    if (!syllable) {
      return NextResponse.json({ error: 'Syllable is required' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Gemini API key missing, falling back to static database');
    }

    let model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    let result;

    let languagePrompt = "Devanagari script";
    if (language === 'hi') languagePrompt = "Devanagari script (Hindi)";
    else if (language === 'ta') languagePrompt = "Tamil script";
    else if (language === 'te') languagePrompt = "Telugu script";
    else if (language === 'kn') languagePrompt = "Kannada script";
    else if (language === 'ml') languagePrompt = "Malayalam script";
    else if (language === 'bn') languagePrompt = "Bengali script";
    else if (language === 'gu') languagePrompt = "Gujarati script";
    else if (language === 'pa') languagePrompt = "Gurmukhi script (Punjabi)";
    else if (language === 'mr') languagePrompt = "Devanagari script (Marathi)";
    else languagePrompt = "Devanagari script";

    let excludePrompt = "";
    if (exclude && Array.isArray(exclude) && exclude.length > 0) {
      excludePrompt = `\n      - Do NOT generate any of the following names: ${exclude.join(', ')}`;
    }

    const prompt = `
      You are an expert in Indian and Hindu baby names, Vedic astrology, and Sanskrit.
      Generate 18 highly unique, beautiful Indian baby names based on the following criteria:
      - Starting Syllable: ${syllable}
      - Gender: ${gender || 'Any'}
      - Theme/Classification: ${theme || 'Modern yet deeply meaningful'}
      - Rashi (Zodiac): ${rashi || 'Any'}
      - Nakshatra (Star): ${nakshatra || 'Any'}${excludePrompt}
      
      Respond strictly with a JSON array of objects, where each object has the following structure:
      {
        "name_latin": "String (the name in English)",
        "name_native": "String (the name in ${languagePrompt})",
        "meaning": "String (deep, beautiful meaning of the name)",
        "gender": "String (Boy, Girl, or Unisex)",
        "classification": "String (Modern, Traditional, or Mythological)",
        "syllable_root": "${syllable}"
      }
      
      Do not include markdown code blocks, just return the raw JSON array. Make sure the JSON is valid.
    `;

    const generationConfig = {
      responseMimeType: "application/json",
      maxOutputTokens: 8192,
    };

    result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig,
    });

    const response = await result.response;
    let text = response.text();
    const generatedNames = JSON.parse(text.trim());
    return NextResponse.json({ names: generatedNames }, { headers: corsHeaders });

  } catch (error: any) {
    console.warn('Gemini API failed, falling back to static dynamic names generator:', error.message || error);
    
    // Parse rashi and gender
    const rashiKey = rashi || 'mesha';
    const genderVal = gender || 'Boy';
    const excludeArr = exclude && Array.isArray(exclude) ? exclude : [];

    const finalNames = generateFallbackNames(rashiKey, genderVal, excludeArr);
    return NextResponse.json({ names: finalNames }, { headers: corsHeaders });
  }
}
