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
import { evaluateJobRules, JOB_COVERED_MISSING_IDS } from './job';
import { evaluateLoanRules } from './loan';
import {
  evaluateInsuranceRules,
  INSURANCE_COVERED_MISSING_IDS,
} from './insurance';
import { evaluateTncRules, TNC_COVERED_MISSING_IDS } from './tnc';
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

  switch (input.docType) {
    case 'rental_agreement':
      hits.push(
        ...evaluateRentalRules({
          facts: input.facts,
          clauses: input.clauses,
          missing: input.missing,
        }),
      );
      coveredMissingIds = RENTAL_COVERED_MISSING_IDS;
      break;
    case 'job_offer':
      hits.push(
        ...evaluateJobRules({
          facts: input.facts,
          clauses: input.clauses,
          missing: input.missing,
          scamSignals: input.scamSignals,
        }),
      );
      coveredMissingIds = JOB_COVERED_MISSING_IDS;
      break;
    case 'loan_agreement':
      hits.push(
        ...evaluateLoanRules({
          facts: input.facts,
          clauses: input.clauses,
        }),
      );
      break;
    case 'insurance_policy':
      hits.push(
        ...evaluateInsuranceRules({
          facts: input.facts,
          missing: input.missing,
        }),
      );
      coveredMissingIds = INSURANCE_COVERED_MISSING_IDS;
      break;
    case 'terms_conditions':
      hits.push(
        ...evaluateTncRules({
          facts: input.facts,
          clauses: input.clauses,
          missing: input.missing,
        }),
      );
      coveredMissingIds = TNC_COVERED_MISSING_IDS;
      break;
    case 'other':
    default:
      break;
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
