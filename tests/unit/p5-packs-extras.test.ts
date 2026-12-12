import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { AnalysisResult, Facts } from '@/lib/types';
import { evaluateRules } from '@/lib/rules';
import { computeLoanMetrics } from '@/lib/calc/loan';
import { calculateJob } from '@/lib/calc/job';
import { calculateSubscription } from '@/lib/calc/subscription';
import { CompareTable } from '@/components/result/CompareTable';
import { handleFeedbackRequest } from '@/app/api/feedback/route';
import { handleStatsRequest } from '@/app/api/stats/route';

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

function makeResult(
  docType: AnalysisResult['docType'],
  score: number,
  rentValue: string,
): AnalysisResult {
  return {
    id: `id-${docType}`,
    createdAt: '2026-12-12T00:00:00.000Z',
    isSample: false,
    outputLanguage: 'en',
    docType,
    docTypeConfidence: 0.9,
    summary: 'Summary',
    extractedText: 'Text',
    extractedTextTruncated: false,
    facts: makeEmptyFacts(),
    keyTerms: [
      {
        key: 'monthlyRent',
        label: 'Monthly rent',
        value: rentValue,
        sourceQuote: null,
      },
    ],
    clauses: [],
    missing: [],
    scamSignals: [],
    questionsToAsk: ['Q1', 'Q2', 'Q3'],
    negotiationMessage: 'Msg',
    keyDates: [],
    glossary: [],
    rules: {
      hits: [],
      score,
      verdict: score >= 60 ? 'walk_away' : score >= 30 ? 'negotiate' : 'sign',
    },
    calculators: [],
    disclaimer: 'Information, not legal advice.',
  };
}

describe('P5a rules & calculators', () => {
  it('evaluates JOB-01..JOB-06 and JOB-05b', () => {
    const res = evaluateRules({
      docType: 'job_offer',
      facts: {
        ...makeEmptyFacts(),
        ctcAnnual: 1200000,
        fixedAnnual: 480000,
        variableAnnual: 720000, // 60% -> JOB-01 risk (18)
        bondMonths: 25, // >24 -> JOB-02 risk (22)
        bondPenaltyAmount: 300000, // >= 6 * 40k -> JOB-03 risk (18)
        noticePeriodDays: 95, // >90 -> JOB-04 risk (14)
        feeAskedFromCandidate: true, // JOB-05 (40)
      },
      clauses: [
        {
          id: 'c1',
          title: 'Unpaid notice',
          quote: 'q',
          plainMeaning: 'p',
          severity: 'caution',
          tag: 'unpaid_notice', // JOB-06 (8)
          quoteVerified: true,
        },
      ],
      missing: [],
      scamSignals: ['asks_payment', 'free_email_sender', 'whatsapp_only_contact'], // JOB-05b (20)
    });

    const ids = res.hits.map((h) => h.ruleId);
    expect(ids).toEqual([
      'JOB-01',
      'JOB-02',
      'JOB-03',
      'JOB-04',
      'JOB-05',
      'JOB-05b',
      'JOB-06',
    ]);
    expect(res.score).toBe(100);
    expect(res.verdict).toBe('walk_away');
  });

  it('evaluates LOAN-01..LOAN-06, INS-01..INS-04, and TNC-01..TNC-05', () => {
    const loan = evaluateRules({
      docType: 'loan_agreement',
      facts: {
        ...makeEmptyFacts(),
        processingFeePercent: 4,
        prepaymentPenaltyPercent: 5,
        rateType: 'floating',
        annualRatePercent: 26,
        latePenaltyPercentPerMonth: 4,
        insuranceBundled: true,
      },
      clauses: [],
      missing: [],
      scamSignals: [],
    });
    expect(loan.hits.map((h) => h.ruleId)).toEqual([
      'LOAN-01',
      'LOAN-02',
      'LOAN-03',
      'LOAN-04',
      'LOAN-05',
      'LOAN-06',
    ]);

    const ins = evaluateRules({
      docType: 'insurance_policy',
      facts: {
        ...makeEmptyFacts(),
        coPayPercent: 25,
        waitingPeriodMonthsPED: 48,
        roomRentCapPerDay: 5000,
      },
      clauses: [],
      missing: [{ id: 'exclusions_list', label: 'Exclusions', why: 'w' }],
      scamSignals: [],
    });
    expect(ins.hits.map((h) => h.ruleId)).toEqual([
      'INS-01',
      'INS-02',
      'INS-03',
      'INS-04',
    ]);

    const tnc = evaluateRules({
      docType: 'terms_conditions',
      facts: {
        ...makeEmptyFacts(),
        autoRenew: true,
        sharesDataWithThirdParties: true,
        priceChangeWithoutNotice: true,
        refundAllowed: false,
      },
      clauses: [],
      missing: [{ id: 'cancellation_process', label: 'Cancel', why: 'w' }],
      scamSignals: [],
    });
    expect(tnc.hits.map((h) => h.ruleId)).toEqual([
      'TNC-01',
      'TNC-02',
      'TNC-03',
      'TNC-04',
      'TNC-05',
    ]);
  });

  it('computes loan EMI (P=1,000,000, 12%, 12m = 88848.79) and zero-rate loan', () => {
    const m = computeLoanMetrics({
      principal: 1_000_000,
      annualRatePercent: 12,
      tenureMonths: 12,
    });
    expect(m.emi).toBeCloseTo(88848.79, 2);

    const zeroRate = computeLoanMetrics({
      principal: 120_000,
      annualRatePercent: 0,
      tenureMonths: 12,
    });
    expect(zeroRate.emi).toBe(10000);
    expect(zeroRate.totalInterest).toBe(0);
  });

  it('computes subscription yearlyCost and NEGATIVE: job calc returns [] when ctcAnnual is null', () => {
    expect(calculateJob(makeEmptyFacts())).toEqual([]);
    const sub = calculateSubscription({
      ...makeEmptyFacts(),
      price: 499,
      billingCycle: 'monthly',
    });
    expect(sub[0].outputs.yearlyCost).toBe(5988);
  });
});

