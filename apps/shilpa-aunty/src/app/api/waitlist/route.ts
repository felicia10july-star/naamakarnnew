import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Lightweight optional waitlist capture endpoint for Unlimited 24-Hour Pass launch notifications.
 * Does NOT persist emails in client storage or expose other submissions.
 * TODO: Connect to Resend, Supabase, or Google Sheets webhook when ready to collect launch leads.
 */
export async function POST(req: NextRequest): Promise<Response> {
  let body: { email?: unknown };
  try {
    body = (await req.json()) as { email?: unknown };
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!EMAIL_RE.test(email) || email.length > 160) {
    return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  // Intentionally avoid logging raw email in production logs; wire your CRM/ESP provider here.
  return Response.json({
    ok: true,
    message: "Shukriya! We'll notify you as soon as Unlimited 24-Hour Passes launch.",
  });
}
