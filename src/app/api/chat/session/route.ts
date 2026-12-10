import { NextRequest, NextResponse } from 'next/server';
import { handleSessionMintRequest } from '@/lib/chatbot/server/handlers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    return await handleSessionMintRequest({
      headers: req.headers,
      body,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : 'Unable to start naming assistant session.',
      },
      { status: 500 }
    );
  }
}
