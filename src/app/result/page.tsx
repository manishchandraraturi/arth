'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LANGS, type AnalysisResult, type Lang } from '@/lib/types';
import { getCopy, RESULT_COPY } from '@/lib/i18n';
import { loadResult } from '@/lib/client/session';
import { LANG_STORAGE_KEY } from '@/components/layout/LanguageSwitch';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { VerdictCard } from '@/components/result/VerdictCard';
import { KeyTermsCard } from '@/components/result/KeyTermsCard';
import { RedFlagList } from '@/components/result/RedFlagList';
import { MissingList } from '@/components/result/MissingList';
import { CalculatorPanel } from '@/components/result/CalculatorPanel';

export default function ResultPage() {
  const router = useRouter();
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [checked, setChecked] = useState(false);
  const [lang, setLang] = useState<Lang>('en');
  const [feedbackOpen, setFeedbackOpen] = useState(false);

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
          onLangChange={setLang}
          onFeedbackClick={() => setFeedbackOpen(true)}
        />
      </div>

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-8 px-6 py-8">
        <VerdictCard result={result} lang={lang} onLangChange={setLang} />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <KeyTermsCard keyTerms={result.keyTerms} lang={lang} />
          <CalculatorPanel calculators={result.calculators} lang={lang} />
        </div>

        <RedFlagList
          clauses={result.clauses}
          hits={result.rules.hits}
          lang={lang}
        />

        <MissingList missing={result.missing} lang={lang} />

        <div>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center border border-ink px-6 font-medium text-ink hover:bg-surface"
          >
            {resultCopy.analyseAnother}
          </Link>
        </div>
      </main>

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
    </div>
  );
}
