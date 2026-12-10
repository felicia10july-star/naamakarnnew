import { NextRequest, NextResponse } from 'next/server';
import { getNamesByRashi, searchNames, NAMES_DB } from '@/lib/names-db';
import { RashiKey } from '@/lib/astro';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rashi = searchParams.get('rashi') as RashiKey | null;
  const gender = searchParams.get('gender') as 'Boy' | 'Girl' | 'Unisex' | null;
  const q = searchParams.get('q');
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');

  let results = NAMES_DB;

  if (q) {
    results = searchNames(q);
  } else if (rashi) {
    results = getNamesByRashi(rashi, gender ?? undefined);
  } else if (gender) {
    results = NAMES_DB.filter(
      (n) => n.gender === gender || n.gender === 'Unisex'
    );
  }

  const total = results.length;
  const start = (page - 1) * limit;
  const paginated = results.slice(start, start + limit);

  return NextResponse.json({
    names: paginated,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}
