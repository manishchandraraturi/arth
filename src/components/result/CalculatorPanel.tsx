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
  const rentalCalc = calculators.find((c) => c.kind === 'rental_exit');

  const agreementMonths =
    typeof rentalCalc?.inputs.agreementMonths === 'number' &&
    rentalCalc.inputs.agreementMonths > 0
      ? rentalCalc.inputs.agreementMonths
      : 11;

  const defaultMonth = Math.min(4, agreementMonths);
  const [month, setMonth] = useState<number>(defaultMonth);

  if (!rentalCalc) {
    return null;
  }

  const series = Array.isArray(rentalCalc.outputs.exitCostByMonth)
    ? rentalCalc.outputs.exitCostByMonth
    : [];
  const exitPenaltyType = rentalCalc.inputs.exitPenaltyType;
  const isUnclear = exitPenaltyType === 'unclear';

  const costForMonth = isUnclear ? null : (series[month - 1] ?? null);
  const formattedCost =
    costForMonth !== null ? formatINR(costForMonth) : copy.calculator.unclear;

  const depositAtRisk =
    typeof rentalCalc.outputs.depositAtRisk === 'number' &&
    rentalCalc.outputs.depositAtRisk > 0
      ? rentalCalc.outputs.depositAtRisk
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
        {copy.calculator.leavingCost(month, formattedCost)}
      </p>

      <div className="mt-6 flex flex-col gap-2">
        <label
          htmlFor="rental-exit-month"
          className="font-mono text-xs uppercase tracking-[0.02em] text-ink-label"
        >
          {copy.calculator.sliderLabel}: {month}
        </label>
        <input
          id="rental-exit-month"
          type="range"
          min={1}
          max={agreementMonths}
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="w-full accent-accent-strong cursor-pointer"
        />
      </div>

      {depositAtRisk !== null ? (
        <p className="mt-4 font-mono text-sm text-ink">
          {copy.calculator.depositAtRisk(formatINR(depositAtRisk))}
        </p>
      ) : null}

      {rentalCalc.notes.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-1 text-sm text-ink-2">
          {rentalCalc.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}
