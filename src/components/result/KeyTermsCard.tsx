'use client';

import { useState } from 'react';
import type { KeyTerm, Lang } from '@/lib/types';
import { RESULT_COPY } from '@/lib/i18n';
import { Card } from '@/components/ui/Card';

export interface KeyTermsCardProps {
  keyTerms: KeyTerm[];
  lang: Lang;
}

export function KeyTermsCard({ keyTerms, lang }: KeyTermsCardProps) {
  const copy = RESULT_COPY[lang];
  const [openKey, setOpenKey] = useState<string | null>(null);

  return (
    <Card lang={lang}>
      <h2 className="text-[22px] font-medium leading-tight text-ink">
        {copy.sections.keyTerms}
      </h2>

      {keyTerms.length === 0 ? (
        <p className="mt-4 font-mono text-xs uppercase text-ink-2">
          {copy.notFoundInDoc}
        </p>
      ) : (
        <dl className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {keyTerms.map((term) => {
            const isOpen = openKey === term.key;
            const hasValue = term.value.trim().length > 0;
            return (
              <div
                key={term.key}
                className="border-t border-grid-line pt-4 flex flex-col gap-1"
              >
                <dt className="font-mono text-[12px] uppercase tracking-[0.02em] text-ink-label">
                  {term.label}
                </dt>
                <dd className="tabular-nums text-[22px] font-medium text-ink">
                  {hasValue ? (
                    term.value
                  ) : (
                    <span className="font-mono text-xs uppercase text-ink-2">
                      {copy.notFoundInDoc}
                    </span>
                  )}
                </dd>

                <div className="mt-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenKey(isOpen ? null : term.key)}
                    className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.02em] text-ink-nav underline-offset-4 hover:underline"
                  >
                    {copy.sourceLabel}
                  </button>
                  {isOpen ? (
                    <p className="mt-2 border-l-2 border-accent-strong pl-3 font-mono text-xs text-ink-2">
                      {term.sourceQuote ?? copy.quoteUnavailable}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </dl>
      )}
    </Card>
  );
}
