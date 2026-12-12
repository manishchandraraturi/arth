import { NextResponse } from 'next/server';
import { isGeminiConfigured } from '@/lib/env';
import { ERROR_HTTP_STATUS, err, ok, type Result } from '@/lib/errors';
import { DISCLAIMER } from '@/lib/i18n';
import {
  analyzeDocument,
  type AnalyzeDocumentInput,
} from '@/lib/llm/gemini';
import { evaluateRules } from '@/lib/rules';
import { calculateRental } from '@/lib/calc/rental';
import { calculateLoan } from '@/lib/calc/loan';
import { calculateJob } from '@/lib/calc/job';
import { calculateSubscription } from '@/lib/calc/subscription';
import { incrementStats } from '@/lib/server/stats';
import { logApiEvent } from '@/lib/server/log';
import {
  checkAndIncrementQuota,
  extractClientIp,
} from '@/lib/server/quota';
import {
  validateUpload,
  type RawUploadFile,
} from '@/lib/server/validate-upload';
import type { AnalysisCore, AnalysisResult } from '@/lib/types';

export const maxDuration = 120;

export interface AnalyzeRouteDeps {
  isConfiguredFn?: () => boolean;
  analyzeFn?: (input: AnalyzeDocumentInput) => Promise<Result<AnalysisCore>>;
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

export async function handleAnalyzeRequest(
  request: Request,
  deps: AnalyzeRouteDeps = {},
): Promise<NextResponse> {
  const start = Date.now();
  const route = '/api/analyze';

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

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      const response = err('INVALID_INPUT', 'Expected multipart form data.');
      logApiEvent({ route, code: 'INVALID_INPUT', ms: Date.now() - start });
      return jsonNoStore(response, ERROR_HTTP_STATUS.INVALID_INPUT);
    }

    const rawFiles: RawUploadFile[] = [];
    for (const entry of formData.getAll('files')) {
      if (entry instanceof File && entry.size > 0) {
        const buf = new Uint8Array(await entry.arrayBuffer());
        rawFiles.push({
          name: entry.name,
          type: entry.type,
          size: entry.size,
          data: buf,
        });
      }
    }

    const textEntry = formData.get('text');
    const docTypeHintEntry = formData.get('docTypeHint');
    const langEntry = formData.get('lang');

    const validated = validateUpload({
      files: rawFiles,
      text: typeof textEntry === 'string' ? textEntry : null,
      docTypeHint: typeof docTypeHintEntry === 'string' ? docTypeHintEntry : null,
      lang: typeof langEntry === 'string' ? langEntry : null,
    });

    if (!validated.ok) {
      logApiEvent({
        route,
        code: validated.error.code,
        ms: Date.now() - start,
      });
      return jsonNoStore(
        validated,
        ERROR_HTTP_STATUS[validated.error.code],
      );
    }

    const ip = extractClientIp(request.headers);
    const quota = await (deps.checkQuotaFn ?? checkAndIncrementQuota)({
      ip,
      kind: 'analyze',
    });

    if (!quota.ok) {
      logApiEvent({ route, code: quota.error.code, ms: Date.now() - start });
      return jsonNoStore(quota, ERROR_HTTP_STATUS[quota.error.code]);
    }

    const result = await (deps.analyzeFn ?? analyzeDocument)(validated.data);
    if (!result.ok) {
      logApiEvent({ route, code: result.error.code, ms: Date.now() - start });
      return jsonNoStore(result, ERROR_HTTP_STATUS[result.error.code]);
    }

    const core = result.data;
    const rules = evaluateRules({
      docType: core.docType,
      facts: core.facts,
      clauses: core.clauses,
      missing: core.missing,
      scamSignals: core.scamSignals,
    });
    let calculators = [] as AnalysisResult['calculators'];
    if (core.docType === 'rental_agreement') {
      calculators = calculateRental(core.facts);
    } else if (core.docType === 'loan_agreement') {
      calculators = calculateLoan(core.facts);
    } else if (core.docType === 'job_offer') {
      calculators = calculateJob(core.facts, core.clauses);
    } else if (core.docType === 'terms_conditions') {
      calculators = calculateSubscription(core.facts);
    }

    const flagCount = rules.hits.filter(
      (h) => h.severity === 'risk' || h.severity === 'caution',
    ).length;
    await incrementStats(flagCount);

    const fullResult: AnalysisResult = {
      ...core,
      rules,
      calculators,
      disclaimer: DISCLAIMER[validated.data.lang],
    };

    logApiEvent({
      route,
      code: 'OK',
      ms: Date.now() - start,
      docType: fullResult.docType,
    });
    return jsonNoStore(ok(fullResult), 200);
  } catch {
    const response = err(
      'INTERNAL',
      'Something went wrong while reading your document.',
    );
    logApiEvent({ route, code: 'INTERNAL', ms: Date.now() - start });
    return jsonNoStore(response, ERROR_HTTP_STATUS.INTERNAL);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  return handleAnalyzeRequest(request);
}
