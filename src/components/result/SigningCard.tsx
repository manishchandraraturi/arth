import { forwardRef } from 'react';
import type { AnalysisResult, Lang, Verdict } from '@/lib/types';
import { DISCLAIMER, RESULT_COPY } from '@/lib/i18n';
import { LogoMark } from '@/components/layout/LogoMark';

const VERDICT_SQUARE_CLASSES: Record<Verdict, string> = {
  sign: 'bg-success',
  negotiate: 'bg-warning',
  walk_away: 'bg-error',
};

export interface SigningCardProps {
  result: AnalysisResult;
  lang: Lang;
  appUrl: string;
}

export const SigningCard = forwardRef<HTMLDivElement, SigningCardProps>(
  function SigningCard({ result, lang, appUrl }, ref) {
    const copy = RESULT_COPY[lang];
    const topFlags = result.clauses.slice(0, 3).map((c) => c.title);

    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="dots fixed -left-[9999px] top-0 flex h-[1350px] w-[1080px] flex-col justify-between bg-bg p-16 text-ink"
      >
        <div className="flex items-center justify-between border-b border-dotted border-grid-line pb-8">
          <span className="text-[28px] font-semibold uppercase tracking-[0.28em] text-ink">
            ARTH
          </span>
          <LogoMark size={72} animated={false} />
        </div>

        <div className="flex flex-col gap-10">
          <div className="flex items-baseline gap-4">
            <span className="tabular-nums text-[160px] font-medium leading-[0.9] tracking-[-0.04em] text-ink">
              {result.rules.score}
            </span>
            <span className="font-mono text-4xl text-ink-2">/100</span>
          </div>

          <div className="flex items-center gap-6">
            <span
              className={`inline-block h-10 w-10 ${VERDICT_SQUARE_CLASSES[result.rules.verdict]}`}
            />
            <span className="text-[84px] font-medium leading-[0.95] tracking-[-0.04em] text-ink">
              {copy.verdicts[result.rules.verdict]}
            </span>
          </div>

          {topFlags.length > 0 ? (
            <div className="border-t border-grid-line pt-8">
              <p className="font-mono text-xl uppercase tracking-[0.02em] text-ink-label">
                {copy.sections.redFlags}
              </p>
              <ul className="mt-6 flex flex-col gap-4 text-3xl font-medium text-ink">
                {topFlags.map((title, idx) => (
                  <li key={`${idx}-${title}`}>• {title}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="flex items-end justify-between border-t border-dotted border-grid-line pt-8">
          <p className="max-w-2xl font-mono text-xl text-ink-2">
            {DISCLAIMER[lang]}
          </p>
          <span className="font-mono text-xl text-ink-label">{appUrl}</span>
        </div>
      </div>
    );
  },
);
