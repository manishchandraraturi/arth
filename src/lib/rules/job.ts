import type { Clause, Facts, MissingItem, RuleHit } from '@/lib/types';

export const JOB_COVERED_MISSING_IDS = new Set(['notice_pay_terms']);

export function evaluateJobRules(params: {
  facts: Facts;
  clauses: Clause[];
  missing: MissingItem[];
  scamSignals: string[];
}): RuleHit[] {
  const { facts, clauses, missing, scamSignals } = params;
  const hits: RuleHit[] = [];
  const missingIds = new Set(missing.map((m) => m.id));
  const clauseTags = new Set(
    clauses.map((c) => c.tag).filter((t): t is string => t !== null),
  );

  // JOB-01
  if (
    facts.ctcAnnual !== null &&
    facts.ctcAnnual > 0 &&
    facts.variableAnnual !== null
  ) {
    const share = facts.variableAnnual / facts.ctcAnnual;
    if (share > 0.5) {
      hits.push({
        ruleId: 'JOB-01',
        severity: 'risk',
        weight: 18,
        params: { variableShare: Number(share.toFixed(2)) },
      });
    } else if (share > 0.3) {
      hits.push({
        ruleId: 'JOB-01',
        severity: 'caution',
        weight: 10,
        params: { variableShare: Number(share.toFixed(2)) },
      });
    }
  }

  // JOB-02
  if (facts.bondMonths !== null) {
    if (facts.bondMonths > 24) {
      hits.push({
        ruleId: 'JOB-02',
        severity: 'risk',
        weight: 22,
        params: { bondMonths: facts.bondMonths },
      });
    } else if (facts.bondMonths >= 12) {
      hits.push({
        ruleId: 'JOB-02',
        severity: 'caution',
        weight: 12,
        params: { bondMonths: facts.bondMonths },
      });
    }
  }

  // JOB-03
  if (
    facts.bondPenaltyAmount !== null &&
    facts.fixedAnnual !== null &&
    facts.fixedAnnual > 0
  ) {
    const monthlyFixed = facts.fixedAnnual / 12;
    if (facts.bondPenaltyAmount >= 6 * monthlyFixed) {
      hits.push({
        ruleId: 'JOB-03',
        severity: 'risk',
        weight: 18,
        params: { bondPenaltyAmount: facts.bondPenaltyAmount },
      });
    } else if (facts.bondPenaltyAmount >= 3 * monthlyFixed) {
      hits.push({
        ruleId: 'JOB-03',
        severity: 'caution',
        weight: 10,
        params: { bondPenaltyAmount: facts.bondPenaltyAmount },
      });
    }
  }

  // JOB-04
  if (facts.noticePeriodDays !== null) {
    if (facts.noticePeriodDays > 90) {
      hits.push({
        ruleId: 'JOB-04',
        severity: 'risk',
        weight: 14,
        params: { noticePeriodDays: facts.noticePeriodDays },
      });
    } else if (facts.noticePeriodDays > 60) {
      hits.push({
        ruleId: 'JOB-04',
        severity: 'caution',
        weight: 8,
        params: { noticePeriodDays: facts.noticePeriodDays },
      });
    }
  }

  // JOB-05
  if (
    facts.feeAskedFromCandidate === true ||
    scamSignals.includes('asks_payment')
  ) {
    hits.push({
      ruleId: 'JOB-05',
      severity: 'risk',
      weight: 40,
      params: {},
    });
  }

  // JOB-05b
  const otherSignals = scamSignals.filter((s) => s !== 'asks_payment');
  if (otherSignals.length > 0) {
    const weight = Math.min(30, otherSignals.length * 10);
    hits.push({
      ruleId: 'JOB-05b',
      severity: 'caution',
      weight,
      params: { count: otherSignals.length },
    });
  }

  // JOB-06
  if (clauseTags.has('unpaid_notice') || missingIds.has('notice_pay_terms')) {
    hits.push({
      ruleId: 'JOB-06',
      severity: 'caution',
      weight: 8,
      params: {},
    });
  }

  return hits;
}
