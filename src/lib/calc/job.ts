import type { CalculatorResult, Clause, Facts } from '@/lib/types';

export function calculateJob(
  facts: Facts,
  clauses: Clause[] = [],
): CalculatorResult[] {
  if (facts.ctcAnnual === null || facts.ctcAnnual <= 0) {
    return [];
  }

  const variableAtRisk = facts.variableAnnual ?? 0;
  const fixedAnnual =
    facts.fixedAnnual ?? Math.max(0, facts.ctcAnnual - variableAtRisk);
  const monthlyFixed = fixedAnnual / 12;
  const guaranteedShare = fixedAnnual / facts.ctcAnnual;
  const bondExposure = facts.bondPenaltyAmount ?? 0;

  const hasUnpaidNotice = clauses.some((c) => c.tag === 'unpaid_notice');
  const unpaidNoticeLoss =
    hasUnpaidNotice && facts.noticePeriodDays !== null
      ? monthlyFixed * (facts.noticePeriodDays / 30)
      : 0;

  return [
    {
      kind: 'job',
      inputs: {
        ctcAnnual: facts.ctcAnnual,
        fixedAnnual,
        variableAnnual: variableAtRisk,
        bondPenaltyAmount: bondExposure,
        noticePeriodDays: facts.noticePeriodDays,
      },
      outputs: {
        monthlyFixed: Math.round(monthlyFixed),
        guaranteedShare: Number(guaranteedShare.toFixed(2)),
        variableAtRisk,
        bondExposure,
        unpaidNoticeLoss: Math.round(unpaidNoticeLoss),
      },
      notes: ['Not your in-hand salary. Tax and PF are not calculated.'],
    },
  ];
}
