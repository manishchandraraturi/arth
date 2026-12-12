import type { Clause, Facts, MissingItem, RuleHit } from '@/lib/types';

export const TNC_COVERED_MISSING_IDS = new Set(['cancellation_process']);

export function evaluateTncRules(params: {
  facts: Facts;
  clauses: Clause[];
  missing: MissingItem[];
}): RuleHit[] {
  const { facts, clauses, missing } = params;
  const hits: RuleHit[] = [];
  const missingIds = new Set(missing.map((m) => m.id));
  const clauseTags = new Set(
    clauses.map((c) => c.tag).filter((t): t is string => t !== null),
  );

  // TNC-01
  if (facts.autoRenew === true) {
    hits.push({
      ruleId: 'TNC-01',
      severity: 'caution',
      weight: 6,
      params: {},
    });
  }

  // TNC-02
  if (
    clauseTags.has('hard_to_cancel') ||
    missingIds.has('cancellation_process')
  ) {
    hits.push({
      ruleId: 'TNC-02',
      severity: 'risk',
      weight: 12,
      params: {},
    });
  }

  // TNC-03
  if (
    facts.sharesDataWithThirdParties === true ||
    clauseTags.has('broad_data_sharing')
  ) {
    hits.push({
      ruleId: 'TNC-03',
      severity: 'caution',
      weight: 10,
      params: {},
    });
  }

  // TNC-04
  if (facts.priceChangeWithoutNotice === true) {
    hits.push({
      ruleId: 'TNC-04',
      severity: 'caution',
      weight: 10,
      params: {},
    });
  }

  // TNC-05
  if (facts.refundAllowed === false) {
    hits.push({
      ruleId: 'TNC-05',
      severity: 'caution',
      weight: 6,
      params: {},
    });
  }

  return hits;
}
