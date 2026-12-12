import { NextResponse } from 'next/server';
import { ok } from '@/lib/errors';
import { getStats, type StatsData } from '@/lib/server/stats';

export async function handleStatsRequest(
  getStatsFn: () => Promise<StatsData> = getStats,
): Promise<NextResponse> {
  const data = await getStatsFn();
  return NextResponse.json(ok(data), {
    status: 200,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

export async function GET(): Promise<NextResponse> {
  return handleStatsRequest();
}
