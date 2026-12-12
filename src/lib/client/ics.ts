import { createEvents, type EventAttributes } from 'ics';
import type { KeyDate } from '@/lib/types';

export function parseIsoDateTuple(
  isoDate: string | null,
): [number, number, number] | null {
  if (!isoDate) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return [year, month, day];
}

export function buildIcsContent(dates: KeyDate[]): string {
  const events: EventAttributes[] = [];
  for (const item of dates) {
    const tuple = parseIsoDateTuple(item.isoDate);
    if (!tuple) continue;
    events.push({
      title: `Arth: ${item.label}`,
      description: item.rule,
      start: tuple,
      duration: { days: 1 },
    });
  }

  if (events.length === 0) {
    return '';
  }

  const { error, value } = createEvents(events);
  if (error || !value) {
    throw new Error(error?.message ?? 'Failed to build ICS calendar');
  }
  return value;
}

export function downloadIcsFile(
  dates: KeyDate[],
  filename: string = 'arth-key-dates.ics',
): void {
  const content = buildIcsContent(dates);
  if (!content || typeof document === 'undefined') return;

  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
