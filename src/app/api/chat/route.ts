import { NextRequest, NextResponse } from 'next/server';
import { handleChatStreamRequest } from '@/lib/chatbot/server/handlers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    return await handleChatStreamRequest({
      headers: req.headers,
      body,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : 'Stateless chat request failed.',
      },
      { status: 500 }
    );
  }
}
