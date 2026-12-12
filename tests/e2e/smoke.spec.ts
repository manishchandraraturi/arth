import { expect, test } from '@playwright/test';

test.describe('Arth 375px mobile smoke', () => {
  test('landing loads with zero horizontal scroll and UploadBox is keyboard accessible', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByText("Know what you're signing.")).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);

    const uploadRegion = page.getByRole('region', {
      name: 'Upload your document',
    });
    await uploadRegion.focus();
    await expect(uploadRegion).toBeFocused();
  });

  test('/privacy loads with honest privacy text', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page.getByRole('heading', { name: 'Privacy' })).toBeVisible();
    await expect(
      page.getByText("Your document is sent to Google's Gemini API"),
    ).toBeVisible();
  });

  test('/result renders cleanly when sessionStorage is populated', async ({
    page,
  }) => {
    await page.goto('/');
    await page.evaluate(() => {
      const sample = {
        id: 'e2e-1',
        createdAt: '2026-12-12T00:00:00.000Z',
        isSample: false,
        outputLanguage: 'en',
        docType: 'rental_agreement',
        docTypeConfidence: 0.95,
        summary: 'Standard rental agreement.',
        extractedText: 'Monthly rent is Rs 25,000.',
        extractedTextTruncated: false,
        facts: {
          monthlyRent: 25000,
          securityDeposit: 250000,
          agreementMonths: 11,
          lockInMonths: 11,
          noticeDays: 90,
          annualHikePercent: 12,
          exitPenaltyType: 'remaining_rent',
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
        },
        keyTerms: [],
        clauses: [],
        missing: [],
        scamSignals: [],
        questionsToAsk: ['Q1', 'Q2', 'Q3'],
        negotiationMessage: 'Please clarify deposit refund.',
        keyDates: [],
        glossary: [],
        rules: { hits: [], score: 78, verdict: 'walk_away' },
        calculators: [],
        disclaimer: 'Information, not legal advice.',
      };
      window.sessionStorage.setItem('arth:result:v1', JSON.stringify(sample));
    });

    await page.goto('/result');
    await expect(page.getByText('Walk away')).toBeVisible();
    await expect(page.getByText('78')).toBeVisible();
  });
});