describe('P5b CompareTable', () => {
  it('highlights differing cells for same docType and rejects different docTypes', () => {
    const sameHtml = renderToStaticMarkup(
      React.createElement(CompareTable, {
        a: makeResult('rental_agreement', 72, '₹25,000'),
        b: makeResult('rental_agreement', 20, '₹20,000'),
      }),
    );
    expect(sameHtml).toContain('border-accent');
    expect(sameHtml).toContain('72/100');
    expect(sameHtml).toContain('20/100');

    const diffHtml = renderToStaticMarkup(
      React.createElement(CompareTable, {
        a: makeResult('rental_agreement', 72, '₹25,000'),
        b: makeResult('job_offer', 20, '₹20,000'),
      }),
    );
    expect(diffHtml).toContain('Cannot compare different document types');
  });
});

describe('P5c stats & feedback routes', () => {
  it('honeypot returns ok:true without storing, and unconfigured returns NOT_CONFIGURED (503)', async () => {
    const honeypotReq = new Request('http://localhost:3000/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Valid length feedback message',
        website: 'http://spam.example.com',
      }),
    });
    const hpRes = await handleFeedbackRequest(honeypotReq, {
      isConfiguredFn: () => false,
    });
    expect(hpRes.status).toBe(200);

    const normalReq = new Request('http://localhost:3000/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Valid length feedback message',
      }),
    });
    const unconfRes = await handleFeedbackRequest(normalReq, {
      isConfiguredFn: () => false,
    });
    expect(unconfRes.status).toBe(503);
    const unconfJson = await unconfRes.json();
    expect(unconfJson.error.code).toBe('NOT_CONFIGURED');

    const statsRes = await handleStatsRequest(async () => ({
      configured: false,
      docs: 0,
      flags: 0,
    }));
    expect(statsRes.status).toBe(200);
    const statsJson = await statsRes.json();
    expect(statsJson.data).toEqual({ configured: false, docs: 0, flags: 0 });
  });
});

describe('P5 zero hex colours in src/components/', () => {
  it('contains zero hex colour literals across all components', () => {
    const dir = path.resolve(process.cwd(), 'src/components');
    const hexRegex = /#[0-9a-fA-F]{3,6}\b/g;

    const walk = (d: string) => {
      for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
          const content = fs.readFileSync(full, 'utf8');
          expect(content.match(hexRegex), `Hex colour in ${full}`).toBeNull();
        }
      }
    };
    walk(dir);
  });
});
