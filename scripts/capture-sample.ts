import fs from 'node:fs';
import path from 'node:path';
import { analyzeDocument } from '../src/lib/llm/gemini';
import { evaluateRules } from '../src/lib/rules';
import { calculateRental } from '../src/lib/calc/rental';
import { DISCLAIMER } from '../src/lib/i18n';
import type { AnalysisResult } from '../src/lib/types';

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

async function main() {
  loadEnvLocal();
  const fixturePath = path.resolve(
    process.cwd(),
    'tests/fixtures/rental-risky.txt',
  );
  const text = fs.readFileSync(fixturePath, 'utf8');

  const coreRes = await analyzeDocument({
    text,
    docTypeHint: 'rental_agreement',
    lang: 'en',
  });

  if (!coreRes.ok) {
    console.error(
      `capture-sample failed (${coreRes.error.code}): ${coreRes.error.message}`,
    );
    process.exit(1);
  }

  const core = coreRes.data;
  const rules = evaluateRules({
    docType: core.docType,
    facts: core.facts,
    clauses: core.clauses,
    missing: core.missing,
    scamSignals: core.scamSignals,
  });
  const calculators = calculateRental(core.facts);

  const sampleResult: AnalysisResult = {
    ...core,
    isSample: true,
    rules,
    calculators,
    disclaimer: DISCLAIMER.en,
  };

  const outPath = path.resolve(
    process.cwd(),
    'public/samples/rental-sample.result.json',
  );
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(sampleResult, null, 2), 'utf8');
  console.log(`Wrote real sample to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
