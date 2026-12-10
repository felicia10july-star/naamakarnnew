import { NextRequest, NextResponse } from 'next/server';
import { getRashiFromDOB } from '@/lib/astro';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { dob, time, place } = body;

    if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      return NextResponse.json(
        { error: 'Invalid date format. Use YYYY-MM-DD.' },
        { status: 400 }
      );
    }

    const result = getRashiFromDOB(dob, time, place);

    return NextResponse.json({
      rashi: result.rashi,
      nakshatra: {
        name: result.nakshatra.name,
        sanskrit: result.nakshatra.sanskrit,
        pada: result.pada,
        padaSyllable: result.padaSyllable,
        deity: result.nakshatra.deity,
        symbol: result.nakshatra.symbol,
      },
      moonLongitude: Math.round(result.moonLongitude * 100) / 100,
      dasha: result.dasha,
      ascendant: result.ascendant,
      ascendantDegree: result.ascendantDegree !== undefined
        ? Math.round(result.ascendantDegree * 100) / 100
        : undefined,
      sunSign: result.sunSign,
      manglikDosha: result.manglikDosha,
      housePositions: result.housePositions,
    });
  } catch (err) {
    console.error('Astro calc error:', err);
    return NextResponse.json(
      { error: 'Failed to calculate chart. Please check your input.' },
      { status: 500 }
    );
  }
}
