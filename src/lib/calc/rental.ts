import type { CalculatorResult, Facts } from '@/lib/types';

export function computeRentalExitCostForMonth(
  facts: Facts,
  month: number,
): number | null {
  if (facts.monthlyRent === null || facts.monthlyRent <= 0) {
    return null;
  }
  const lockInMonths = facts.lockInMonths ?? 0;
  if (month > lockInMonths) {
    return 0;
  }

  switch (facts.exitPenaltyType) {
    case 'remaining_rent':
      return (lockInMonths - month) * facts.monthlyRent;
    case 'fixed_months':
      return facts.exitPenaltyMonths !== null
        ? facts.exitPenaltyMonths * facts.monthlyRent
        : null;
    case 'none':
      return 0;
    case 'unclear':
    default:
      return null;
  }
}

export function calculateRental(facts: Facts): CalculatorResult[] {
  if (facts.monthlyRent === null || facts.monthlyRent <= 0) {
    return [];
  }

  const agreementMonths =
    facts.agreementMonths !== null && facts.agreementMonths > 0
      ? facts.agreementMonths
      : 11;
  const lockInMonths = facts.lockInMonths ?? 0;

  const exitCostByMonth: number[] = [];
  let hasUnclearCost = false;

  for (let m = 1; m <= agreementMonths; m++) {
    const cost = computeRentalExitCostForMonth(facts, m);
    if (cost === null) {
      hasUnclearCost = true;
      exitCostByMonth.push(0);
    } else {
      exitCostByMonth.push(cost);
    }
  }

  const defaultMonth = Math.min(4, agreementMonths);
  const exitCostMonth4 = hasUnclearCost
    ? computeRentalExitCostForMonth(facts, defaultMonth)
    : (exitCostByMonth[defaultMonth - 1] ?? 0);

  const depositAtRisk =
    facts.depositRefundDays === null ? facts.securityDeposit : 0;

  const notes: string[] = [];
  if (hasUnclearCost) {
    notes.push('Exit penalty is unclear in your document.');
  }
  if (facts.depositRefundDays === null && facts.securityDeposit !== null) {
    notes.push('No deposit refund timeline is stated.');
  }

  return [
    {
      kind: 'rental_exit',
      inputs: {
        monthlyRent: facts.monthlyRent,
        securityDeposit: facts.securityDeposit,
        agreementMonths,
        lockInMonths,
        exitPenaltyType: facts.exitPenaltyType ?? 'unclear',
        exitPenaltyMonths: facts.exitPenaltyMonths,
      },
      outputs: {
        exitCostMonth4,
        depositAtRisk,
        exitCostByMonth,
      },
      notes,
    },
  ];
}
