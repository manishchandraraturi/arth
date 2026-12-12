'use client';

import { useState } from 'react';
import type { AnalysisResult, Lang, Verdict } from '@/lib/types';
import { DISCLAIMER, RESULT_COPY } from '@/lib/i18n';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import { LanguageSwitch } from '@/components/layout/LanguageSwitch';

const VERDICT_SQUARE_CLASSES: Record<Verdict, string> = {
  sign: 'bg-success',
  negotiate: 'bg-warning',
  walk_away: 'bg-error',
};

export interface VerdictCardProps {
  result: AnalysisResult;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
}

export function VerdictCard({ result, lang, onLangChange }: VerdictCardProps) {
  const copy = RESULT_COPY[lang];
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleCopyMessage = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(result.negotiationMessage);
        setToastMsg(copy.actions.copiedToast);
      }
    } catch {
      // Clipboard unavailable; ignore safely
    }
  };

  return (
    <Card lang={lang}>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex items-baseline gap-2">
          <span className="tabular-nums text-[clamp(96px,14vw,200px)] font-medium leading-[0.9] tracking-[-0.04em] text-ink">
            {result.rules.score}
          </span>
          <span className="font-mono text-2xl text-ink-2">/100</span>
        </div>

        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className={`inline-block h-6 w-6 shrink-0 ${VERDICT_SQUARE_CLASSES[result.rules.verdict]}`}
          />
          <h1 className="text-[clamp(44px,6vw,96px)] font-medium leading-[0.95] tracking-[-0.04em] text-ink">
            {copy.verdicts[result.rules.verdict]}
          </h1>
        </div>
      </div>

      <p className="mt-6 max-w-3xl text-[18px] leading-[1.5] text-ink-2">
        {result.summary}
      </p>

      <p className="mt-4 font-mono text-xs text-ink-2">{DISCLAIMER[lang]}</p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-grid-line pt-4">
        <div className="flex flex-wrap items-center gap-6">
          <Button
            variant="link"
            disabled
            title={copy.actions.addedInPhase4}
            className="text-sm uppercase"
          >
            {copy.actions.readAloud}
          </Button>
          <Button
            variant="link"
            disabled
            title={copy.actions.addedInPhase4}
            className="text-sm uppercase"
          >
            {copy.actions.signingCard}
          </Button>
          <Button
            variant="link"
            onClick={handleCopyMessage}
            className="text-sm uppercase"
          >
            {copy.actions.copyMessage}
          </Button>
        </div>

        <LanguageSwitch lang={lang} onChange={onLangChange} />
      </div>

      <Toast message={toastMsg} onDismiss={() => setToastMsg(null)} />
    </Card>
  );
}
