import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';
import { z } from 'zod';
import { env, isUpstashConfigured } from '@/lib/env';
import { ERROR_HTTP_STATUS, err, ok, type Result } from '@/lib/errors';
import { logApiEvent } from '@/lib/server/log';
import { extractClientIp, hashIp } from '@/lib/server/quota';

const FeedbackSchema = z.object({
  name: z.string().trim().max(80).optional(),
  email: z.string().trim().max(120).optional(),
  message: z.string().trim().min(10).max(2000),
  website: z.string().optional(),
});

const memoryFeedbackRl = new Map<string, number>();

export interface FeedbackRouteDeps {
  isConfiguredFn?: () => boolean;
  storeFn?: (entry: {
    name?: string;
    email?: string;
    message: string;
    createdAt: string;
  }) => Promise<void>;
}

function jsonNoStore<T>(body: Result<T>, status: number): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function handleFeedbackRequest(
  request: Request,
  deps: FeedbackRouteDeps = {},
): Promise<NextResponse> {
  const start = Date.now();
  const route = '/api/feedback';

  try {
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return jsonNoStore(
        err('INVALID_INPUT', 'Expected JSON body.'),
        ERROR_HTTP_STATUS.INVALID_INPUT,
      );
    }

    const parsed = FeedbackSchema.safeParse(rawBody);
    if (!parsed.success) {
      return jsonNoStore(
        err('INVALID_INPUT', 'Please enter a message between 10 and 2000 characters.'),
        ERROR_HTTP_STATUS.INVALID_INPUT,
      );
    }

    // Honeypot: if non-empty, return ok:true and store nothing
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return jsonNoStore(ok({ stored: true }), 200);
    }

    const configured = (deps.isConfiguredFn ?? isUpstashConfigured)();
    if (!configured) {
      logApiEvent({ route, code: 'NOT_CONFIGURED', ms: Date.now() - start });
      return jsonNoStore(
        err('NOT_CONFIGURED', 'Feedback is not set up on this server yet.'),
        ERROR_HTTP_STATUS.NOT_CONFIGURED,
      );
    }

    const ipHash = hashIp(extractClientIp(request.headers));
    const hourKey = `${ipHash}:${new Date().toISOString().slice(0, 13)}`;
    const count = (memoryFeedbackRl.get(hourKey) ?? 0) + 1;
    memoryFeedbackRl.set(hourKey, count);
    if (count > 5) {
      return jsonNoStore(
        err('RATE_LIMITED', 'Too many feedback submissions. Please try again later.'),
        ERROR_HTTP_STATUS.RATE_LIMITED,
      );
    }

    const entry = {
      name: parsed.data.name,
      email: parsed.data.email,
      message: parsed.data.message,
      createdAt: new Date().toISOString(),
    };

    if (deps.storeFn) {
      await deps.storeFn(entry);
    } else {
      const redis = new Redis({
        url: env.UPSTASH_REDIS_REST_URL,
        token: env.UPSTASH_REDIS_REST_TOKEN,
      });
      await redis.lpush('arth:feedback', JSON.stringify(entry));
    }

    logApiEvent({ route, code: 'OK', ms: Date.now() - start });
    return jsonNoStore(ok({ stored: true }), 200);
  } catch {
    logApiEvent({ route, code: 'INTERNAL', ms: Date.now() - start });
    return jsonNoStore(
      err('INTERNAL', 'Could not save feedback.'),
      ERROR_HTTP_STATUS.INTERNAL,
    );
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  return handleFeedbackRequest(request);
}
