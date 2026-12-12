'use client';

import { useState } from 'react';
import type { KeyDate, Lang } from '@/lib/types';
import { downloadIcsFile, parseIsoDateTuple } from '@/lib/client/ics';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export interface DatesCardProps {
  keyDates: KeyDate[];
  lang: Lang;
}

export function DatesCard({ keyDates, lang }: DatesCardProps) {
  const [checkedIndices, setCheckedIndices] = useState<Set<number>>(new Set());

  const toggleIndex = (idx: number) => {
    setCheckedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const selectedDates = keyDates.filter(
    (d, idx) => checkedIndices.has(idx) && parseIsoDateTuple(d.isoDate) !== null,
  );

  return (
    <Card lang={lang}>
      <h2 className="text-[22px] font-medium leading-tight text-ink">
        Key dates
      </h2>

      {keyDates.length === 0 ? (
        <p className="mt-4 text-sm text-ink-2">
          No specific dates or deadlines were found.
        </p>
      ) : (
        <>
          <ul className="mt-4 divide-y divide-grid-line border-t border-grid-line">
            {keyDates.map((item, idx) => {
              const hasIso = parseIsoDateTuple(item.isoDate) !== null;
              return (
                <li
                  key={`${item.label}-${idx}`}
                  className="py-4 flex flex-col gap-2"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[18px] font-medium text-ink">
                      {item.label}
                    </span>
                    <span className="font-mono text-xs text-ink-label">
                      {item.isoDate ?? 'Date not stated'}
                    </span>
                  </div>
                  <p className="text-sm text-ink-2">{item.rule}</p>

                  {hasIso ? (
                    <label className="mt-1 inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checkedIndices.has(idx)}
                        onChange={() => toggleIndex(idx)}
                        className="h-4 w-4 accent-accent-strong"
                      />
                      <span>I checked this date</span>
                    </label>
                  ) : null}
                </li>
              );
            })}
          </ul>

          <div className="mt-4">
            <Button
              variant="link"
              disabled={selectedDates.length === 0}
              title={
                selectedDates.length === 0
                  ? 'Tick at least one date to download'
                  : undefined
              }
              onClick={() => downloadIcsFile(selectedDates)}
              className="text-sm uppercase"
            >
              DOWNLOAD .ICS
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}
