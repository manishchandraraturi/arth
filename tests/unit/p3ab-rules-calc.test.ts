import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeScaledDimensions } from '@/lib/client/compress-image';
import {
  loadResult,
  resetSessionMemoryForTests,
  saveResult,
} from '@/lib/client/session';
import { formatINR } from '@/lib/calc/format';
import {
  calculateRental,
  computeRentalExitCostForMonth,
} from '@/lib/calc/rental';
import { evaluateRules } from '@/lib/rules';
import { computeScoreAndVerdict } from '@/lib/rules/score';
import { RULE_MESSAGES } from '@/lib/i18n';
import { LANGS, type AnalysisResult, type Facts } from '@/lib/types';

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

describe('P2c client helpers', () => {
  beforeEach(() => {
    resetSessionMemoryForTests();
    vi.unstubAllGlobals();
  });

  it('computeScaledDimensions preserves aspect ratio', () => {
    expect(computeScaledDimensions(3600, 2400, 1800)).toEqual({
      width: 1800,
      height: 1200,
    });
    expect(computeScaledDimensions(1200, 800, 1800)).toEqual({
      width: 1200,
      height: 800,
    });
  });

  it('NEGATIVE: session.ts falls back to memory when sessionStorage throws', () => {
    vi.stubGlobal('window', {
      sessionStorage: {
        setItem: () => {
          throw new DOMException('QuotaExceededError');
        },
        getItem: () => {
          throw new DOMException('SecurityError');
        },
      },
    });

    const sample: AnalysisResult = {
      id: 'r1',
      createdAt: '2026-12-12T00:00:00.000Z',
      isSample: false,
      outputLanguage: 'en',
      docType: 'rental_agreement',
      docTypeConfidence: 0.9,
      summary: 'Summary',
      extractedText: 'Text',
      extractedTextTruncated: false,
      facts: makeEmptyFacts(),
      keyTerms: [],
      clauses: [],
      missing: [],
      scamSignals: [],
      questionsToAsk: ['Q1', 'Q2', 'Q3'],
      negotiationMessage: 'Msg',
      keyDates: [],
      glossary: [],
      rules: { hits: [], score: 0, verdict: 'sign' },
      calculators: [],
      disclaimer: 'Information, not legal advice.',
    };

    const saved = saveResult(sample, 'hash-1');
    expect(saved.persisted).toBe(false);
    expect(loadResult()?.id).toBe('r1');
  });
});

