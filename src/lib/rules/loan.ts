import type { Clause, Facts, RuleHit } from '@/lib/types';

export function evaluateLoanRules(params: {
  facts: Facts;
  clauses: Clause[];
}): RuleHit[] {
  const { facts, clauses } = params;
  const hits: RuleHit[] = [];
  const clauseTags = new Set(
    clauses.map((c) => c.tag).filter((t): t is string => t !== null),
  );

  // LOAN-01
  if (facts.processingFeePercent !== null) {
    if (facts.processingFeePercent > 3) {
      hits.push({
        ruleId: 'LOAN-01',
        severity: 'risk',
        weight: 14,
        params: { processingFeePercent: facts.processingFeePercent },
      });
    } else if (facts.processingFeePercent > 2) {
      hits.push({
        ruleId: 'LOAN-01',
        severity: 'caution',
        weight: 8,
        params: { processingFeePercent: facts.processingFeePercent },
      });
    }
  }

  // LOAN-02
  if (facts.prepaymentPenaltyPercent !== null) {
    if (facts.prepaymentPenaltyPercent > 4) {
      hits.push({
        ruleId: 'LOAN-02',
        severity: 'risk',
        weight: 14,
        params: { prepaymentPenaltyPercent: facts.prepaymentPenaltyPercent },
      });
    } else if (facts.prepaymentPenaltyPercent > 2) {
      hits.push({
        ruleId: 'LOAN-02',
        severity: 'caution',
        weight: 8,
        params: { prepaymentPenaltyPercent: facts.prepaymentPenaltyPercent },
      });
    }
  }

  // LOAN-03
  if (facts.rateType === 'floating') {
    hits.push({
      ruleId: 'LOAN-03',
      severity: 'caution',
      weight: 5,
      params: {},
    });
  }

  // LOAN-04
  if (facts.annualRatePercent !== null) {
    if (facts.annualRatePercent > 24) {
      hits.push({
        ruleId: 'LOAN-04',
        severity: 'risk',
        weight: 20,
        params: { annualRatePercent: facts.annualRatePercent },
      });
    } else if (facts.annualRatePercent > 18) {
      hits.push({
        ruleId: 'LOAN-04',
        severity: 'caution',
        weight: 10,
        params: { annualRatePercent: facts.annualRatePercent },
      });
    }
  }

  // LOAN-05
  if (
    facts.latePenaltyPercentPerMonth !== null &&
    facts.latePenaltyPercentPerMonth > 3
  ) {
    hits.push({
      ruleId: 'LOAN-05',
      severity: 'caution',
      weight: 8,
      params: { latePenaltyPercentPerMonth: facts.latePenaltyPercentPerMonth },
    });
  }

  // LOAN-06
  if (
    facts.insuranceBundled === true ||
    clauseTags.has('forced_insurance_bundle')
  ) {
    hits.push({
      ruleId: 'LOAN-06',
      severity: 'caution',
      weight: 8,
      params: {},
    });
  }

  return hits;
}
