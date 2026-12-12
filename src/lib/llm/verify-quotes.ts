import type { Clause, KeyDate, KeyTerm, Severity } from '@/lib/types';

export function normalise(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\s\p{P}]+/gu, ' ')
    .trim();
}

export function isQuoteVerified(extractedText: string, quote: string): boolean {
  const normText = normalise(extractedText);
  const normQuote = normalise(quote);

  if (!normQuote || !normText) {
    return false;
  }

  if (normText.includes(normQuote)) {
    return true;
  }

  const textTokens = normText.split(' ');
  const quoteTokens = normQuote.split(' ');
  const windowLen = quoteTokens.length;

  if (windowLen === 0 || textTokens.length === 0) {
    return false;
  }

  const requiredMatches = Math.ceil(windowLen * 0.85);
  const maxStart = Math.max(0, textTokens.length - windowLen);

  for (let start = 0; start <= maxStart; start++) {
    const windowEnd = Math.min(textTokens.length, start + windowLen);
    let qIdx = 0;
    let matched = 0;

    for (let tIdx = start; tIdx < windowEnd && qIdx < windowLen; tIdx++) {
      if (textTokens[tIdx] === quoteTokens[qIdx]) {
        matched += 1;
        qIdx += 1;
      }
    }

    if (matched >= requiredMatches) {
      return true;
    }
  }

  return false;
}

export interface VerifyQuotesInput {
  clauses: Omit<Clause, 'quoteVerified'>[];
  keyTerms: KeyTerm[];
  keyDates: KeyDate[];
}

export interface VerifyQuotesOutput {
  clauses: Clause[];
  keyTerms: KeyTerm[];
  keyDates: KeyDate[];
}

export function verifyQuotes(
  extractedText: string,
  input: VerifyQuotesInput,
): VerifyQuotesOutput {
  const clauses: Clause[] = input.clauses.map((clause) => {
    const quoteVerified = isQuoteVerified(extractedText, clause.quote);
    const severity: Severity =
      !quoteVerified && clause.severity === 'risk'
        ? 'caution'
        : clause.severity;
    return {
      ...clause,
      severity,
      quoteVerified,
    };
  });

  const keyTerms: KeyTerm[] = input.keyTerms.map((term) => ({
    ...term,
    sourceQuote:
      term.sourceQuote !== null &&
      isQuoteVerified(extractedText, term.sourceQuote)
        ? term.sourceQuote
        : null,
  }));

  const keyDates: KeyDate[] = input.keyDates.map((item) => ({
    ...item,
    sourceQuote:
      item.sourceQuote !== null &&
      isQuoteVerified(extractedText, item.sourceQuote)
        ? item.sourceQuote
        : null,
  }));

  return { clauses, keyTerms, keyDates };
}
