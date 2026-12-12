'use client';

import { useState } from 'react';
import type { CalculatorResult, Lang } from '@/lib/types';
import { formatINR } from '@/lib/calc/format';
import { RESULT_COPY } from '@/lib/i18n';
import { Card } from '@/components/ui/Card';

export interface CalculatorPanelProps {
  calculators: CalculatorResult[];
  lang: Lang;
}

export function CalculatorPanel({ calculators, lang }: CalculatorPanelProps) {
  const copy = RESULT_COPY[lang];
  const calc = calculators[0];

  const rentalAgreementMonths =
    calc?.kind === 'rental_exit' &&
    typeof calc.inputs.agreementMonths === 'number' &&
    calc.inputs.agreementMonths > 0
      ? calc.inputs.agreementMonths
      : 11;

  const loanTenureMonths =
    calc?.kind === 'loan' &&
    typeof calc.inputs.tenureMonths === 'number' &&
    calc.inputs.tenureMonths > 0
      ? calc.inputs.tenureMonths
      : 12;

  const [rentalMonth, setRentalMonth] = useState<number>(
    Math.min(4, rentalAgreementMonths),
  );
  const [loanMonth, setLoanMonth] = useState<number>(
    Math.min(12, loanTenureMonths),
  );

  if (!calc) {
    return null;
  }

  if (calc.kind === 'rental_exit') {
    const series = Array.isArray(calc.outputs.exitCostByMonth)
      ? calc.outputs.exitCostByMonth
      : [];
    const isUnclear = calc.inputs.exitPenaltyType === 'unclear';
    const costForMonth = isUnclear ? null : (series[rentalMonth - 1] ?? null);
    const formattedCost =
      costForMonth !== null ? formatINR(costForMonth) : copy.calculator.unclear;
    const depositAtRisk =
      typeof calc.outputs.depositAtRisk === 'number' &&
      calc.outputs.depositAtRisk > 0
        ? calc.outputs.depositAtRisk
        : null;

    return (
      <Card lang={lang}>
        <h2 className="text-[22px] font-medium leading-tight text-ink">
          {copy.sections.calculator}
        </h2>
        <p className="mt-4 tabular-nums text-[48px] sm:text-[64px] font-medium leading-none tracking-[-0.03em] text-ink">
          {formattedCost}
        </p>
        <p className="mt-2 text-base text-ink-2">
          {copy.calculator.leavingCost(rentalMonth, formattedCost)}
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <label
            htmlFor="rental-exit-month"
            className="font-mono text-xs uppercase tracking-[0.02em] text-ink-label"
          >
            {copy.calculator.sliderLabel}: {rentalMonth}
          </label>
          <input
            id="rental-exit-month"
            type="range"
            min={1}
            max={rentalAgreementMonths}
            value={rentalMonth}
            onChange={(e) => setRentalMonth(Number(e.target.value))}
            className="w-full accent-accent-strong cursor-pointer"
          />
        </div>
        {depositAtRisk !== null ? (
          <p className="mt-4 font-mono text-sm text-ink">
            {copy.calculator.depositAtRisk(formatINR(depositAtRisk))}
          </p>
        ) : null}
        {calc.notes.length > 0 ? (
          <ul className="mt-3 flex flex-col gap-1 text-sm text-ink-2">
            {calc.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        ) : null}
      </Card>
    );
  }

  if (calc.kind === 'loan') {
    const emi = typeof calc.outputs.emi === 'number' ? calc.outputs.emi : 0;
    const totalInterest =
      typeof calc.outputs.totalInterest === 'number'
        ? calc.outputs.totalInterest
        : 0;
    const totalExtraCost =
      typeof calc.outputs.totalExtraCost === 'number'
        ? calc.outputs.totalExtraCost
        : 0;
    const series = Array.isArray(calc.outputs.prepaymentChargeByMonth)
      ? calc.outputs.prepaymentChargeByMonth
      : [];
    const prepayCharge = series[loanMonth - 1] ?? 0;

    return (
      <Card lang={lang}>
        <h2 className="text-[22px] font-medium leading-tight text-ink">
          Loan cost
        </h2>
        <p className="mt-4 tabular-nums text-[48px] sm:text-[64px] font-medium leading-none tracking-[-0.03em] text-ink">
          {formatINR(emi)}
        </p>
        <p className="mt-2 text-base text-ink-2">Monthly EMI</p>
        <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-grid-line pt-4 text-sm">
          <div>
            <dt className="font-mono text-xs uppercase text-ink-label">
              Total interest
            </dt>
            <dd className="tabular-nums text-lg font-medium text-ink">
              {formatINR(totalInterest)}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase text-ink-label">
              Total extra cost
            </dt>
            <dd className="tabular-nums text-lg font-medium text-ink">
              {formatINR(totalExtraCost)}
            </dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-col gap-2">
          <label
            htmlFor="loan-prepay-month"
            className="font-mono text-xs uppercase tracking-[0.02em] text-ink-label"
          >
            Prepayment charge in month {loanMonth}: {formatINR(prepayCharge)}
          </label>
          <input
            id="loan-prepay-month"
            type="range"
            min={1}
            max={loanTenureMonths}
            value={loanMonth}
            onChange={(e) => setLoanMonth(Number(e.target.value))}
            className="w-full accent-accent-strong cursor-pointer"
          />
        </div>
      </Card>
    );
  }

  if (calc.kind === 'job') {
    const monthlyFixed =
      typeof calc.outputs.monthlyFixed === 'number'
        ? calc.outputs.monthlyFixed
        : 0;
    const variableAtRisk =
      typeof calc.outputs.variableAtRisk === 'number'
        ? calc.outputs.variableAtRisk
        : 0;
    const bondExposure =
      typeof calc.outputs.bondExposure === 'number'
        ? calc.outputs.bondExposure
        : 0;

    return (
      <Card lang={lang}>
        <h2 className="text-[22px] font-medium leading-tight text-ink">
          Guaranteed vs at-risk pay
        </h2>
        <p className="mt-4 tabular-nums text-[48px] sm:text-[64px] font-medium leading-none tracking-[-0.03em] text-ink">
          {formatINR(monthlyFixed)}
        </p>
        <p className="mt-2 text-base text-ink-2">Monthly fixed pay</p>
        <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-grid-line pt-4 text-sm">
          <div>
            <dt className="font-mono text-xs uppercase text-ink-label">
              Variable at risk
            </dt>
            <dd className="tabular-nums text-lg font-medium text-ink">
              {formatINR(variableAtRisk)}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-xs uppercase text-ink-label">
              Bond exposure
            </dt>
            <dd className="tabular-nums text-lg font-medium text-ink">
              {formatINR(bondExposure)}
            </dd>
          </div>
        </dl>
        {calc.notes.map((note) => (
          <p key={note} className="mt-4 font-mono text-xs text-ink-2">
            {note}
          </p>
        ))}
      </Card>
    );
  }

  // subscription
  const yearlyCost =
    typeof calc.outputs.yearlyCost === 'number' ? calc.outputs.yearlyCost : null;
  return (
    <Card lang={lang}>
      <h2 className="text-[22px] font-medium leading-tight text-ink">
        Yearly cost
      </h2>
      <p className="mt-4 tabular-nums text-[48px] sm:text-[64px] font-medium leading-none tracking-[-0.03em] text-ink">
        {yearlyCost !== null ? formatINR(yearlyCost) : copy.calculator.unclear}
      </p>
      {calc.notes.map((note) => (
        <p key={note} className="mt-3 text-sm text-ink-2">
          {note}
        </p>
      ))}
    </Card>
  );
}
