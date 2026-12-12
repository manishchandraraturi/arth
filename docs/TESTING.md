# TESTING.md

## 1. Tools
Vitest 5.1.2 (unit), Playwright 1.66.0 (optional e2e, P6), manual checklist, and one **evaluation script** (`npm run eval`) that runs the two fixtures through the real pipeline with a real Gemini key. Mocks exist only inside tests, never in runtime code.

`package.json` scripts: `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `eval` (`tsx tests/eval/run-eval.ts`), `e2e` (`playwright test`).

## 2. What to test
| Area | Tests |
|---|---|
| `rules/*` | Each rule ID: below, at, and above each threshold; null input → no hit; score cap 100; verdict boundaries 29/30/59/60 |
| `calc/*` | Rental exit cost for m=1..N with each `exitPenaltyType`; loan EMI (known value: P=1,000,000, 12%, 12 months → EMI 88,848.79 ±0.01), zero-rate loan, prepayment charge; job split; subscription yearly cost; `formatINR(250000)` = `₹2,50,000` |
| `verify-quotes` | Exact match, case/whitespace/punctuation difference, small mismatch (verified by overlap), invented quote (not verified → capped at caution) |
| `validate-upload` | Each allowed type, wrong magic bytes, too many files, mixed PDF+images, oversize, empty |
| `quota` | Per-IP cap, daily cap, in-memory fallback |
| `i18n` | Every rule ID and every UI key exists in `en`, `hi`, `kn` (no empty strings) |
| `types` parity | Tag/missing/fact lists used in the prompt builder equal those in `types.ts` |
| `log.ts` | Cannot log text fields |
| Routes | `/api/analyze` with the Gemini wrapper mocked: success, `NOT_CONFIGURED`, `LLM_QUOTA` → 429, bad JSON twice → `LLM_BAD_OUTPUT`, `readable:false` → `UNREADABLE_DOCUMENT`; `/api/translate` length mismatch → `LLM_BAD_OUTPUT`; `/api/feedback` honeypot, `NOT_CONFIGURED` |
| UI (manual or e2e) | Landing at 375/768/1280/1440; upload flow with route stubbed to the sample JSON; language switch; sample button; keyboard-only upload |

## 3. Golden fixtures (fictional; create exactly these files)
**`tests/fixtures/rental-risky.txt`**
```
LEAVE AND LICENSE AGREEMENT (SAMPLE - FICTIONAL)
This agreement is made on 01 January 2027 between Mr. R. Sharma ("Landlord") and Ms. A. Rao ("Tenant") for the flat at 12, Example Street, Bengaluru.
1. Term. The agreement is for 11 months starting 01 January 2027.
2. Rent. The monthly rent is Rs. 25,000, payable by the 5th of each month. The rent will increase by 12% every year.
3. Security deposit. The Tenant pays an interest-free security deposit of Rs. 2,50,000.
4. Lock-in. The Tenant shall not vacate for the first 11 months. If the Tenant leaves early, the Tenant must pay the rent for the remaining lock-in period.
5. Notice. Either party must give 60 days' written notice to end the agreement after the lock-in period.
6. Deductions. The Landlord may deduct from the deposit any amount he considers necessary for damages, cleaning or repainting, at his sole discretion.
7. Entry. The Landlord may enter the flat at any time without prior notice.
8. Maintenance. The Tenant pays electricity, water and all repairs.
```
**`tests/fixtures/rental-fair.txt`**
```
LEAVE AND LICENSE AGREEMENT (SAMPLE - FICTIONAL)
This agreement is made on 01 January 2027 between Mrs. S. Nair ("Landlord") and Mr. K. Gowda ("Tenant") for the flat at 7, Example Road, Bengaluru.
1. Term. 11 months from 01 January 2027.
2. Rent. Rs. 20,000 per month, payable by the 5th. Rent increases by 5% on renewal only.
3. Security deposit. Rs. 60,000, refundable within 30 days of vacating, after itemised deductions for proven damage only, with receipts.
4. Lock-in. 3 months. After that, either party may end the agreement with 30 days' written notice. No penalty applies if the Tenant leaves early, other than rent due until the date of vacating.
5. Entry. The Landlord may enter with 24 hours' prior notice, except in emergencies.
6. Repairs. The Landlord pays structural repairs. The Tenant pays minor repairs under Rs. 1,000 and utility bills.
7. Maintenance. Society maintenance of Rs. 1,500 per month is paid by the Tenant.
```
**Expected results (the core promise: Arth catches planted issues)**
| Check | risky | fair |
|---|---|---|
| docType | rental_agreement | rental_agreement |
| monthlyRent / securityDeposit | 25000 / 250000 | 20000 / 60000 |
| lockInMonths / noticeDays | 11 / 60 | 3 / 30 |
| annualHikePercent | 12 | 5 |
| exitPenaltyType | remaining_rent | none |
| depositRefundDays | null | 30 |
| Rule hits include | RENT-01 (risk), RENT-02 (risk), RENT-04 (risk), RENT-05, RENT-06, RENT-07, RENT-08 | none of RENT-01 to RENT-08 (MISS-01 hits allowed) |
| missing includes | deposit_refund_timeline | — |
| Score / verdict | ≥ 60 / walk_away | ≤ 29 / sign |
| Exit cost at month 4 | ₹1,75,000 | ₹0 |
| Every clause quote verified | yes | yes |
`npm run eval` prints a table of these checks (PASS/FAIL), runs each fixture 2 times, and exits non-zero on any FAIL or on `NOT_CONFIGURED`. Facts are compared exactly; flags and missing items by presence. Save the output in `evidence/P6/eval.txt`.

## 4. Manual test checklist (P6)
- [ ] Real photo of a printed agreement (phone camera, 2 pages) works
- [ ] Real PDF (≤ 4 MB) works; 5 MB PDF shows the friendly size message
- [ ] Blurry/unrelated photo (a cat) → `UNREADABLE_DOCUMENT` message with retake advice
- [ ] Kannada switch shows translated summary and flags; Read aloud works or shows the honest "no voice" message
- [ ] Signing card downloads a PNG with no names/quotes
- [ ] `.ics` opens in a calendar with correct dates after the user ticks them
- [ ] Compare two rentals shows both scores
- [ ] Sample button works with Gemini key removed
- [ ] Phone (real device): full flow on 4G

## 5. Checklist to pass before a phase is complete
A phase is complete only when ALL are true: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` pass (raw output pasted in the report); the phase's own checks (TASKS.md) pass; design checklist items for that phase are ticked with screenshots; MEMORY.md and TASKS.md are updated; changes are committed and pushed; the Vercel preview/production URL still builds.
