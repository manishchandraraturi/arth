# DATABASE.md

> v1 has **no relational database and no user accounts** (DECISIONS D-04). Documents and results are never stored on the server. This file defines every place data lives, its shape, and sample data.

## 1. Where data lives
| Store | What | Lifetime | Contains document content? |
|---|---|---|---|
| Browser `sessionStorage` `arth:result:v1` | Latest `AnalysisResult` (JSON string) | Until tab closes | Yes (on the user's own device only) |
| Browser `sessionStorage` `arth:compare:v1` | `{ a: AnalysisResult\|null, b: AnalysisResult\|null }` | Until tab closes | Yes (own device) |
| Browser `sessionStorage` `arth:cache:v1` | Map `contentHash → AnalysisResult.id` to skip repeat calls | Until tab closes | No |
| Browser `localStorage` `arth:lang` | `'en'|'hi'|'kn'` | Persistent | No |
| Browser `localStorage` `arth:ack-disclaimer` | `'1'` after first dismissal | Persistent | No |
| Upstash Redis (optional) `arth:stats:docs` | Integer count of analyses | Persistent | No |
| Upstash Redis (optional) `arth:stats:flags` | Integer count of risk/caution flags shown | Persistent | No |
| Upstash Redis (optional) `arth:daily:{yyyyMMdd}` | Daily analysis counter (TTL 2 days) | 2 days | No |
| Upstash Redis (optional) `arth:rl:{ip}:{yyyyMMddHH}` | Per-IP counter (TTL 2 h) | 2 hours | No (IP only, hashed with SHA-256 before use as key) |
| Upstash Redis (optional) `arth:feedback` | List of `{name?, email?, message, createdAt}` JSON strings | Persistent | No (user-typed feedback only) |

Never store: document files, extracted text, quotes, facts, names, addresses, IDs.

## 2. Data models (TypeScript, in `src/lib/types.ts`)
`AnalysisResult`, `Clause`, `KeyTerm`, `MissingItem`, `KeyDate`, `GlossaryItem`, `RuleHit`, `CalculatorResult`, `Facts`, `TranslatablePayload`: exactly as in API.md §2-3 and ARCHITECTURE §4. Relationships: `Clause.tag` ∈ allowed tags of `docType`; `MissingItem.id` ∈ allowed missing ids of `docType`; `RuleHit.ruleId` ∈ rule table (ARCHITECTURE §5).

## 3. Sample data
- `tests/fixtures/rental-risky.txt` and `rental-fair.txt` (fictional, in TESTING.md §3) are the only fixtures. All names are invented.
- `public/samples/rental-sample.result.json` is produced in P5 by running the real analysis on `rental-risky.txt` and saving the output with `isSample: true`. It must not be hand-edited (A-11).
- Seed rule: nothing is seeded into Upstash. Counters start at 0.

## 4. Later (not built)
Accounts, saved history, per-user storage (L-04). If added: Postgres with row-level security, encrypted document text, explicit retention period. Out of scope now.
