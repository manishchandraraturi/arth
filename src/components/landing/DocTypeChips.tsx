'use client';

import type { DocType, Lang } from '@/lib/types';
import { getCopy } from '@/lib/i18n';

export type DocTypeOption = 'auto' | DocType;

const CHIP_ORDER: DocTypeOption[] = [
  'auto',
  'rental_agreement',
  'job_offer',
  'loan_agreement',
  'insurance_policy',
  'terms_conditions',
];

export interface DocTypeChipsProps {
  lang: Lang;
  value: DocTypeOption;
  onChange: (value: DocTypeOption) => void;
}

export function DocTypeChips({ lang, value, onChange }: DocTypeChipsProps) {
  const copy = getCopy(lang);

  return (
    <div
      role="group"
      aria-label="Document type"
      className="flex flex-wrap items-center gap-2"
    >
      {CHIP_ORDER.map((option) => {
        const selected = value === option;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option)}
            className={[
              'h-8 px-3 border text-[11px] font-medium uppercase tracking-[0.02em] rounded-none cursor-pointer transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
              selected
                ? 'bg-ink text-bg border-ink'
                : 'bg-transparent text-ink-2 border-ink-2 hover:text-ink hover:border-ink',
            ].join(' ')}
          >
            {copy.docTypes[option]}
          </button>
        );
      })}
    </div>
  );
}
