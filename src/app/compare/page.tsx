'use client';

import { useEffect, useState } from 'react';
import type { AnalysisResult, Lang } from '@/lib/types';
import { loadCompare, saveCompareSlot } from '@/lib/client/session';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CompareTable } from '@/components/result/CompareTable';
import { Card } from '@/components/ui/Card';

export default function ComparePage() {
  const [lang, setLang] = useState<Lang>('en');
  const [pair, setPair] = useState<{
    a: AnalysisResult | null;
    b: AnalysisResult | null;
  }>({ a: null, b: null });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => setPair(loadCompare()));
  }, []);

  const handlePasteAnalyse = async (slot: 'a' | 'b', text: string) => {
    setError(null);
    const fd = new FormData();
    fd.set('text', text);
    fd.set('docTypeHint', 'auto');
    fd.set('lang', lang);

    const res = await fetch('/api/analyze', { method: 'POST', body: fd });
    const json = await res.json();
    if (!json.ok) {
      setError(json.error?.message ?? 'Could not analyse document.');
      return;
    }
    setPair(saveCompareSlot(slot, json.data as AnalysisResult));
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        lang={lang}
        onLangChange={setLang}
        onFeedbackClick={() => {}}
      />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-8 px-6 py-8">
        <h1 className="text-[clamp(32px,3.4vw,56px)] font-medium leading-[1.05] tracking-[-0.03em] text-ink">
          Compare two documents
        </h1>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {(['a', 'b'] as const).map((slot) => (
            <Card key={slot}>
              <h2 className="font-mono text-xs uppercase text-ink-label">
                Document {slot.toUpperCase()}
              </h2>
              <p className="mt-2 text-sm text-ink-2">
                {pair[slot]
                  ? `${pair[slot]?.docType} · ${pair[slot]?.rules.score}/100`
                  : 'Paste document text (200+ chars) to compare'}
              </p>
              <form
                className="mt-4 flex flex-col gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const text = String(fd.get('text') ?? '').trim();
                  if (text.length >= 200) {
                    void handlePasteAnalyse(slot, text);
                  } else {
                    setError('Please paste at least 200 characters.');
                  }
                }}
              >
                <textarea
                  name="text"
                  rows={4}
                  placeholder={`Paste Document ${slot.toUpperCase()} text…`}
                  className="w-full border border-grid-line bg-bg p-3 text-sm text-ink rounded-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-10 items-center justify-center bg-ink px-4 text-sm font-medium text-bg hover:bg-ink-2 cursor-pointer"
                >
                  Analyse Document {slot.toUpperCase()}
                </button>
              </form>
            </Card>
          ))}
        </div>

        {error ? <p className="text-sm text-error">{error}</p> : null}

        <CompareTable a={pair.a} b={pair.b} />
      </main>

      <Footer lang={lang} onFeedbackClick={() => {}} />
    </div>
  );
}
