import type { CalculatorResult, Facts } from '@/lib/types';

export function computeLoanMetrics(params: {
  principal: number;
  annualRatePercent: number;
  tenureMonths: number;
  processingFeePercent?: number | null;
  prepaymentPenaltyPercent?: number | null;
  prepayMonth?: number;
}): {
  emi: number;
  totalInterest: number;
  processingFee: number;
  totalExtraCost: number;
  prepaymentChargeByMonth: number[];
  prepaymentChargeAtDefault: number;
} {
  const {
    principal,
    annualRatePercent,
    tenureMonths,
    processingFeePercent = 0,
    prepaymentPenaltyPercent = 0,
  } = params;

  const r = annualRatePercent / 1200;
  const n = tenureMonths;

  let emi: number;
  if (r === 0) {
    emi = principal / n;
  } else {
    const powN = Math.pow(1 + r, n);
    emi = (principal * r * powN) / (powN - 1);
  }

  const totalInterest = emi * n - principal;
  const processingFee = (principal * (processingFeePercent ?? 0)) / 100;
  const totalExtraCost = totalInterest + processingFee;

  const prepaymentChargeByMonth: number[] = [];
  const penaltyPct = prepaymentPenaltyPercent ?? 0;

  for (let k = 1; k <= n; k++) {
    let outstanding: number;
    if (r === 0) {
      outstanding = (principal * (n - k)) / n;
    } else {
      const powN = Math.pow(1 + r, n);
      const powK = Math.pow(1 + r, k);
      outstanding = (principal * (powN - powK)) / (powN - 1);
    }
    prepaymentChargeByMonth.push((outstanding * penaltyPct) / 100);
  }

  const defaultK = Math.min(params.prepayMonth ?? 12, n);
  const prepaymentChargeAtDefault = prepaymentChargeByMonth[defaultK - 1] ?? 0;

  return {
    emi,
    totalInterest,
    processingFee,
    totalExtraCost,
    prepaymentChargeByMonth,
    prepaymentChargeAtDefault,
  };
}

export function calculateLoan(facts: Facts): CalculatorResult[] {
  if (
    facts.principal === null ||
    facts.principal <= 0 ||
    facts.tenureMonths === null ||
    facts.tenureMonths <= 0 ||
    facts.annualRatePercent === null
  ) {
    return [];
  }

  const metrics = computeLoanMetrics({
    principal: facts.principal,
    annualRatePercent: facts.annualRatePercent,
    tenureMonths: facts.tenureMonths,
    processingFeePercent: facts.processingFeePercent,
    prepaymentPenaltyPercent: facts.prepaymentPenaltyPercent,
  });

  return [
    {
      kind: 'loan',
      inputs: {
        principal: facts.principal,
        annualRatePercent: facts.annualRatePercent,
        tenureMonths: facts.tenureMonths,
        processingFeePercent: facts.processingFeePercent ?? 0,
        prepaymentPenaltyPercent: facts.prepaymentPenaltyPercent ?? 0,
      },
      outputs: {
        emi: Number(metrics.emi.toFixed(2)),
        totalInterest: Number(metrics.totalInterest.toFixed(2)),
        processingFee: Number(metrics.processingFee.toFixed(2)),
        totalExtraCost: Number(metrics.totalExtraCost.toFixed(2)),
        prepaymentChargeAtDefault: Number(
          metrics.prepaymentChargeAtDefault.toFixed(2),
        ),
        prepaymentChargeByMonth: metrics.prepaymentChargeByMonth.map((v) =>
          Number(v.toFixed(2)),
        ),
      },
      notes: [],
    },
  ];
}
