import type { Facts, MissingItem, RuleHit } from '@/lib/types';

export const INSURANCE_COVERED_MISSING_IDS = new Set(['exclusions_list']);

export function evaluateInsuranceRules(params: {
  facts: Facts;
  missing: MissingItem[];
}): RuleHit[] {
  const { facts, missing } = params;
  const hits: RuleHit[] = [];
  const missingIds = new Set(missing.map((m) => m.id));

  // INS-01
  if (facts.coPayPercent !== null) {
    if (facts.coPayPercent > 20) {
      hits.push({
        ruleId: 'INS-01',
        severity: 'risk',
        weight: 18,
        params: { coPayPercent: facts.coPayPercent },
      });
    } else if (facts.coPayPercent > 10) {
      hits.push({
        ruleId: 'INS-01',
        severity: 'caution',
        weight: 10,
        params: { coPayPercent: facts.coPayPercent },
      });
    }
  }

  // INS-02
  if (facts.waitingPeriodMonthsPED !== null) {
    if (facts.waitingPeriodMonthsPED > 36) {
      hits.push({
        ruleId: 'INS-02',
        severity: 'risk',
        weight: 16,
        params: { waitingPeriodMonthsPED: facts.waitingPeriodMonthsPED },
      });
    } else if (facts.waitingPeriodMonthsPED > 24) {
      hits.push({
        ruleId: 'INS-02',
        severity: 'caution',
        weight: 10,
        params: { waitingPeriodMonthsPED: facts.waitingPeriodMonthsPED },
      });
    }
  }

  // INS-03
  if (facts.roomRentCapPerDay !== null) {
    hits.push({
      ruleId: 'INS-03',
      severity: 'caution',
      weight: 8,
      params: { roomRentCapPerDay: facts.roomRentCapPerDay },
    });
  }

  // INS-04
  if (missingIds.has('exclusions_list')) {
    hits.push({
      ruleId: 'INS-04',
      severity: 'risk',
      weight: 14,
      params: {},
    });
  }

  return hits;
}
