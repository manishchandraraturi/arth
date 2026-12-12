'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { AnalysisResult } from '@/lib/types';
import { loadResult } from '@/lib/client/session';
import { Card } from '@/components/ui/Card';

export default function ResultPreviewPage() {
  const router = useRouter();
  const [result, setResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    const loaded = loadResult();
    if (!loaded) {
      router.replace('/');
      return;
    }
    queueMicrotask(() => setResult(loaded));
  }, [router]);

  if (!result) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[1440px] items-center justify-center px-6">
        <p className="font-mono text-sm text-ink-2">Loading result…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col gap-6 px-6 py-8">
      <header className="flex items-center justify-between border-b border-dotted border-grid-line pb-4">
        <Link
          href="/"
          className="text-[16px] font-semibold uppercase tracking-[0.28em] text-ink"
        >
          ARTH
        </Link>
        <span className="font-mono text-xs uppercase text-accent-ink">
          P2/P3 preview
        </span>
      </header>

      <Card>
        <p className="font-mono text-xs uppercase text-ink-label">
          {result.docType} · {result.rules.verdict} · {result.rules.score}/100
        </p>
        <h1 className="mt-2 text-2xl font-medium text-ink">Analysis summary</h1>
        <p className="mt-2 text-base text-ink-2">{result.summary}</p>
        <p className="mt-4 font-mono text-xs text-ink-2">
          Clauses: {result.clauses.length} · Rule hits: {result.rules.hits.length}{' '}
          · Extracted text length: {result.extractedText.length} chars
        </p>
        <p className="mt-4 text-xs text-ink-2">{result.disclaimer}</p>
      </Card>
    </main>
  );
}
