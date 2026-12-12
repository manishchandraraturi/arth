import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ALLOWED_MISSING_IDS_BY_DOC_TYPE,
  ALLOWED_TAGS_BY_DOC_TYPE,
  FACT_FIELDS_BY_DOC_TYPE,
  type Facts,
  type Severity,
} from '@/lib/types';
import { parseAndSanitizeModelOutput } from '@/lib/llm/schema';
import { buildAnalyzeSystemPrompt, getPromptLists } from '@/lib/llm/prompts';
import { verifyQuotes } from '@/lib/llm/verify-quotes';
import { analyzeDocument } from '@/lib/llm/gemini';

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

function makeValidModelOutput() {
  return {
    readable: true,
    unreadableReason: null,
    docType: 'rental_agreement' as const,
    docTypeConfidence: 0.95,
    summary: 'Standard 11-month residential rental agreement.',
    extractedText:
      'Clause 1: Monthly rent is Rs 25,000. Clause 2: Landlord may enter the premises at any time without prior notice.',
    facts: {
      ...makeEmptyFacts(),
      monthlyRent: 25000,
    },
    keyTerms: [
      {
        key: 'monthlyRent',
        label: 'Monthly rent',
        value: '₹25,000',
        sourceQuote: 'Monthly rent is Rs 25,000.',
      },
    ],
    clauses: [
      {
        id: 'c1',
        title: 'Entry without notice',
        quote: 'Landlord may enter the premises at any time without prior notice.',
        plainMeaning: 'The landlord can enter without telling you first.',
        severity: 'risk' as Severity,
        tag: 'entry_without_notice',
      },
    ],
    missing: [
      {
        id: 'deposit_refund_timeline',
        label: 'Deposit refund timeline',
        why: 'No deadline is stated for returning your deposit.',
      },
    ],
    scamSignals: [],
    questionsToAsk: [
      'When will the deposit be refunded?',
      'Will you give 24 hours notice before visiting?',
      'Who pays for major plumbing repairs?',
    ],
    negotiationMessage: 'Could we add a 24-hour notice clause before entry?',
    keyDates: [
      {
        label: 'Rent due',
        isoDate: null,
        rule: '5th of every month',
        sourceQuote: 'Monthly rent is Rs 25,000.',
      },
    ],
    glossary: [{ term: 'Lock-in', meaning: 'Minimum stay period.' }],
  };
}

describe('P2a schema & prompt parity', () => {
  it('accepts valid ModelOutput and coerces unknown tag / drops unknown missing id', () => {
    const raw = makeValidModelOutput();
    raw.clauses.push({
      id: 'c2',
      title: 'Other',
      quote: 'Monthly rent is Rs 25,000.',
      plainMeaning: 'Rent amount.',
      severity: 'info',
      tag: 'invented_unknown_tag',
    });
    raw.missing.push({
      id: 'invented_missing_id',
      label: 'Fake',
      why: 'Fake',
    });

    const res = parseAndSanitizeModelOutput(raw);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.droppedTags).toBe(1);
    expect(res.droppedMissingIds).toBe(1);
    expect(res.data.clauses[1].tag).toBeNull();
    expect(res.data.missing).toHaveLength(1);
  });

  it('rejects invalid shapes', () => {
    const bad = { ...makeValidModelOutput(), questionsToAsk: ['Only one'] };
    const res = parseAndSanitizeModelOutput(bad);
    expect(res.ok).toBe(false);
  });

  it('matches src/lib/types.ts constants in prompt builder', () => {
    const lists = getPromptLists();
    expect(lists.tagsPerDocType).toEqual(ALLOWED_TAGS_BY_DOC_TYPE);
    expect(lists.missingPerDocType).toEqual(ALLOWED_MISSING_IDS_BY_DOC_TYPE);
    expect(lists.factFieldsPerDocType).toEqual(FACT_FIELDS_BY_DOC_TYPE);

    const prompt = buildAnalyzeSystemPrompt('rental_agreement', 'kn');
    expect(prompt).toContain('Kannada (ಕನ್ನಡ)');
    expect(prompt).toContain('rental_agreement');
    expect(prompt).toContain('entry_without_notice');
  });
});

