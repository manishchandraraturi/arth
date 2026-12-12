import type { BillingCycle, CalculatorResult, Facts } from '@/lib/types';

const CYCLES_PER_YEAR: Record<BillingCycle, number | null> = {
  weekly: 52,
  monthly: 12,
  quarterly: 4,
  yearly: 1,
  one_time: null,
  unclear: null,
};

export function calculateSubscription(facts: Facts): CalculatorResult[] {
  if (facts.price === null || facts.price < 0) {
    return [];
  }

  const cycle = facts.billingCycle ?? 'unclear';
  const cyclesPerYear = CYCLES_PER_YEAR[cycle];
  const yearlyCost =
    cyclesPerYear !== null ? facts.price * cyclesPerYear : null;

  return [
    {
      kind: 'subscription',
      inputs: {
        price: facts.price,
        billingCycle: cycle,
      },
      outputs: {
        yearlyCost,
      },
      notes:
        yearlyCost === null
          ? ['Recurring yearly cost cannot be calculated for this billing cycle.']
          : [],
    },
  ];
}
