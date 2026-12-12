export interface SafeLogEntry {
  route: string;
  code: string;
  ms: number;
  docType?: string;
}

export function formatSafeLogEntry(entry: SafeLogEntry): string {
  const safe: SafeLogEntry = {
    route: entry.route,
    code: entry.code,
    ms: Math.round(entry.ms),
    ...(entry.docType ? { docType: entry.docType } : {}),
  };
  return JSON.stringify(safe);
}

export function logApiEvent(
  entry: SafeLogEntry,
  writer: (line: string) => void = (line) => console.info(line),
): void {
  writer(formatSafeLogEntry(entry));
}
