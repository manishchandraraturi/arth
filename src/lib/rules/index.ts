import type {
  Clause,
  DocType,
  Facts,
  MissingItem,
  RuleHit,
  Verdict,
} from '@/lib/types';
import {
  evaluateRentalRules,
  RENTAL_COVERED_MISSING_IDS,
} from './rental';
import { evaluateMissingRules } from './other';
import { computeScoreAndVerdict } from './score';

export interface EvaluateRulesInput {
  docType: DocType;
  facts: Facts;
  clauses: Clause[];
  missing: MissingItem[];
  scamSignals: string[];
}

export interface EvaluateRulesOutput {
  hits: RuleHit[];
  score: number;
  verdict: Verdict;
}

export function evaluateRules(
  input: EvaluateRulesInput,
): EvaluateRulesOutput {
  const hits: RuleHit[] = [];
  let coveredMissingIds = new Set<string>();

  if (input.docType === 'rental_agreement') {
    hits.push(
      ...evaluateRentalRules({
        facts: input.facts,
        clauses: input.clauses,
        missing: input.missing,
      }),
    );
    coveredMissingIds = RENTAL_COVERED_MISSING_IDS;
  }

  hits.push(
    ...evaluateMissingRules({
      missing: input.missing,
      coveredMissingIds,
    }),
  );

  const { score, verdict } = computeScoreAndVerdict(hits, input.clauses);
  return { hits, score, verdict };
}
