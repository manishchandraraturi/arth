import type { AnalysisResult } from '@/lib/types';
import { Card } from '@/components/ui/Card';

export interface CompareTableProps {
  a: AnalysisResult | null;
  b: AnalysisResult | null;
}

export function CompareTable({ a, b }: CompareTableProps) {
  if (!a || !b) {
    return (
      <Card>
        <p className="text-base text-ink-2">
          Upload or paste two documents above to compare them side by side.
        </p>
      </Card>
    );
  }

  if (a.docType !== b.docType) {
    return (
      <Card>
        <h2 className="text-[22px] font-medium text-ink">
          Cannot compare different document types
        </h2>
        <p className="mt-2 text-base text-ink-2">
          Only documents of the same type can be compared. Document A is{' '}
          <span className="font-mono">{a.docType}</span> and Document B is{' '}
          <span className="font-mono">{b.docType}</span>.
        </p>
      </Card>
    );
  }

  const termMapB = new Map(b.keyTerms.map((t) => [t.key, t]));
  const allKeys = Array.from(
    new Set([...a.keyTerms.map((t) => t.key), ...b.keyTerms.map((t) => t.key)]),
  );
  const termMapA = new Map(a.keyTerms.map((t) => [t.key, t]));

  return (
    <Card className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-grid-line">
            <th className="sticky left-0 bg-surface py-3 pr-4 font-mono text-xs uppercase text-ink-label">
              Term
            </th>
            <th className="py-3 px-4 font-mono text-xs uppercase text-ink-label">
              Document A
            </th>
            <th className="py-3 pl-4 font-mono text-xs uppercase text-ink-label">
              Document B
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-grid-line">
          {allKeys.map((key) => {
            const termA = termMapA.get(key);
            const termB = termMapB.get(key);
            const valA = termA?.value || '—';
            const valB = termB?.value || '—';
            const differs = valA !== valB;

            return (
              <tr key={key}>
                <td className="sticky left-0 bg-surface py-3 pr-4 font-medium text-ink">
                  {termA?.label ?? termB?.label ?? key}
                </td>
                <td
                  className={[
                    'py-3 px-4 text-ink-2 tabular-nums',
                    differs ? 'border-l-2 border-accent' : '',
                  ].join(' ')}
                >
                  {valA}
                </td>
                <td
                  className={[
                    'py-3 pl-4 text-ink-2 tabular-nums',
                    differs ? 'border-l-2 border-accent' : '',
                  ].join(' ')}
                >
                  {valB}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-grid-line font-medium text-ink">
            <td className="sticky left-0 bg-surface py-3 pr-4 font-mono text-xs uppercase">
              Score / Verdict
            </td>
            <td className="py-3 px-4 tabular-nums">
              {a.rules.score}/100 · {a.rules.verdict}
            </td>
            <td className="py-3 pl-4 tabular-nums">
              {b.rules.score}/100 · {b.rules.verdict}
            </td>
          </tr>
        </tfoot>
      </table>
    </Card>
  );
}
