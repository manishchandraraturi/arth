import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  AnalysisResult,
  Facts,
  TranslatablePayload,
} from '@/lib/types';
import { buildIcsContent } from '@/lib/client/ics';
import { findVoiceForLang } from '@/lib/client/tts';
import { translateResult } from '@/lib/llm/gemini';
import { resetInMemoryQuotaForTests } from '@/lib/server/quota';
import { handleTranslateRequest } from '@/app/api/translate/route';
import { DatesCard } from '@/components/result/DatesCard';
import { findVerifiedHighlightRanges } from '@/components/result/DocumentView';
import { SigningCard } from '@/components/result/SigningCard';

function makeEmptyFacts(): Facts {
  return {
    monthlyRent: null,
    securityDeposit: null,
    agreementMonths: null,
    lockInMonths: null,
    noticeDays: null,
    annualHikePercent: null,
    exitPenaltyType: null,
    exitPenaltyMonths: null,
    depositRefundDays: null,
    startDate: null,
    ctcAnnual: null,
    fixedAnnual: null,
    variableAnnual: null,
    noticePeriodDays: null,
    bondMonths: null,
    bondPenaltyAmount: null,
    probationMonths: null,
    feeAskedFromCandidate: null,
    joiningDate: null,
    principal: null,
    annualRatePercent: null,
    tenureMonths: null,
    processingFeePercent: null,
    prepaymentPenaltyPercent: null,
    rateType: null,
    latePenaltyPercentPerMonth: null,
    insuranceBundled: null,
    sumInsured: null,
    premiumAnnual: null,
    coPayPercent: null,
    waitingPeriodMonthsPED: null,
    roomRentCapPerDay: null,
    hasSubLimits: null,
    price: null,
    billingCycle: null,
    autoRenew: null,
    sharesDataWithThirdParties: null,
    priceChangeWithoutNotice: null,
    refundAllowed: null,
  };
}

function makePayload(): TranslatablePayload {
  return {
    summary: 'Summary in English',
    keyTermLabels: { monthlyRent: 'Monthly rent' },
    clauses: [{ id: 'c1', title: 'Lock-in', plainMeaning: '11 months lock-in' }],
    missing: [{ id: 'deposit_refund_timeline', label: 'Refund', why: 'Missing' }],
    questionsToAsk: ['Q1', 'Q2', 'Q3'],
    negotiationMessage: 'Please revise.',
    keyDates: [{ label: 'Start', rule: 'On signing' }],
    glossary: [{ term: 'Lock-in', meaning: 'Minimum stay' }],
  };
}

describe('P4a ICS & DatesCard', () => {
  it('builds valid VCALENDAR / VEVENT output for checked dates', () => {
    const ics = buildIcsContent([
      {
        label: 'Agreement start',
        isoDate: '2026-05-01',
        rule: 'Lease starts',
        sourceQuote: null,
      },
      {
        label: 'Notice deadline',
        isoDate: '2027-03-01',
        rule: '60 days before end',
        sourceQuote: null,
      },
    ]);

    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('Arth: Agreement start');
    expect(ics).toContain('Arth: Notice deadline');
  });

  it('NEGATIVE: DatesCard disables DOWNLOAD .ICS when no date is checked', () => {
    const html = renderToStaticMarkup(
      React.createElement(DatesCard, {
        keyDates: [
          {
            label: 'Start',
            isoDate: '2026-05-01',
            rule: 'Lease starts',
            sourceQuote: null,
          },
        ],
        lang: 'en',
      }),
    );

    expect(html).toContain('DOWNLOAD .ICS');
    expect(html).toContain('disabled=""');
  });
});

