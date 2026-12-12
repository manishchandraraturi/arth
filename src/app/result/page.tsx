'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LANGS,
  type AnalysisResult,
  type Lang,
  type TranslatablePayload,
} from '@/lib/types';
import type { Result } from '@/lib/errors';
import { env } from '@/lib/env';
import { API_ERROR_MESSAGES, getCopy, RESULT_COPY } from '@/lib/i18n';
import { loadResult, saveResult } from '@/lib/client/session';
import { shareOrDownloadCard } from '@/lib/client/share-card';
import { LANG_STORAGE_KEY } from '@/components/layout/LanguageSwitch';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { Toast } from '@/components/ui/Toast';
import { VerdictCard } from '@/components/result/VerdictCard';
import { KeyTermsCard } from '@/components/result/KeyTermsCard';
import { RedFlagList } from '@/components/result/RedFlagList';
import { MissingList } from '@/components/result/MissingList';
import { CalculatorPanel } from '@/components/result/CalculatorPanel';
import { NegotiationCard } from '@/components/result/NegotiationCard';
import { QuestionsCard } from '@/components/result/QuestionsCard';
import { DatesCard } from '@/components/result/DatesCard';
import { DocumentView } from '@/components/result/DocumentView';
import { SigningCard } from '@/components/result/SigningCard';
import { ScamSignalsCard } from '@/components/result/ScamSignalsCard';

function toTranslatablePayload(result: AnalysisResult): TranslatablePayload {
  const keyTermLabels: Record<string, string> = {};
  for (const term of result.keyTerms) {
    keyTermLabels[term.key] = term.label;
  }
  return {
    summary: result.summary,
    keyTermLabels,
    clauses: result.clauses.map((c) => ({
      id: c.id,
      title: c.title,
      plainMeaning: c.plainMeaning,
    })),
    missing: result.missing.map((m) => ({
      id: m.id,
      label: m.label,
      why: m.why,
    })),
    questionsToAsk: result.questionsToAsk,
    negotiationMessage: result.negotiationMessage,
    keyDates: result.keyDates.map((d) => ({ label: d.label, rule: d.rule })),
    glossary: result.glossary,
  };
}

function mergeTranslation(
  result: AnalysisResult,
  translated: TranslatablePayload,
  lang: Lang,
): AnalysisResult {
  const clauseMap = new Map(translated.clauses.map((c) => [c.id, c]));
  const missingMap = new Map(translated.missing.map((m) => [m.id, m]));

  return {
    ...result,
    outputLanguage: lang,
    summary: translated.summary,
    keyTerms: result.keyTerms.map((t) => ({
      ...t,
      label: translated.keyTermLabels[t.key] ?? t.label,
    })),
    clauses: result.clauses.map((c) => {
      const tr = clauseMap.get(c.id);
      return tr ? { ...c, title: tr.title, plainMeaning: tr.plainMeaning } : c;
    }),
    missing: result.missing.map((m) => {
      const tr = missingMap.get(m.id);
      return tr ? { ...m, label: tr.label, why: tr.why } : m;
    }),
    questionsToAsk: translated.questionsToAsk,
    negotiationMessage: translated.negotiationMessage,
    keyDates: result.keyDates.map((d, i) => ({
      ...d,
      label: translated.keyDates[i]?.label ?? d.label,
      rule: translated.keyDates[i]?.rule ?? d.rule,
    })),
    glossary: translated.glossary,
  };
}