describe('P2a quote verification', () => {
  const extractedText =
    '1. The Tenant shall pay a Security Deposit of Rs. 2,50,000 (Two Lakh Fifty Thousand) on signing. 2. Lock-in period is 6 months.';

  it('verifies exact, punctuation/case-varied, and >=85% ordered token overlap quotes', () => {
    const res = verifyQuotes(extractedText, {
      clauses: [
        {
          id: 'exact',
          title: 'Exact',
          quote: 'Lock-in period is 6 months.',
          plainMeaning: '6 month lock-in.',
          severity: 'caution',
          tag: null,
        },
        {
          id: 'norm',
          title: 'Normalised',
          quote: 'lock in period is 6 months',
          plainMeaning: '6 month lock-in.',
          severity: 'caution',
          tag: null,
        },
        {
          id: 'overlap',
          title: 'Token overlap',
          quote:
            'The Tenant shall pay a Security Deposit of Rs 2 50 000 on signing',
          plainMeaning: 'Deposit.',
          severity: 'risk',
          tag: null,
        },
      ],
      keyTerms: [],
      keyDates: [],
    });

    expect(res.clauses.every((c) => c.quoteVerified)).toBe(true);
    expect(res.clauses[2].severity).toBe('risk');
  });

  it('NEGATIVE: downgrades invented risk quote to caution and nulls unverified sourceQuote', () => {
    const res = verifyQuotes(extractedText, {
      clauses: [
        {
          id: 'fake',
          title: 'Invented',
          quote: 'Landlord can double the rent every single week without reason.',
          plainMeaning: 'Fake clause.',
          severity: 'risk',
          tag: null,
        },
      ],
      keyTerms: [
        {
          key: 'deposit',
          label: 'Deposit',
          value: '₹2,50,000',
          sourceQuote: 'Completely invented source quote.',
        },
      ],
      keyDates: [
        {
          label: 'Start',
          isoDate: null,
          rule: 'On signing',
          sourceQuote: 'Another invented quote.',
        },
      ],
    });

    expect(res.clauses[0].quoteVerified).toBe(false);
    expect(res.clauses[0].severity).toBe('caution');
    expect(res.keyTerms[0].sourceQuote).toBeNull();
    expect(res.keyDates[0].sourceQuote).toBeNull();
  });
});

describe('P2a gemini wrapper', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('returns NOT_CONFIGURED when GEMINI_API_KEY is missing', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    vi.resetModules();
    const { analyzeDocument: freshAnalyze } = await import('@/lib/llm/gemini');

    const res = await freshAnalyze({
      text: 'Sample contract text.',
      docTypeHint: 'auto',
      lang: 'en',
    });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.code).toBe('NOT_CONFIGURED');
    }
  });

  it('maps quota errors to LLM_QUOTA with zero retries', async () => {
    const transport = vi.fn().mockRejectedValue(new Error('429 RESOURCE_EXHAUSTED'));
    const res = await analyzeDocument(
      { text: 'Sample text', docTypeHint: 'auto', lang: 'en' },
      transport,
    );

    expect(transport).toHaveBeenCalledTimes(1);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.code).toBe('LLM_QUOTA');
    }
  });

  it('NEGATIVE: retries invalid JSON once then returns LLM_BAD_OUTPUT', async () => {
    const transport = vi.fn().mockResolvedValue('not valid json {{{');
    const res = await analyzeDocument(
      { text: 'Sample text', docTypeHint: 'auto', lang: 'en' },
      transport,
    );

    expect(transport).toHaveBeenCalledTimes(2);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.code).toBe('LLM_BAD_OUTPUT');
    }
  });

  it('maps readable=false to UNREADABLE_DOCUMENT', async () => {
    const unreadable = {
      ...makeValidModelOutput(),
      readable: false,
      unreadableReason: 'Blurry photo of a blank wall.',
      questionsToAsk: [],
    };
    const transport = vi.fn().mockResolvedValue(JSON.stringify(unreadable));
    const res = await analyzeDocument(
      { text: 'Sample text', docTypeHint: 'auto', lang: 'en' },
      transport,
    );

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.code).toBe('UNREADABLE_DOCUMENT');
      expect(res.error.message).toContain('Blurry photo');
    }
  });
});
