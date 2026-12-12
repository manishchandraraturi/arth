import type { MissingItem, RuleHit } from '@/lib/types';

export function evaluateMissingRules(params: {
  missing: MissingItem[];
  coveredMissingIds: Set<string>;
}): RuleHit[] {
  const uncovered = params.missing.filter(
    (item) => !params.coveredMissingIds.has(item.id),
  );
  if (uncovered.length === 0) return [];

  const hits: RuleHit[] = [];
  let totalWeight = 0;
  for (const item of uncovered) {
    if (totalWeight >= 15) break;
    const weight = Math.min(5, 15 - totalWeight);
    totalWeight += weight;
    hits.push({
      ruleId: 'MISS-01',
      severity: 'caution',
      weight,
      params: { missingId: item.id },
    });
  }
  return hits;
}
