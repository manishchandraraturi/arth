import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { AnalysisResult, Facts } from '@/lib/types';
import { calculateRental } from '@/lib/calc/rental';
import { DISCLAIMER } from '@/lib/i18n';
import { VerdictCard } from '@/components/result/VerdictCard';
import { KeyTermsCard } from '@/components/result/KeyTermsCard';
import { RedFlagList } from '@/components/result/RedFlagList';
import { CalculatorPanel } from '@/components/result/CalculatorPanel';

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
  score: number,
  verdict: 'sign' | 'negotiate' | 'walk_away',
): AnalysisResult {
  return {
    id: 'res-1',
    createdAt: '2026-12-12T00:00:00.000Z',
    isSample: false,
    outputLanguage: 'en',
    docType: 'rental_agreement',
    docTypeConfidence: 0.95,
    summary: 'Plain summary of the rental agreement.',
    extractedText: 'Monthly rent is Rs 25,000.',
    extractedTextTruncated: false,
    facts: makeEmptyFacts(),
    keyTerms: [],
    clauses: [],
    missing: [],
    scamSignals: [],
    questionsToAsk: ['Q1', 'Q2', 'Q3'],
    negotiationMessage: 'Could we adjust the deposit?',
    keyDates: [],
    glossary: [],
    rules: { hits: [], score, verdict },
    calculators: [],
    disclaimer: DISCLAIMER.en,
  };
}

describe('P3c Result page components', () => {
  it('VerdictCard renders sign, negotiate, and walk_away states with score and disclaimer', () => {
    const signHtml = renderToStaticMarkup(
      React.createElement(VerdictCard, {
        result: makeResult(18, 'sign'),
        lang: 'en',
        onLangChange: () => {},
      }),
    );
    expect(signHtml).toContain('18');
    expect(signHtml).toContain('/100');
    expect(signHtml).toContain('Sign');
    expect(signHtml).toContain(DISCLAIMER.en);

    const negHtml = renderToStaticMarkup(
      React.createElement(VerdictCard, {
        result: makeResult(45, 'negotiate'),
        lang: 'en',
        onLangChange: () => {},
      }),
    );
    expect(negHtml).toContain('45');
    expect(negHtml).toContain('Negotiate');

    const walkHtml = renderToStaticMarkup(
      React.createElement(VerdictCard, {
        result: makeResult(78, 'walk_away'),
        lang: 'en',
        onLangChange: () => {},
      }),
    );
    expect(walkHtml).toContain('78');
    expect(walkHtml).toContain('Walk away');
  });

  it('CalculatorPanel renders ₹1,75,000 at default month 4 for risky rental fixture', () => {
    const calculators = calculateRental({
      ...makeEmptyFacts(),
      monthlyRent: 25000,
      securityDeposit: 250000,
      agreementMonths: 11,
      lockInMonths: 11,
      exitPenaltyType: 'remaining_rent',
    });

    const html = renderToStaticMarkup(
      React.createElement(CalculatorPanel, { calculators, lang: 'en' }),
    );
    expect(html).toContain('₹1,75,000');
    expect(html).toContain('Leaving in month 4 costs ₹1,75,000');
  });

  it('NEGATIVE: RedFlagList shows unverified badge and KeyTermsCard shows NOT FOUND IN YOUR DOCUMENT', () => {
    const flagsHtml = renderToStaticMarkup(
      React.createElement(RedFlagList, {
        clauses: [
          {
            id: 'c1',
            title: 'Unverified clause',
            quote: 'Some invented quote',
            plainMeaning: 'Explanation',
            severity: 'caution',
            tag: null,
            quoteVerified: false,
          },
        ],
        hits: [],
        lang: 'en',
      }),
    );
    expect(flagsHtml).toContain('QUOTE NOT VERIFIED — CHECK THE ORIGINAL');

    const termsHtml = renderToStaticMarkup(
      React.createElement(KeyTermsCard, {
        keyTerms: [
          {
            key: 'deposit',
            label: 'Security deposit',
            value: '',
            sourceQuote: null,
          },
        ],
        lang: 'en',
      }),
    );
    expect(termsHtml).toContain('NOT FOUND IN YOUR DOCUMENT');
  });

  it('contains zero hex colour literals in src/components/result/', () => {
    const dir = path.resolve(process.cwd(), 'src/components/result');
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.ts') || f.endsWith('.tsx'));
    expect(files.length).toBeGreaterThan(0);

    const hexRegex = /#[0-9a-fA-F]{3,6}\b/g;
    for (const file of files) {
      const content = fs.readFileSync(path.join(dir, file), 'utf8');
      const matches = content.match(hexRegex);
      expect(matches, `Found hex colour in ${file}: ${matches}`).toBeNull();
    }
  });
});
