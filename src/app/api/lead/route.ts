import { NextRequest, NextResponse } from 'next/server';
import { getRashiFromDOB } from '@/lib/astro';
import { calcNumerology } from '@/lib/numerology';
import { getNamesByRashi } from '@/lib/names-db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      email,
      phone,
      parentName,
      babyGender,
      dob,
      tob,
      pob,
      tier = 'CustomReport',
      selectedRashi,
    } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email address is required' },
        { status: 400 }
      );
    }

    // 1. Calculate astrological Kundli if birth details provided
    let astroData = null;
    let sampleNames: import('@/lib/names-db').NameRecord[] = [];
    let numerologyData = null;

    if (dob) {
      astroData = getRashiFromDOB(dob, tob || '12:00', pob || 'delhi');
      if (astroData) {
        sampleNames = getNamesByRashi(astroData.rashi.key, babyGender || undefined).slice(0, 10);
      }
    } else if (selectedRashi) {
      sampleNames = getNamesByRashi(selectedRashi, babyGender || undefined).slice(0, 10);
    }

    if (parentName) {
      numerologyData = calcNumerology(parentName, dob);
    }

    // 2. Prepare Lead Response
    const leadResponse = {
      success: true,
      leadId: `LEAD-${Date.now().toString(36).toUpperCase()}`,
      tier,
      receivedAt: new Date().toISOString(),
      astroSummary: astroData ? {
        rashi: astroData.rashi.sanskrit,
        western: astroData.rashi.western,
        nakshatra: astroData.nakshatra.name,
        pada: astroData.pada,
        padaSyllable: astroData.padaSyllable,
        moonLongitude: astroData.moonLongitude,
        manglik: astroData.manglikDosha,
        lord: astroData.rashi.lord,
      } : null,
      numerologySummary: numerologyData ? {
        destinyNumber: numerologyData.destinyNumber,
        compoundNumber: numerologyData.compoundNumber,
        compoundMeaning: numerologyData.compoundMeaning,
        harmonicScore: numerologyData.harmonicScore,
      } : null,
      sampleNames: sampleNames.slice(0, 5).map(n => ({
        id: n.id,
        name_latin: n.name_latin,
        name_native: n.name_native,
        meaning: n.meaning,
        syllable: n.syllable_root,
        destiny: n.chaldean_destiny
      })),
      message: 'Lead received successfully. Personalized Namkaran dossier generated.'
    };

    return NextResponse.json(leadResponse, { status: 200 });
  } catch (error: any) {
    console.error('Error processing lead capture:', error);
    return NextResponse.json(
      { error: 'Internal server error while processing request' },
      { status: 500 }
    );
  }
}