describe('P3a rules engine', () => {
  it('evaluates RENT-01..RENT-08 thresholds and skips null inputs', () => {
    const empty = evaluateRules({
      docType: 'rental_agreement',
      facts: makeEmptyFacts(),
      clauses: [],
      missing: [],
      scamSignals: [],
    });
    expect(empty.hits).toHaveLength(0);
    expect(empty.score).toBe(0);
    expect(empty.verdict).toBe('sign');

    const risky = evaluateRules({
      docType: 'rental_agreement',
      facts: {
        ...makeEmptyFacts(),
        monthlyRent: 25000,
        securityDeposit: 250000, // 10x -> RENT-01 risk (22)
        lockInMonths: 11, // >=11 -> RENT-02 risk (18)
        noticeDays: 95, // >90 -> RENT-03 risk (15)
        annualHikePercent: 12, // >10 -> RENT-04 risk (15)
        exitPenaltyType: 'remaining_rent', // -> RENT-05 risk (18)
      },
      clauses: [
        {
          id: 'c1',
          title: 'Deductions',
          quote: 'q',
          plainMeaning: 'p',
          severity: 'caution',
          tag: 'unilateral_deductions', // RENT-07 (10)
          quoteVerified: true,
        },
        {
          id: 'c2',
          title: 'Entry',
          quote: 'q',
          plainMeaning: 'p',
          severity: 'caution',
          tag: 'entry_without_notice', // RENT-08 (8)
          quoteVerified: true,
        },
      ],
      missing: [
        { id: 'deposit_refund_timeline', label: 'l', why: 'w' }, // RENT-06 (14)
        { id: 'repair_responsibility', label: 'l', why: 'w' }, // MISS-01 (5)
      ],
      scamSignals: [],
    });

    const ids = risky.hits.map((h) => h.ruleId);
    expect(ids).toEqual([
      'RENT-01',
      'RENT-02',
      'RENT-03',
      'RENT-04',
      'RENT-05',
      'RENT-06',
      'RENT-07',
      'RENT-08',
      'MISS-01',
    ]);
    expect(risky.score).toBe(100); // capped at 100
    expect(risky.verdict).toBe('walk_away');
  });

  it('caps MISS-01 at 15 and checks verdict boundaries 29/30/59/60', () => {
    const missRes = evaluateRules({
      docType: 'other',
      facts: makeEmptyFacts(),
      clauses: [],
      missing: [
        { id: 'm1', label: '1', why: '1' },
        { id: 'm2', label: '2', why: '2' },
        { id: 'm3', label: '3', why: '3' },
        { id: 'm4', label: '4', why: '4' },
      ],
      scamSignals: [],
    });
    expect(missRes.score).toBe(15);

    expect(
      computeScoreAndVerdict(
        [{ ruleId: 'R', severity: 'caution', weight: 29, params: {} }],
        [],
      ).verdict,
    ).toBe('sign');
    expect(
      computeScoreAndVerdict(
        [{ ruleId: 'R', severity: 'caution', weight: 30, params: {} }],
        [],
      ).verdict,
    ).toBe('negotiate');
    expect(
      computeScoreAndVerdict(
        [{ ruleId: 'R', severity: 'caution', weight: 59, params: {} }],
        [],
      ).verdict,
    ).toBe('negotiate');
    expect(
      computeScoreAndVerdict(
        [{ ruleId: 'R', severity: 'risk', weight: 60, params: {} }],
        [],
      ).verdict,
    ).toBe('walk_away');
  });

  it('NEGATIVE: unverified risk clause never adds +6 bonus', () => {
    const res = computeScoreAndVerdict([], [
      {
        id: 'c1',
        title: 'Fake',
        quote: 'fake',
        plainMeaning: 'fake',
        severity: 'risk',
        tag: null,
        quoteVerified: false,
      },
    ]);
    expect(res.score).toBe(0);
    expect(res.verdict).toBe('sign');
  });

  it('defines all rule IDs in i18n.ts for en, hi, and kn', () => {
    const required = [
      'RENT-01',
      'RENT-02',
      'RENT-03',
      'RENT-04',
      'RENT-05',
      'RENT-06',
      'RENT-07',
      'RENT-08',
      'MISS-01',
    ];
    for (const lang of LANGS) {
      for (const id of required) {
        expect(RULE_MESSAGES[lang][id]?.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('P3b calculators', () => {
  it('formats INR with Indian digit grouping', () => {
    expect(formatINR(250000)).toBe('₹2,50,000');
    expect(formatINR(0)).toBe('₹0');
  });

  it('computes rental exit cost for remaining_rent, fixed_months, none, unclear, and m > lockInMonths', () => {
    const riskyFacts: Facts = {
      ...makeEmptyFacts(),
      monthlyRent: 25000,
      securityDeposit: 250000,
      agreementMonths: 11,
      lockInMonths: 11,
      exitPenaltyType: 'remaining_rent',
    };
    const res = calculateRental(riskyFacts);
    expect(res).toHaveLength(1);
    expect(res[0].outputs.exitCostMonth4).toBe(175000);
    expect(res[0].outputs.depositAtRisk).toBe(250000);

    expect(
      computeRentalExitCostForMonth(
        {
          ...riskyFacts,
          exitPenaltyType: 'fixed_months',
          exitPenaltyMonths: 2,
        },
        4,
      ),
    ).toBe(50000);

    expect(
      computeRentalExitCostForMonth(
        { ...riskyFacts, exitPenaltyType: 'none' },
        4,
      ),
    ).toBe(0);

    expect(
      computeRentalExitCostForMonth(
        { ...riskyFacts, exitPenaltyType: 'unclear' },
        4,
      ),
    ).toBeNull();

    expect(
      computeRentalExitCostForMonth(
        { ...riskyFacts, lockInMonths: 3 },
        4,
      ),
    ).toBe(0);
  });

  it('NEGATIVE: returns empty calculator array when monthlyRent is null', () => {
    expect(calculateRental(makeEmptyFacts())).toEqual([]);
  });
});
