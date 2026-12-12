import type { Clause, RuleHit, Verdict } from '@/lib/types';

export function computeScoreAndVerdict(
  hits: RuleHit[],
  clauses: Clause[],
): { score: number; verdict: Verdict } {
  const ruleWeightSum = hits.reduce((sum, hit) => sum + hit.weight, 0);
  const verifiedRiskCount = clauses.filter(
    (c) => c.quoteVerified && c.severity === 'risk',
  ).length;
  const clauseBonus = Math.min(30, 6 * verifiedRiskCount);
  const score = Math.min(100, ruleWeightSum + clauseBonus);

  let verdict: Verdict = 'walk_away';
  if (score <= 29) {
    verdict = 'sign';
  } else if (score <= 59) {
    verdict = 'negotiate';
  }

  return { score, verdict };
}
