'use client';

import type { Clause, Lang, RuleHit, Severity } from '@/lib/types';
import { RESULT_COPY, RULE_MESSAGES } from '@/lib/i18n';
import { Card } from '@/components/ui/Card';
import { Tag } from '@/components/ui/Tag';

const SEVERITY_ORDER: Record<Severity, number> = {
  risk: 0,
  caution: 1,
  info: 2,
};

export interface RedFlagListProps {
  clauses: Clause[];
  hits: RuleHit[];
  lang: Lang;
}

export function RedFlagList({ clauses, hits, lang }: RedFlagListProps) {
  const copy = RESULT_COPY[lang];
  const ruleMessages = RULE_MESSAGES[lang];

  const sortedClauses = [...clauses].sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  );
  const sortedHits = [...hits].sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  );

  return (
    <Card lang={lang}>
      <h2 className="text-[22px] font-medium leading-tight text-ink">
        {copy.sections.redFlags}
      </h2>

      {sortedHits.length > 0 ? (
        <ul className="mt-4 divide-y divide-grid-line border-t border-grid-line">
          {sortedHits.map((hit, idx) => (
            <li
              key={`${hit.ruleId}-${idx}`}
              className="py-3 flex flex-wrap items-center gap-3"
            >
              <Tag severity={hit.severity}>{hit.severity}</Tag>
              <span className="font-mono text-xs text-ink-label">
                {hit.ruleId}
              </span>
              <span className="text-sm text-ink-2">
                {ruleMessages[hit.ruleId] ?? hit.ruleId}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {sortedClauses.length === 0 ? (
        <p className="mt-4 text-sm text-ink-2">{copy.emptyFlags}</p>
      ) : (
        <ul className="mt-6 divide-y divide-grid-line border-t border-grid-line">
          {sortedClauses.map((clause) => (
            <li key={clause.id} className="py-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <Tag severity={clause.severity}>{clause.severity}</Tag>
                {!clause.quoteVerified ? (
                  <span className="border border-warning px-2 py-0.5 font-mono text-[11px] uppercase text-warning">
                    {copy.quoteNotVerified}
                  </span>
                ) : null}
              </div>

              <h3 className="text-[22px] font-medium leading-tight text-ink">
                {clause.title}
              </h3>

              <p className="text-[16px] leading-[1.55] text-ink-2">
                {clause.plainMeaning}
              </p>

              <blockquote className="border-l-[3px] border-accent-strong pl-4 font-mono text-[14px] leading-relaxed text-ink">
                {clause.quote}
              </blockquote>

              {clause.quoteVerified ? (
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById(`clause-${clause.id}`);
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        el.focus();
                      }
                    }}
                    className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.02em] text-ink-nav underline-offset-4 hover:underline"
                  >
                    • SHOW IN DOCUMENT
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