export default function ResultPage() {
  const router = useRouter();
  const signingCardRef = useRef<HTMLDivElement>(null);

  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [checked, setChecked] = useState(false);
  const [lang, setLang] = useState<Lang>('en');
  const [translating, setTranslating] = useState(false);
  const [sharingCard, setSharingCard] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadResult();
    if (!loaded) {
      queueMicrotask(() => setChecked(true));
      router.replace('/');
      return;
    }

    let initialLang: Lang = loaded.outputLanguage;
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && (LANGS as readonly string[]).includes(saved)) {
        initialLang = saved as Lang;
      }
    } catch {
      // localStorage unavailable
    }

    queueMicrotask(() => {
      setResult(loaded);
      setLang(initialLang);
      setChecked(true);
    });
  }, [router]);

  const handleLangChange = async (nextLang: Lang) => {
    setLang(nextLang);
    if (!result || nextLang === result.outputLanguage || translating) {
      return;
    }

    setTranslating(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang: nextLang,
          payload: toTranslatablePayload(result),
        }),
      });
      const json = (await res.json()) as Result<TranslatablePayload>;
      if (!json.ok) {
        setToastMsg(
          API_ERROR_MESSAGES[nextLang][json.error.code] ?? json.error.message,
        );
        return;
      }
      const merged = mergeTranslation(result, json.data, nextLang);
      setResult(merged);
      saveResult(merged);
    } catch {
      setToastMsg(API_ERROR_MESSAGES[nextLang].LLM_FAILED);
    } finally {
      setTranslating(false);
    }
  };

  const handleShareCard = async () => {
    if (!signingCardRef.current || sharingCard) return;
    setSharingCard(true);
    try {
      const outcome = await shareOrDownloadCard(signingCardRef.current);
      setToastMsg(
        outcome === 'shared' ? 'Signing card shared.' : 'Signing card downloaded.',
      );
    } catch {
      setToastMsg('Could not generate signing card.');
    } finally {
      setSharingCard(false);
    }
  };

  const navCopy = getCopy(lang);
  const resultCopy = RESULT_COPY[lang];

  if (!checked) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col gap-6 px-6 py-8">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-48 w-full" />
      </main>
    );
  }

  if (!result) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col items-start justify-center gap-4 px-6">
        <p className="text-base text-ink-2">{resultCopy.notFoundInDoc}</p>
        <Link
          href="/"
          className="inline-flex min-h-12 items-center bg-ink px-6 font-medium text-bg hover:bg-ink-2"
        >
          {resultCopy.goBackToUpload}
        </Link>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="sticky top-0 z-40 border-b border-dotted border-grid-line bg-bg/95">
        <Navbar
          lang={lang}
          onLangChange={handleLangChange}
          onFeedbackClick={() => setFeedbackOpen(true)}
        />
      </div>

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-8 px-6 py-8">
        <VerdictCard
          result={result}
          lang={lang}
          onLangChange={handleLangChange}
          translating={translating}
          onShareCard={handleShareCard}
          sharingCard={sharingCard}
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <KeyTermsCard keyTerms={result.keyTerms} lang={lang} />
          <CalculatorPanel calculators={result.calculators} lang={lang} />
        </div>

        <RedFlagList
          clauses={result.clauses}
          hits={result.rules.hits}
          lang={lang}
        />

        {result.docType === 'job_offer' ? (
          <ScamSignalsCard scamSignals={result.scamSignals} lang={lang} />
        ) : null}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <NegotiationCard message={result.negotiationMessage} lang={lang} />
          <QuestionsCard questions={result.questionsToAsk} lang={lang} />
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <MissingList missing={result.missing} lang={lang} />
          <DatesCard keyDates={result.keyDates} lang={lang} />
        </div>

        <DocumentView
          extractedText={result.extractedText}
          truncated={result.extractedTextTruncated}
          clauses={result.clauses}
          lang={lang}
        />

        <div>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center border border-ink px-6 font-medium text-ink hover:bg-surface"
          >
            {resultCopy.analyseAnother}
          </Link>
        </div>
      </main>

      <SigningCard
        ref={signingCardRef}
        result={result}
        lang={lang}
        appUrl={env.NEXT_PUBLIC_APP_URL}
      />

      <Footer lang={lang} onFeedbackClick={() => setFeedbackOpen(true)} />

      <Modal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        title={navCopy.nav.feedbackNoticeTitle}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-medium text-ink">
            {navCopy.nav.feedbackNoticeTitle}
          </h2>
          <button
            type="button"
            onClick={() => setFeedbackOpen(false)}
            className="cursor-pointer text-[12px] font-medium uppercase tracking-[0.02em] text-ink-nav hover:underline"
          >
            {navCopy.nav.close}
          </button>
        </div>
        <p className="mt-4 text-[16px] text-ink-2">
          {navCopy.nav.feedbackNoticeBody}
        </p>
      </Modal>

      <Toast message={toastMsg} onDismiss={() => setToastMsg(null)} />
    </div>
  );
}
