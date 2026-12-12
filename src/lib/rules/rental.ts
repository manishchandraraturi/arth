import type { Clause, Facts, MissingItem, RuleHit } from '@/lib/types';

export const RENTAL_COVERED_MISSING_IDS = new Set([
  'deposit_refund_timeline',
  'deduction_itemisation',
]);

export function evaluateRentalRules(params: {
  facts: Facts;
  clauses: Clause[];
  missing: MissingItem[];
}): RuleHit[] {
  const { facts, clauses, missing } = params;
  const hits: RuleHit[] = [];
  const missingIds = new Set(missing.map((m) => m.id));
  const clauseTags = new Set(
    clauses.map((c) => c.tag).filter((t): t is string => t !== null),
  );

  // RENT-01
  if (
    facts.monthlyRent !== null &&
    facts.monthlyRent > 0 &&
    facts.securityDeposit !== null
  ) {
    const depositMonths = Number(
      (facts.securityDeposit / facts.monthlyRent).toFixed(1),
    );
    if (depositMonths >= 10) {
      hits.push({
        ruleId: 'RENT-01',
        severity: 'risk',
        weight: 22,
        params: { depositMonths },
      });
    } else if (depositMonths >= 6) {
      hits.push({
        ruleId: 'RENT-01',
        severity: 'caution',
        weight: 12,
        params: { depositMonths },
      });
    }
  }

  // RENT-02
  if (facts.lockInMonths !== null) {
    if (facts.lockInMonths >= 11) {
      hits.push({
        ruleId: 'RENT-02',
        severity: 'risk',
        weight: 18,
        params: { lockInMonths: facts.lockInMonths },
      });
    } else if (facts.lockInMonths >= 6) {
      hits.push({
        ruleId: 'RENT-02',
        severity: 'caution',
        weight: 10,
        params: { lockInMonths: facts.lockInMonths },
      });
    }
  }

  // RENT-03
  if (facts.noticeDays !== null) {
    if (facts.noticeDays > 90) {
      hits.push({
        ruleId: 'RENT-03',
        severity: 'risk',
        weight: 15,
        params: { noticeDays: facts.noticeDays },
      });
    } else if (facts.noticeDays > 60) {
      hits.push({
        ruleId: 'RENT-03',
        severity: 'caution',
        weight: 8,
        params: { noticeDays: facts.noticeDays },
      });
    }
  }

  // RENT-04
  if (facts.annualHikePercent !== null) {
    if (facts.annualHikePercent > 10) {
      hits.push({
        ruleId: 'RENT-04',
        severity: 'risk',
        weight: 15,
        params: { annualHikePercent: facts.annualHikePercent },
      });
    } else if (facts.annualHikePercent > 5) {
      hits.push({
        ruleId: 'RENT-04',
        severity: 'caution',
        weight: 8,
        params: { annualHikePercent: facts.annualHikePercent },
      });
    }
  }

  // RENT-05
  if (facts.exitPenaltyType === 'remaining_rent') {
    hits.push({
      ruleId: 'RENT-05',
      severity: 'risk',
      weight: 18,
      params: { exitPenaltyType: 'remaining_rent' },
    });
  } else if (
    facts.exitPenaltyType === 'fixed_months' &&
    facts.exitPenaltyMonths !== null &&
    facts.exitPenaltyMonths > 2
  ) {
    hits.push({
      ruleId: 'RENT-05',
      severity: 'risk',
      weight: 15,
      params: {
        exitPenaltyType: 'fixed_months',
        exitPenaltyMonths: facts.exitPenaltyMonths,
      },
    });
  } else if (facts.exitPenaltyType === 'unclear') {
    hits.push({
      ruleId: 'RENT-05',
      severity: 'caution',
      weight: 6,
      params: { exitPenaltyType: 'unclear' },
    });
  }

  // RENT-06
  if (missingIds.has('deposit_refund_timeline')) {
    hits.push({
      ruleId: 'RENT-06',
      severity: 'risk',
      weight: 14,
      params: {},
    });
  }

  // RENT-07
  if (
    missingIds.has('deduction_itemisation') ||
    clauseTags.has('unilateral_deductions')
  ) {
    hits.push({
      ruleId: 'RENT-07',
      severity: 'caution',
      weight: 10,
      params: {},
    });
  }

  // RENT-08
  if (clauseTags.has('entry_without_notice')) {
    hits.push({
      ruleId: 'RENT-08',
      severity: 'caution',
      weight: 8,
      params: {},
    });
  }

  return hits;
}
