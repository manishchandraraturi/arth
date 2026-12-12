import { NextResponse, connection } from 'next/server';
import { env, isGeminiConfigured, isUpstashConfigured } from '@/lib/env';
import { ok } from '@/lib/errors';
import pkg from '../../../../package.json';

export async function GET() {
  await connection();
  const payload = ok({
    ok: true as const,
    geminiConfigured: isGeminiConfigured(),
    upstashConfigured: isUpstashConfigured(),
    model: env.GEMINI_MODEL,
    version: pkg.version,
  });

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
