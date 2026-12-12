import fs from 'node:fs';
import path from 'node:path';
import { isGeminiConfigured } from '../../src/lib/env';
import { analyzeDocument } from '../../src/lib/llm/gemini';
import { evaluateRules } from '../../src/lib/rules';
import { calculateRental } from '../../src/lib/calc/rental';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

async function runFixture(
  name: 'risky' | 'fair',
  text: string,
  runIndex: number,
): Promise<boolean> {
  const coreRes = await analyzeDocument({
    text,
    docTypeHint: 'rental_agreement',
    lang: 'en',
  });

  if (!coreRes.ok) {
    console.log(
      `[FAIL] ${name} #${runIndex}: ${coreRes.error.code} - ${coreRes.error.message}`,
    );
    return false;
  }

  const core = coreRes.data;
  const rules = evaluateRules({
    docType: core.docType,
    facts: core.facts,
    clauses: core.clauses,
    missing: core.missing,
    scamSignals: core.scamSignals,
  });
  const calcs = calculateRental(core.facts);
  const exitCostMonth4 = calcs[0]?.outputs.exitCostMonth4 ?? null;

  const checks: Array<[string, boolean]> = [
    ['docType === rental_agreement', core.docType === 'rental_agreement'],
    ['all quotes verified', core.clauses.every((c) => c.quoteVerified)],
  ];

  if (name === 'risky') {
    const hitIds = new Set(rules.hits.map((h) => h.ruleId));
    checks.push(
      ['monthlyRent === 25000', core.facts.monthlyRent === 25000],
      ['securityDeposit === 250000', core.facts.securityDeposit === 250000],
      ['lockInMonths === 11', core.facts.lockInMonths === 11],
      ['noticeDays === 90', core.facts.noticeDays === 90],
      ['annualHikePercent === 12', core.facts.annualHikePercent === 12],
      ['exitPenaltyType === remaining_rent', core.facts.exitPenaltyType === 'remaining_rent'],
      ['depositRefundDays === null', core.facts.depositRefundDays === null],
      ['score >= 60', rules.score >= 60],
      ['verdict === walk_away', rules.verdict === 'walk_away'],
      ['exitCostMonth4 === 175000', exitCostMonth4 === 175000],
      [
        'required RENT rules fired',
        ['RENT-01', 'RENT-02', 'RENT-04', 'RENT-05', 'RENT-06', 'RENT-07', 'RENT-08'].every(
          (id) => hitIds.has(id),
        ),
      ],
    );
  } else {
    const rentHits = rules.hits.filter((h) => h.ruleId.startsWith('RENT-'));
    checks.push(
      ['monthlyRent === 22000', core.facts.monthlyRent === 22000],
      ['securityDeposit === 44000', core.facts.securityDeposit === 44000],
      ['score <= 29', rules.score <= 29],
      ['verdict === sign', rules.verdict === 'sign'],
      ['exitCostMonth4 === 0', exitCostMonth4 === 0],
      ['zero RENT rules fired', rentHits.length === 0],
    );
  }

  let allPassed = true;
  for (const [label, ok] of checks) {
    console.log(
      `${ok ? 'PASS' : 'FAIL'} | ${name} #${runIndex} | ${label}`,
    );
    if (!ok) allPassed = false;
  }
  return allPassed;
}

async function main() {
  loadEnvLocal();
  if (!isGeminiConfigured()) {
    console.error(
      'NOT_CONFIGURED: GEMINI_API_KEY is missing in .env.local. Cannot run live evaluation.',
    );
    process.exit(1);
  }

  const riskyText = fs.readFileSync(
    path.resolve(process.cwd(), 'tests/fixtures/rental-risky.txt'),
    'utf8',
  );
  const fairText = fs.readFileSync(
    path.resolve(process.cwd(), 'tests/fixtures/rental-fair.txt'),
    'utf8',
  );

  let ok = true;
  for (let i = 1; i <= 2; i++) {
    if (!(await runFixture('risky', riskyText, i))) ok = false;
    if (!(await runFixture('fair', fairText, i))) ok = false;
  }

  if (!ok) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
