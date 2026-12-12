import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isGeminiConfigured } from '@/lib/env';
import { ERROR_HTTP_STATUS, err, type Result } from '@/lib/errors';
import { translateResult } from '@/lib/llm/gemini';
import { logApiEvent } from '@/lib/server/log';
import {
  checkAndIncrementQuota,
  extractClientIp,
} from '@/lib/server/quota';
import { LANGS, type Lang, type TranslatablePayload } from '@/lib/types';

const TranslateRequestSchema = z.object({
  lang: z.enum(LANGS),
  payload: z.object({
    summary: z.string(),
    keyTermLabels: z.record(z.string(), z.string()),
    clauses: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        plainMeaning: z.string(),
      }),
    ),
    missing: z.array(
      z.object({
        id: z.string(),
        label: z.string(),
        why: z.string(),
      }),
    ),
    questionsToAsk: z.array(z.string()),
    negotiationMessage: z.string(),
    keyDates: z.array(
      z.object({
        label: z.string(),
        rule: z.string(),
      }),
    ),
    glossary: z.array(
      z.object({
        term: z.string(),
        meaning: z.string(),
      }),
    ),
  }),
});

export interface TranslateRouteDeps {
  isConfiguredFn?: () => boolean;
  translateFn?: (input: {
    payload: TranslatablePayload;
    lang: Lang;
  }) => Promise<Result<TranslatablePayload>>;
  checkQuotaFn?: typeof checkAndIncrementQuota;
}

function jsonNoStore<T>(body: Result<T>, status: number): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

export async function handleTranslateRequest(
  request: Request,
  deps: TranslateRouteDeps = {},
): Promise<NextResponse> {
  const start = Date.now();
  const route = '/api/translate';

  try {
    const configured = (deps.isConfiguredFn ?? isGeminiConfigured)();
    if (!configured) {
      const response = err(
        'NOT_CONFIGURED',
        'Reading is not set up on this server yet.',
      );
      logApiEvent({ route, code: 'NOT_CONFIGURED', ms: Date.now() - start });
      return jsonNoStore(response, ERROR_HTTP_STATUS.NOT_CONFIGURED);
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      const response = err('INVALID_INPUT', 'Expected JSON body.');
      logApiEvent({ route, code: 'INVALID_INPUT', ms: Date.now() - start });
      return jsonNoStore(response, ERROR_HTTP_STATUS.INVALID_INPUT);
    }

    const parsed = TranslateRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      const response = err('INVALID_INPUT', 'Invalid translation payload.');
      logApiEvent({ route, code: 'INVALID_INPUT', ms: Date.now() - start });
      return jsonNoStore(response, ERROR_HTTP_STATUS.INVALID_INPUT);
    }

    const ip = extractClientIp(request.headers);
    const quota = await (deps.checkQuotaFn ?? checkAndIncrementQuota)({
      ip,
      kind: 'translate',
    });

    if (!quota.ok) {
      logApiEvent({ route, code: quota.error.code, ms: Date.now() - start });
      return jsonNoStore(quota, ERROR_HTTP_STATUS[quota.error.code]);
    }

    const result = await (deps.translateFn ?? translateResult)(parsed.data);
    if (!result.ok) {
      logApiEvent({ route, code: result.error.code, ms: Date.now() - start });
      return jsonNoStore(result, ERROR_HTTP_STATUS[result.error.code]);
    }

    logApiEvent({ route, code: 'OK', ms: Date.now() - start });
    return jsonNoStore(result, 200);
  } catch {
    const response = err('INTERNAL', 'Translation failed unexpectedly.');
    logApiEvent({ route, code: 'INTERNAL', ms: Date.now() - start });
    return jsonNoStore(response, ERROR_HTTP_STATUS.INTERNAL);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  return handleTranslateRequest(request);
}
