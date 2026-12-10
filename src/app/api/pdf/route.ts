import { NextRequest, NextResponse } from 'next/server';
import { getRashiFromDOB, RASHI_DATA, RashiKey } from '@/lib/astro';
import { calcNumerology } from '@/lib/numerology';
import { getNamesByRashi, getNamesByNakshatra } from '@/lib/names-db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      childName = 'Baby',
      parentName = 'Loving Parents',
      dob = '2025-01-01',
      tob = '12:00',
      pob = 'New Delhi',
      gender = 'Boy',
      rashiKey,
    } = body;

    // 1. Calculate Astro Data
    const astroData = getRashiFromDOB(dob, tob, pob);
    const key = rashiKey || astroData.rashi.key;
    const rashi = RASHI_DATA[key as RashiKey] || astroData.rashi;

    // 2. Calculate Numerology Data
    const numerologyData = calcNumerology(childName, dob);

    // 3. Fetch Curated Names
    let matchingNames = getNamesByNakshatra(astroData.nakshatra.name, astroData.pada, gender);
    if (matchingNames.length < 20) {
      matchingNames = getNamesByRashi(rashi.key, gender);
    }

    const reportData = {
      meta: {
        reportId: `NMK-DOSSIER-${Date.now().toString(36).toUpperCase()}`,
        generatedAt: new Date().toISOString(),
        version: '3.0.0-PRO',
        certifiedBy: 'Naamakaran Vedic Research Institute',
      },
      childInfo: {
        childName,
        parentName,
        dob,
        tob,
        pob,
        gender,
      },
      astrology: {
        rashi: rashi.sanskrit,
        western: rashi.western,
        emoji: rashi.emoji,
        lord: rashi.lord,
        element: rashi.element,
        luckyColor: rashi.luckyColor,
        luckyDay: rashi.luckyDay,
        luckyNumber: rashi.luckyNumber,
        nakshatra: astroData.nakshatra.name,
        nakshatraSanskrit: astroData.nakshatra.sanskrit,
        pada: astroData.pada,
        padaSyllable: astroData.padaSyllable,
        deity: astroData.nakshatra.deity,
        symbol: astroData.nakshatra.symbol,
        moonLongitude: astroData.moonLongitude.toFixed(2),
        manglikDosha: astroData.manglikDosha,
        dashaSequence: astroData.dasha,
      },
      numerology: {
        destinyNumber: numerologyData.destinyNumber,
        compoundNumber: numerologyData.compoundNumber,
        compoundMeaning: numerologyData.compoundMeaning,
        soulUrgeNumber: numerologyData.soulUrgeNumber,
        personalityNumber: numerologyData.personalityNumber,
        governingPlanet: numerologyData.destinyInfo.planet,
        primaryTraits: numerologyData.destinyInfo.trait,
        harmonicScore: numerologyData.harmonicScore || 95,
      },
      curatedNames: matchingNames.slice(0, 50).map(n => ({
        id: n.id,
        name_latin: n.name_latin,
        name_native: n.name_native,
        meaning: n.meaning,
        pada: n.syllable_root,
        destinyNumber: n.chaldean_destiny,
        classification: n.classification,
        iast: n.iast,
        etymology: n.etymologyRoot,
        scripturalCitation: n.scripturalCitation,
        nriFriendly: n.nriFriendly,
      })),
      muhuratGuidance: [
        'Perform the ceremony on the 11th, 12th, or 21st day after sunrise.',
        'Whisper the sacred name 4 times into the right ear of the child.',
        'Chant the Gayatri Mantra and seek blessings from elders before public announcement.',
      ]
    };

    return NextResponse.json(reportData, { status: 200 });
  } catch (error: any) {
    console.error('Error generating PDF dossier payload:', error);
    return NextResponse.json(
      { error: 'Failed to generate PDF dossier report data' },
      { status: 500 }
    );
  }
}
