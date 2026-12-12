import type { AnalysisResult } from '@/lib/types';

export const RESULT_STORAGE_KEY = 'arth:result:v1';
export const CACHE_STORAGE_KEY = 'arth:cache:v1';
export const COMPARE_STORAGE_KEY = 'arth:compare:v1';

export interface ComparePair {
  a: AnalysisResult | null;
  b: AnalysisResult | null;
}

let memoryCompare: ComparePair = { a: null, b: null };

let memoryResult: AnalysisResult | null = null;
const memoryCache = new Map<string, AnalysisResult>();

export function resetSessionMemoryForTests(): void {
  memoryResult = null;
  memoryCache.clear();
  memoryCompare = { a: null, b: null };
}

export function loadCompare(): ComparePair {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const raw = window.sessionStorage.getItem(COMPARE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ComparePair;
        memoryCompare = parsed;
        return parsed;
      }
    }
  } catch {
    // sessionStorage unavailable
  }
  return memoryCompare;
}

export function saveCompareSlot(
  slot: 'a' | 'b',
  result: AnalysisResult | null,
): ComparePair {
  const current = loadCompare();
  const next: ComparePair = { ...current, [slot]: result };
  memoryCompare = next;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // sessionStorage unavailable
  }
  return next;
}

export function saveResult(
  result: AnalysisResult,
  contentHash?: string,
): { persisted: boolean } {
  memoryResult = result;
  if (contentHash) {
    memoryCache.set(contentHash, result);
  }

  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return { persisted: false };
    }
    window.sessionStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(result));
    if (contentHash) {
      const rawCache = window.sessionStorage.getItem(CACHE_STORAGE_KEY);
      const parsed: Record<string, AnalysisResult> = rawCache
        ? (JSON.parse(rawCache) as Record<string, AnalysisResult>)
        : {};
      parsed[contentHash] = result;
      window.sessionStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(parsed));
    }
    return { persisted: true };
  } catch {
    return { persisted: false };
  }
}

export function loadResult(): AnalysisResult | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const raw = window.sessionStorage.getItem(RESULT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AnalysisResult;
        memoryResult = parsed;
        return parsed;
      }
    }
  } catch {
    // sessionStorage unavailable; fall back to in-memory
  }
  return memoryResult;
}

export function loadCachedResult(contentHash: string): AnalysisResult | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const raw = window.sessionStorage.getItem(CACHE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, AnalysisResult>;
        if (parsed[contentHash]) {
          return parsed[contentHash];
        }
      }
    }
  } catch {
    // sessionStorage unavailable; fall back to in-memory
  }
  return memoryCache.get(contentHash) ?? null;
}

export async function computeContentHash(params: {
  files: File[];
  text: string;
  docTypeHint: string;
  lang: string;
}): Promise<string> {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [
    encoder.encode(`${params.docTypeHint}:${params.lang}:${params.text}`),
  ];

  for (const file of params.files) {
    chunks.push(encoder.encode(`${file.name}:${file.size}:`));
    if (typeof file.arrayBuffer === 'function') {
      chunks.push(new Uint8Array(await file.arrayBuffer()));
    }
  }

  const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
  const combined = new Uint8Array(totalLen);
  let offset = 0;
  for (const c of chunks) {
    combined.set(c, offset);
    offset += c.length;
  }

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', combined);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  return `${params.docTypeHint}:${params.lang}:${totalLen}`;
}
