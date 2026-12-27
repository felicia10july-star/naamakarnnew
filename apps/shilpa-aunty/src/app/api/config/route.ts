import { getPublicFeatureFlags } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

/** Exposes only non-secret public feature flags so env changes reflect without frontend rebuilds. */
export async function GET(): Promise<Response> {
  const { isPaidEnabled, dailyLimit } = getPublicFeatureFlags();
  return Response.json({ isPaidEnabled, dailyLimit });
}
