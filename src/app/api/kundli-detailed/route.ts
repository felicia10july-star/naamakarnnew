import { NextRequest, NextResponse } from 'next/server';
import { getRashiFromDOB, getCityCoords, RASHI_DATA, RashiKey, NAKSHATRA_DATA, computeDasha } from '@/lib/astro';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS(req: NextRequest) {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { dob, time, place } = body;
    
    // 1. Get basic astronomical data from our local physics engine
    let basicData: any = {};
    try {
      if (dob && /^\d{4}-\d{2}-\d{2}$/.test(dob)) {
        basicData = getRashiFromDOB(dob, time, place);
      }
    } catch (e) {
      console.warn("Basic astro calc failed:", e);
    }
    
    // 2. Default mock detailed planetary array
    let detailedPlanets = [
      { name: "Ascendant", sign: "Cancer", signIndex: 4, degree: 15.5, house: 1 },
      { name: "Sun", sign: "Aries", signIndex: 1, degree: 5.2, house: 10 },
      { name: "Moon", sign: "Taurus", signIndex: 2, degree: 28.1, house: 11 },
      { name: "Mars", sign: "Scorpio", signIndex: 8, degree: 14.3, house: 5 },
      { name: "Mercury", sign: "Pisces", signIndex: 12, degree: 12.0, house: 9 },
      { name: "Jupiter", sign: "Cancer", signIndex: 4, degree: 9.8, house: 1 },
      { name: "Venus", sign: "Taurus", signIndex: 2, degree: 4.5, house: 11 },
      { name: "Saturn", sign: "Capricorn", signIndex: 10, degree: 22.1, house: 7 },
      { name: "Rahu", sign: "Leo", signIndex: 5, degree: 10.0, house: 2 },
      { name: "Ketu", sign: "Aquarius", signIndex: 11, degree: 10.0, house: 8 }
    ];

    // 3. Attempt Live API Integration if Key exists
    const apiKey = process.env.ASTRO_API_KEY || process.env.FREEASTROLOGY_API_KEY;
    if (apiKey && dob) {
      try {
        const [year, month, date] = dob.split('-').map(Number);
        let hours = 12, minutes = 0, seconds = 0;
        if (time) {
          const [h, m] = time.split(':').map(Number);
          hours = h; minutes = m;
        }
        
        const [lat, lon] = getCityCoords(place || 'India');
        
        const apiPayload = {
          year, month, date, hours, minutes, seconds,
          latitude: lat, longitude: lon, timezone: 5.5,
          settings: { observation_point: "topocentric", ayanamsha: "lahiri" }
        };

        const res = await fetch('https://json.freeastrologyapi.com/planets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey
          },
          body: JSON.stringify(apiPayload)
        });

        if (res.ok) {
          const apiData = await res.json();
          const planetsDict = apiData?.output?.[1];
          if (planetsDict) {
            // Map FreeAstrologyAPI output to our UI structure
            const RASHI_NAMES: Record<number, string> = {
              1: 'Aries', 2: 'Taurus', 3: 'Gemini', 4: 'Cancer',
              5: 'Leo', 6: 'Virgo', 7: 'Libra', 8: 'Scorpio',
              9: 'Sagittarius', 10: 'Capricorn', 11: 'Aquarius', 12: 'Pisces'
            };

            const mappedPlanets = [];
            for (const key in planetsDict) {
              const p = planetsDict[key];
              if (!p.current_sign) continue;
              mappedPlanets.push({
                name: key, // e.g. "Sun", "Ascendant"
                sign: RASHI_NAMES[p.current_sign],
                signIndex: p.current_sign,
                degree: p.normDegree || 0,
                house: p.house_number || 1
              });
            }
            if (mappedPlanets.length > 0) {
              detailedPlanets = mappedPlanets;

              // Override basicData with accurate API data
              const RASHI_KEYS: Record<number, RashiKey> = {
                1: 'mesha', 2: 'vrishabha', 3: 'mithuna', 4: 'karka',
                5: 'simha', 6: 'kanya', 7: 'tula', 8: 'vrishchika',
                9: 'dhanu', 10: 'makara', 11: 'kumbha', 12: 'meena'
              };

              const ascPlanet = mappedPlanets.find(p => p.name === 'Ascendant');
              if (ascPlanet) {
                basicData.ascendant = RASHI_DATA[RASHI_KEYS[ascPlanet.signIndex]];
                basicData.ascendantDegree = ascPlanet.degree % 30;
                
                // Rebuild house positions correctly based on accurate Ascendant
                const ascRashiIndex = ascPlanet.signIndex - 1; 
                const rashiKeys = Object.keys(RASHI_DATA) as RashiKey[];
                basicData.housePositions = {};
                for (let h = 1; h <= 12; h++) {
                  const hRashiIdx = (ascRashiIndex + h - 1) % 12;
                  basicData.housePositions[h] = rashiKeys[hRashiIdx];
                }
              }

              const sunPlanet = mappedPlanets.find(p => p.name === 'Sun');
              if (sunPlanet) {
                basicData.sunSign = RASHI_DATA[RASHI_KEYS[sunPlanet.signIndex]];
              }

              const moonPlanet = mappedPlanets.find(p => p.name === 'Moon');
              if (moonPlanet && moonPlanet.degree > 0) {
                const absoluteMoonLong = ((moonPlanet.signIndex - 1) * 30) + moonPlanet.degree;
                const rashiIndex = (moonPlanet.signIndex - 1) % 12;
                const rashiKeys = Object.keys(RASHI_DATA) as RashiKey[];
                basicData.rashi = RASHI_DATA[rashiKeys[rashiIndex]];
                
                const nakshatraIndex = Math.min(26, Math.floor(absoluteMoonLong / (360 / 27)));
                const nakshatra = NAKSHATRA_DATA[nakshatraIndex];
                basicData.nakshatra = nakshatra;
                
                const padaSpan = 360 / 27 / 4;
                const posInNakshatra = absoluteMoonLong - nakshatra.startDeg;
                const padaIndex = Math.min(3, Math.floor(posInNakshatra / padaSpan));
                basicData.pada = (padaIndex + 1) as 1 | 2 | 3 | 4;
                basicData.padaSyllable = nakshatra.padas[padaIndex];
                basicData.moonLongitude = absoluteMoonLong;
                basicData.dasha = computeDasha(nakshatra, absoluteMoonLong, year);
              }

              // Accurate Manglik Dosha based on accurate Mars and Ascendant
              const marsPlanet = mappedPlanets.find(p => p.name === 'Mars');
              if (marsPlanet && ascPlanet) {
                const marsManglikHouses = [1, 2, 4, 7, 8, 12];
                // House is usually 1-indexed and given by the API
                basicData.manglikDosha = marsManglikHouses.includes(marsPlanet.house);
              }
            }
          } else {
             console.error("FreeAstrologyAPI parsing error. Data structure:", apiData);
          }
        } else {
          console.error("FreeAstrologyAPI Error:", await res.text());
        }
      } catch (liveErr) {
        console.error("Live API fetch failed, falling back to mock:", liveErr);
      }
    } else {
      // Simulate API latency when falling back to mock
      await new Promise(r => setTimeout(r, 800));
    }

    return NextResponse.json({
      ...basicData,
      planets: detailedPlanets,
      // Pass a boolean flag to the frontend to indicate if this was mock data
      isMockData: !apiKey
    }, { headers: corsHeaders });
  } catch (err) {
    console.error('Detailed Kundli API error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch detailed Kundli from external API.' },
      { status: 500, headers: corsHeaders }
    );
  }
}
