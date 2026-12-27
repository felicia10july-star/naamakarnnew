import { getPublicFeatureFlags } from '@/lib/shilpa/rateLimit';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  const { isPaidEnabled, dailyLimit } = getPublicFeatureFlags();
  return Response.json({ isPaidEnabled, dailyLimit });
}
