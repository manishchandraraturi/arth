import { describe, expect, it } from 'vitest';
import {
  ALLOWED_MISSING_IDS_BY_DOC_TYPE,
  ALLOWED_TAGS_BY_DOC_TYPE,
  DOC_TYPES,
  FACT_FIELDS_BY_DOC_TYPE,
  LANGS,
  SCAM_SIGNALS,
  SEVERITIES,
  VERDICTS,
} from '@/lib/types';
import { ERROR_HTTP_STATUS, err, ok } from '@/lib/errors';
import { parseEnv } from '@/lib/env';

const SPECIFIC_DOC_TYPES = DOC_TYPES.filter((t) => t !== 'other');

function assertNoDuplicates(items: readonly string[], label: string) {
  const unique = new Set(items);
  expect(unique.size, `${label} should not contain duplicates`).toBe(
    items.length,
  );
}

describe('P0a types parity', () => {
  it('defines expected domain enums', () => {
    expect(DOC_TYPES).toEqual([
      'rental_agreement',
      'job_offer',
      'loan_agreement',
      'insurance_policy',
      'terms_conditions',
      'other',
    ]);
    expect(LANGS).toEqual(['en', 'hi', 'kn']);
    expect(SEVERITIES).toEqual(['info', 'caution', 'risk']);
    expect(VERDICTS).toEqual(['sign', 'negotiate', 'walk_away']);
  });

  it('covers all DocType keys in tags, missing IDs, and fact fields with no duplicates', () => {
    expect(Object.keys(ALLOWED_TAGS_BY_DOC_TYPE).sort()).toEqual(
      [...DOC_TYPES].sort(),
    );
    expect(Object.keys(ALLOWED_MISSING_IDS_BY_DOC_TYPE).sort()).toEqual(
      [...DOC_TYPES].sort(),
    );
    expect(Object.keys(FACT_FIELDS_BY_DOC_TYPE).sort()).toEqual(
      [...DOC_TYPES].sort(),
    );

    for (const docType of SPECIFIC_DOC_TYPES) {
      const tags = ALLOWED_TAGS_BY_DOC_TYPE[docType];
      const missing = ALLOWED_MISSING_IDS_BY_DOC_TYPE[docType];
      const facts = FACT_FIELDS_BY_DOC_TYPE[docType];

      expect(tags.length, `${docType} tags must be non-empty`).toBeGreaterThan(
        0,
      );
      expect(
        missing.length,
        `${docType} missing IDs must be non-empty`,
      ).toBeGreaterThan(0);
      expect(
        facts.length,
        `${docType} fact fields must be non-empty`,
      ).toBeGreaterThan(0);

      assertNoDuplicates(tags, `tags:${docType}`);
      assertNoDuplicates(missing, `missing:${docType}`);
      assertNoDuplicates(facts, `facts:${docType}`);
    }

    expect(ALLOWED_TAGS_BY_DOC_TYPE.other).toEqual([]);
    expect(ALLOWED_MISSING_IDS_BY_DOC_TYPE.other).toEqual([]);
    expect(FACT_FIELDS_BY_DOC_TYPE.other).toEqual([]);
  });

  it('defines non-empty SCAM_SIGNALS without duplicates', () => {
    expect(SCAM_SIGNALS.length).toBeGreaterThan(0);
    assertNoDuplicates(SCAM_SIGNALS, 'SCAM_SIGNALS');
    expect(SCAM_SIGNALS).toEqual([
      'asks_payment',
      'free_email_sender',
      'no_company_details',
      'pressure_to_accept',
      'whatsapp_only_contact',
    ]);
  });
});

describe('P0a errors envelope', () => {
  it('constructs exact ok() and err() envelopes', () => {
    expect(ok({ hello: 'world' })).toEqual({
      ok: true,
      data: { hello: 'world' },
    });

    expect(err('DAILY_CAP', 'Daily limit reached.')).toEqual({
      ok: false,
      error: {
        code: 'DAILY_CAP',
        message: 'Daily limit reached.',
      },
    });

    expect(ERROR_HTTP_STATUS.NOT_CONFIGURED).toBe(503);
    expect(ERROR_HTTP_STATUS.DAILY_CAP).toBe(429);
  });
});

describe('P0a env parser', () => {
  it('parses defaults cleanly when optional vars are omitted or empty', () => {
    const parsed = parseEnv({});
    expect(parsed.GEMINI_API_KEY).toBe('');
    expect(parsed.GEMINI_MODEL).toBe('gemini-3.8-flash');
    expect(parsed.DAILY_ANALYSIS_CAP).toBe(18);
    expect(parsed.PER_IP_HOURLY_CAP).toBe(6);
    expect(parsed.MAX_UPLOAD_MB).toBe(4);
    expect(parsed.NEXT_PUBLIC_APP_URL).toBe('http://localhost:3000');
  });

  it('throws a readable validation error when DAILY_ANALYSIS_CAP is invalid', () => {
    expect(() => parseEnv({ DAILY_ANALYSIS_CAP: 'abc' })).toThrow(
      /Invalid environment configuration.*DAILY_ANALYSIS_CAP/,
    );
    expect(() => parseEnv({ DAILY_ANALYSIS_CAP: '-5' })).toThrow(
      /Invalid environment configuration.*DAILY_ANALYSIS_CAP/,
    );
  });
});