describe('P4b translate API & translateResult', () => {
  beforeEach(() => {
    resetInMemoryQuotaForTests();
  });

  it('returns Ok<TranslatablePayload> with no-store on valid translation', async () => {
    const payload = makePayload();
    const req = new Request('http://localhost:3000/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang: 'hi', payload }),
    });

    const res = await handleTranslateRequest(req, {
      isConfiguredFn: () => true,
      translateFn: async () => ({ ok: true, data: payload }),
    });

    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.data.summary).toBe('Summary in English');
  });

  it('rejects invalid lang with INVALID_INPUT (400)', async () => {
    const req = new Request('http://localhost:3000/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang: 'fr', payload: makePayload() }),
    });

    const res = await handleTranslateRequest(req, {
      isConfiguredFn: () => true,
    });
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error.code).toBe('INVALID_INPUT');
  });

  it('NEGATIVE: rejects mismatched clauses length with LLM_BAD_OUTPUT', async () => {
    const payload = makePayload();
    const mismatched = { ...payload, clauses: [] };
    const transport = vi.fn().mockResolvedValue(JSON.stringify(mismatched));

    const res = await translateResult({ payload, lang: 'kn' }, transport);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.code).toBe('LLM_BAD_OUTPUT');
    }
  });
});

describe('P4c TTS & DocumentView', () => {
  it('NEGATIVE: findVoiceForLang returns honest unavailable message when no kn-IN voice exists', () => {
    const res = findVoiceForLang('kn', [
      { lang: 'en-US', name: 'English' } as SpeechSynthesisVoice,
    ]);
    expect(res.available).toBe(false);
    expect(res.message).toContain('No Kannada voice found');
  });

  it('DocumentView highlight range finder ignores unverified clauses', () => {
    const ranges = findVerifiedHighlightRanges(
      'Clause 1: Rent is 25000. Clause 2: Unverified.',
      [
        {
          id: 'c1',
          title: 'Verified',
          quote: 'Rent is 25000',
          plainMeaning: 'p',
          severity: 'info',
          tag: null,
          quoteVerified: true,
        },
        {
          id: 'c2',
          title: 'Unverified',
          quote: 'Unverified',
          plainMeaning: 'p',
          severity: 'caution',
          tag: null,
          quoteVerified: false,
        },
      ],
    );

    expect(ranges).toHaveLength(1);
    expect(ranges[0].clauseId).toBe('c1');
  });
});

describe('P4d SigningCard security & zero hex', () => {
  it('NEGATIVE: SigningCard excludes party names, addresses, and verbatim quotes', () => {
    const result: AnalysisResult = {
      id: 'r1',
      createdAt: '2026-12-12T00:00:00.000Z',
      isSample: false,
      outputLanguage: 'en',
      docType: 'rental_agreement',
      docTypeConfidence: 0.95,
      summary: 'Agreement between Mr. R. Sharma at 12, Example Street.',
      extractedText: 'Mr. R. Sharma at 12, Example Street.',
      extractedTextTruncated: false,
      facts: makeEmptyFacts(),
      keyTerms: [],
      clauses: [
        {
          id: 'c1',
          title: 'High security deposit',
          quote: 'VERBATIM_SECRET_QUOTE_FROM_MR_R_SHARMA',
          plainMeaning: 'Deposit is 10 months.',
          severity: 'risk',
          tag: null,
          quoteVerified: true,
        },
      ],
      missing: [],
      scamSignals: [],
      questionsToAsk: ['Q1', 'Q2', 'Q3'],
      negotiationMessage: 'Msg',
      keyDates: [],
      glossary: [],
      rules: { hits: [], score: 78, verdict: 'walk_away' },
      calculators: [],
      disclaimer: 'Information, not legal advice.',
    };

    const html = renderToStaticMarkup(
      React.createElement(SigningCard, {
        result,
        lang: 'en',
        appUrl: 'http://localhost:3000',
      }),
    );

    expect(html).toContain('78');
    expect(html).toContain('Walk away');
    expect(html).toContain('High security deposit');
    expect(html).not.toContain('Mr. R. Sharma');
    expect(html).not.toContain('12, Example Street');
    expect(html).not.toContain('VERBATIM_SECRET_QUOTE_FROM_MR_R_SHARMA');
  });

  it('contains zero hex colour literals across src/components/result/', () => {
    const dir = path.resolve(process.cwd(), 'src/components/result');
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.ts') || f.endsWith('.tsx'));
    const hexRegex = /#[0-9a-fA-F]{3,6}\b/g;

    for (const file of files) {
      const content = fs.readFileSync(path.join(dir, file), 'utf8');
      const matches = content.match(hexRegex);
      expect(matches, `Found hex colour in ${file}: ${matches}`).toBeNull();
    }
  });
});
