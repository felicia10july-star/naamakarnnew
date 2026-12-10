import { NextRequest, NextResponse } from 'next/server';
import { calcNumerology } from '@/lib/numerology';

export async function POST(req: NextRequest) {
  try {
    const { name } = await req.json();
    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
    }
    const result = calcNumerology(name.trim());
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Calculation failed.' }, { status: 500 });
  }
}
