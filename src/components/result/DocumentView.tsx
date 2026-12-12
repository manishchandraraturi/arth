import type { Clause, Lang } from '@/lib/types';
import { Card } from '@/components/ui/Card';

export interface HighlightRange {
  start: number;
  end: number;
  clauseId: string;
}

export function findVerifiedHighlightRanges(
  extractedText: string,
  clauses: Clause[],
): HighlightRange[] {
  const lowerText = extractedText.toLowerCase();
  const ranges: HighlightRange[] = [];

  for (const clause of clauses) {
    if (!clause.quoteVerified || !clause.quote.trim()) continue;
    const idx = lowerText.indexOf(clause.quote.trim().toLowerCase());
    if (idx === -1) continue;
    const end = idx + clause.quote.trim().length;
    const overlaps = ranges.some((r) => idx < r.end && end > r.start);
    if (!overlaps) {
      ranges.push({ start: idx, end, clauseId: clause.id });
    }
  }

  return ranges.sort((a, b) => a.start - b.start);
}

export interface DocumentViewProps {
  extractedText: string;
  truncated: boolean;
  clauses: Clause[];
  lang: Lang;
}

export function DocumentView({
  extractedText,
  truncated,
  clauses,
  lang,
}: DocumentViewProps) {
  const ranges = findVerifiedHighlightRanges(extractedText, clauses);

  const segments: Array<{
    text: string;
    clauseId?: string;
  }> = [];

  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor) {
      segments.push({ text: extractedText.slice(cursor, range.start) });
    }
    segments.push({
      text: extractedText.slice(range.start, range.end),
      clauseId: range.clauseId,
    });
    cursor = range.end;
  }
  if (cursor < extractedText.length) {
    segments.push({ text: extractedText.slice(cursor) });
  }

  return (
    <Card lang={lang}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[22px] font-medium leading-tight text-ink">
          Document text
        </h2>
        {truncated ? (
          <span className="font-mono text-xs text-ink-2">
            Showing first 8,000 characters
          </span>
        ) : null}
      </div>

      <div className="mt-4 max-h-96 overflow-y-auto border border-grid-line bg-bg p-4 font-mono text-[14px] leading-relaxed whitespace-pre-wrap text-ink">
        {segments.map((seg, idx) =>
          seg.clauseId ? (
            <mark
              key={`${seg.clauseId}-${idx}`}
              id={`clause-${seg.clauseId}`}
              tabIndex={-1}
              className="bg-accent-strong/20 border-b-2 border-accent-strong text-ink px-0.5 focus:outline-none focus:ring-2 focus:ring-accent-strong"
            >
              {seg.text}
            </mark>
          ) : (
            <span key={idx}>{seg.text}</span>
          ),
        )}
      </div>
    </Card>
  );
}
