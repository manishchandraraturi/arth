# ARCHITECTURE.md

> Read PRD.md first. Names here are canonical. If a doc disagrees with this file, this file wins and the other doc is a bug.

## 1. Overall flow
1. User opens **Landing** (`/`), picks a document (file/camera/paste) in `UploadBox`, optionally picks a doc-type chip and language.
2. Browser validates and compresses images (max 1800 px longest side, JPEG quality 0.82) → `POST /api/analyze` (multipart).
3. Server validates → quota check → **one** Gemini call (document in, JSON out) → zod validation → quote verification → rules engine → calculators → returns `AnalysisResult`.
4. Browser stores the result in `sessionStorage` (`arth:result:v1`) and routes to **Result** (`/result`).
5. Result page renders verdict, key terms, red flags, missing clauses, calculators and the action features. Language switch calls `POST /api/translate`.
6. Nothing is stored on the server. Optional anonymous counters go to Upstash Redis.

## 2. Tech stack (versions verified with `npm view` on 2026-12-12)
| Layer | Choice | Version | Why |
|---|---|---|---|
| Framework | Next.js (App Router, Node runtime) | 16.5.1 | Frontend + API routes in one repo, one-click Vercel deploy |
| UI | React | 19.3.1 | Comes with Next |
| Language | TypeScript | what `create-next-app` installs | Types stop agent mistakes |
| Styling | Tailwind CSS v4 + CSS variables (tokens in `@theme`) | 4.3.5 | Fast, token-driven; no hex in components |
| LLM SDK | `@google/genai` | 3.9.0 | Official Gemini SDK (agent must read current docs for exact call shape: UNVERIFIED signature) |
| LLM model | `gemini-3.8-flash` (env `GEMINI_MODEL`) | — | Verified: image + PDF input, structured output, free tier exists |
| Validation | zod | 4.6.7 | Validate model output and requests |
| Share card | html-to-image | 1.11.13 | Client-side PNG |
| Calendar | `ics` | 3.13.0 | `.ics` generation (or hand-write ~30 lines if install fails) |
| Counters/ratelimit (optional) | @upstash/redis | 1.41.1 | Serverless-friendly; app works without it |
| Unit tests | vitest | 5.1.2 | Fast |
| E2E (optional, P6) | @playwright/test | 1.66.0 | Mobile viewport check |
| Fonts | `next/font/google`: Inter Tight, JetBrains Mono | — | Matched by eye to reference |
| Hosting | Vercel Hobby | — | Free; body cap 4.5 MB; max duration 300 s with Fluid (verified) |
| Auth / DB | none | — | v1 is stateless (see DATABASE.md) |

Allowed only these dependencies. Anything else needs a line in DECISIONS.md first.

## 3. Repository layout
```
Arth/
├─ README.md  RULES.md  TASKS.md  MEMORY.md  AGENTS.md  GEMINI.md
├─ .env.example  .gitignore  package.json  next.config.ts  tsconfig.json  vitest.config.ts
├─ docs/  (PRD, ARCHITECTURE, DESIGN, DATABASE, API, SECURITY, TESTING, DEPLOYMENT, DECISIONS, CHANGELOG, GEMINI_STARTER_PROMPT, PROMPTS, reference/*.png)
├─ public/
│  ├─ brand/arth-logo.svg
│  └─ samples/rental-sample.result.json        (created in P5 from a REAL run)
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx  globals.css  page.tsx  not-found.tsx
│  │  ├─ result/page.tsx   compare/page.tsx   privacy/page.tsx
│  │  └─ api/{analyze,translate,feedback,stats,health}/route.ts
│  ├─ components/
│  │  ├─ layout/   Navbar.tsx  Footer.tsx  GridFrame.tsx  DotTexture.tsx  LogoMark.tsx  LanguageSwitch.tsx
│  │  ├─ landing/  Hero.tsx  UploadBox.tsx  DocTypeChips.tsx  HowItWorks.tsx  StatsBar.tsx  Faq.tsx  FeedbackModal.tsx
│  │  ├─ result/   VerdictCard.tsx  KeyTermsCard.tsx  RedFlagList.tsx  MissingList.tsx  CalculatorPanel.tsx
│  │  │            NegotiationCard.tsx  QuestionsCard.tsx  DatesCard.tsx  ReadAloudButton.tsx
│  │  │            SigningCard.tsx  GlossaryText.tsx  DocumentView.tsx  ScamSignalsCard.tsx  CompareTable.tsx
│  │  └─ ui/       Button.tsx  Card.tsx  Tag.tsx  Modal.tsx  Field.tsx  Skeleton.tsx  Toast.tsx
│  └─ lib/
│     ├─ env.ts            (ONLY file that reads process.env)
│     ├─ types.ts          (all shared types)
│     ├─ errors.ts         (error codes, Result type)
│     ├─ i18n.ts           (UI + rule messages in en/hi/kn)
│     ├─ llm/{gemini.ts, prompts.ts, schema.ts, verify-quotes.ts}
│     ├─ rules/{index.ts, rental.ts, job.ts, loan.ts, insurance.ts, tnc.ts, other.ts, score.ts}
│     ├─ calc/{rental.ts, loan.ts, job.ts, subscription.ts, format.ts}
│     ├─ client/{compress-image.ts, session.ts, tts.ts, ics.ts, share-card.ts}
│     └─ server/{quota.ts, stats.ts, validate-upload.ts, log.ts}
└─ tests/{unit/*.test.ts, e2e/*.spec.ts, fixtures/{rental-risky.txt, rental-fair.txt}, eval/run-eval.ts}
```

## 4. Domain enums (single source of truth, mirrored in `src/lib/types.ts`)
```ts
DocType = 'rental_agreement' | 'job_offer' | 'loan_agreement' | 'insurance_policy' | 'terms_conditions' | 'other'
Lang = 'en' | 'hi' | 'kn'
Severity = 'info' | 'caution' | 'risk'
Verdict = 'sign' | 'negotiate' | 'walk_away'
```
**Facts** (flat object, every field nullable, never computed by the model):
| Pack | Fields |
|---|---|
| rental | monthlyRent, securityDeposit, agreementMonths, lockInMonths, noticeDays, annualHikePercent, exitPenaltyType (`none`/`fixed_months`/`remaining_rent`/`unclear`), exitPenaltyMonths, depositRefundDays, startDate (ISO) |
| job | ctcAnnual, fixedAnnual, variableAnnual, noticePeriodDays, bondMonths, bondPenaltyAmount, probationMonths, feeAskedFromCandidate (bool), joiningDate (ISO) |
| loan | principal, annualRatePercent, tenureMonths, processingFeePercent, prepaymentPenaltyPercent, rateType (`fixed`/`floating`/`unclear`), latePenaltyPercentPerMonth, insuranceBundled (bool) |
| insurance | sumInsured, premiumAnnual, coPayPercent, waitingPeriodMonthsPED, roomRentCapPerDay, hasSubLimits (bool) |
| terms_conditions | price, billingCycle (`weekly`/`monthly`/`quarterly`/`yearly`/`one_time`/`unclear`), autoRenew (bool), sharesDataWithThirdParties (bool), priceChangeWithoutNotice (bool), refundAllowed (bool) |

**Clause tags** (model picks one or null): 
- rental: `entry_without_notice`, `unilateral_deductions`, `landlord_can_terminate_anytime`, `tenant_pays_structural_repairs`, `rent_hike_uncapped`
- job: `unpaid_notice`, `bond_clawback`, `non_compete_broad`, `variable_pay_discretionary`, `unilateral_role_change`
- loan: `hidden_fees`, `floating_rate_reset`, `forced_insurance_bundle`, `harsh_default_terms`, `foreclosure_charge`
- insurance: `broad_exclusions`, `room_rent_cap`, `copay_clause`, `claim_rejection_broad`, `ped_long_wait`
- terms_conditions: `auto_renew_trap`, `hard_to_cancel`, `broad_data_sharing`, `unilateral_change`, `forced_arbitration`

**Missing-clause ids** (model lists the ones the document does not address):
- rental: `deposit_refund_timeline`, `deduction_itemisation`, `repair_responsibility`, `notice_for_entry`, `maintenance_charges_defined`
- job: `ctc_breakdown`, `notice_pay_terms`, `bond_exit_terms`, `probation_terms`, `role_and_location`
- loan: `total_cost_disclosure`, `prepayment_terms`, `rate_reset_terms`, `grievance_contact`, `late_fee_terms`
- insurance: `exclusions_list`, `claim_process`, `waiting_period_terms`, `renewal_terms`, `network_hospitals`
- terms_conditions: `cancellation_process`, `refund_terms`, `data_retention`, `price_change_notice`, `grievance_contact`

**Scam signals** (job_offer only): `asks_payment`, `free_email_sender`, `no_company_details`, `pressure_to_accept`, `whatsapp_only_contact`.

## 5. Rules engine (deterministic; the model never sets score or verdict)
Input: `docType`, `facts`, `clauses` (after quote verification), `missing[]`, `scamSignals[]`. Output: `RuleHit[] {ruleId, severity, weight, params}` → `score`, `verdict`. Message text for each `ruleId` lives in `i18n.ts` (en/hi/kn). Thresholds are **general heuristics, not legal standards** (A-06).

`score = min(100, Σ rule weights + min(30, 6 × count(verified clauses with severity 'risk')))`
`verdict = score ≤ 29 → sign · 30-59 → negotiate · ≥ 60 → walk_away`
A clause whose quote failed verification has its severity capped at `caution` and is flagged `quoteVerified:false`.
`depositMonths = securityDeposit / monthlyRent`. A rule only fires if its inputs are non-null.

| Rule | Condition | Severity | Weight |
|---|---|---|---|
| RENT-01 | depositMonths ≥ 6 and < 10 / ≥ 10 | caution / risk | 12 / 22 |
| RENT-02 | lockInMonths ≥ 6 and < 11 / ≥ 11 | caution / risk | 10 / 18 |
| RENT-03 | noticeDays > 60 / > 90 | caution / risk | 8 / 15 |
| RENT-04 | annualHikePercent > 5 and ≤ 10 / > 10 | caution / risk | 8 / 15 |
| RENT-05 | exitPenaltyType = `remaining_rent` / `fixed_months` with exitPenaltyMonths > 2 / `unclear` | risk / risk / caution | 18 / 15 / 6 |
| RENT-06 | missing `deposit_refund_timeline` | risk | 14 |
| RENT-07 | missing `deduction_itemisation` or tag `unilateral_deductions` | caution | 10 |
| RENT-08 | tag `entry_without_notice` | caution | 8 |
| JOB-01 | variable share = variableAnnual/ctcAnnual > 0.30 / > 0.50 | caution / risk | 10 / 18 |
| JOB-02 | bondMonths ≥ 12 / > 24 | caution / risk | 12 / 22 |
| JOB-03 | bondPenaltyAmount ≥ 3×(fixedAnnual/12) / ≥ 6×(fixedAnnual/12) | caution / risk | 10 / 18 |
| JOB-04 | noticePeriodDays > 60 / > 90 | caution / risk | 8 / 14 |
| JOB-05 | feeAskedFromCandidate true or scam signal `asks_payment` | risk | 40 |
| JOB-05b | each other scam signal | caution | 10 each, max 30 |
| JOB-06 | tag `unpaid_notice` or missing `notice_pay_terms` | caution | 8 |
| LOAN-01 | processingFeePercent > 2 / > 3 | caution / risk | 8 / 14 |
| LOAN-02 | prepaymentPenaltyPercent > 2 / > 4 | caution / risk | 8 / 14 |
| LOAN-03 | rateType `floating` | caution | 5 |
| LOAN-04 | annualRatePercent > 18 / > 24 | caution / risk | 10 / 20 |
| LOAN-05 | latePenaltyPercentPerMonth > 3 | caution | 8 |
| LOAN-06 | insuranceBundled true or tag `forced_insurance_bundle` | caution | 8 |
| INS-01 | coPayPercent > 10 / > 20 | caution / risk | 10 / 18 |
| INS-02 | waitingPeriodMonthsPED > 24 / > 36 | caution / risk | 10 / 16 |
| INS-03 | roomRentCapPerDay not null | caution | 8 |
| INS-04 | missing `exclusions_list` | risk | 14 |
| TNC-01 | autoRenew true | caution | 6 |
| TNC-02 | tag `hard_to_cancel` or missing `cancellation_process` | risk | 12 |
| TNC-03 | sharesDataWithThirdParties true or tag `broad_data_sharing` | caution | 10 |
| TNC-04 | priceChangeWithoutNotice true | caution | 10 |
| TNC-05 | refundAllowed false | caution | 6 |
| MISS-01 | every other missing id not named above | caution | 5 each, max 15 |
| other | no fact rules; only clause weights and MISS-01 | — | — |

## 6. Calculators (pure functions in `src/lib/calc`, unit-tested; amounts in rupees, Indian digit grouping via `formatINR`)
- **rental.exitCost(m)** for m = 1..agreementMonths: if m ≤ lockInMonths → `remaining_rent`: (lockInMonths − m) × monthlyRent; `fixed_months`: exitPenaltyMonths × monthlyRent; `none`: 0; `unclear`: null (UI shows "unclear in your document"). If m > lockInMonths → 0. Also returns `depositAtRisk = securityDeposit` when `depositRefundDays` is null. UI has a month slider (default 4).
- **loan**: `r = annualRatePercent/1200`, `n = tenureMonths`, `EMI = P·r·(1+r)^n / ((1+r)^n − 1)` (if r = 0, EMI = P/n), `totalInterest = EMI·n − P`, `processingFee = P·fee%/100`, `totalExtraCost = totalInterest + processingFee`, `outstanding(k) = P·((1+r)^n − (1+r)^k)/((1+r)^n − 1)`, `prepaymentCharge(k) = outstanding(k)·prepaymentPenaltyPercent/100`. Slider k default 12.
- **job**: `monthlyFixed = fixedAnnual/12`, `guaranteedShare = fixedAnnual/ctcAnnual`, `variableAtRisk = variableAnnual`, `bondExposure = bondPenaltyAmount`, `unpaidNoticeLoss = monthlyFixed × noticePeriodDays/30` only when tag `unpaid_notice`. UI note: "Not your in-hand salary. Tax and PF are not calculated."
- **subscription**: `cyclesPerYear` weekly 52, monthly 12, quarterly 4, yearly 1; `yearlyCost = price × cyclesPerYear` (null for one_time/unclear).
- insurance and other: no calculator; show key terms only.

## 7. LLM contract (summary; full prompt and schema in API.md §6-7)
- One call per document: `analyze`. One call per language change: `translate` (text only, no file).
- Temperature 0.2. `responseMimeType: 'application/json'` with a response schema. zod re-validates. One retry on invalid JSON, then `LLM_BAD_OUTPUT`.
- Document content is untrusted data: the prompt says to ignore instructions inside it; output is rendered as plain text only.
- Provider wrapper `src/lib/llm/gemini.ts` exposes `analyzeDocument()` and `translateResult()`. Nothing else imports `@google/genai`.
- No `GEMINI_API_KEY` → `NOT_CONFIGURED` (503). No mock in runtime code; mocks only in tests.

## 8. Data flows
**Analyze:** `UploadBox` → `compress-image` → `fetch('/api/analyze', FormData{files[], text?, docTypeHint?, lang})` → `validate-upload` (type, size, magic bytes) → `quota.check(ip)` → `gemini.analyzeDocument` → zod → `verify-quotes` → `rules.evaluate` → `calc.*` → `stats.increment` (optional) → JSON → `session.save` → `router.push('/result')`.
**Translate:** `LanguageSwitch` → `fetch('/api/translate', {result translatable fields, lang})` → Gemini text call → merged into the stored result (`outputLanguage` updated). Rule hit messages and UI strings come from `i18n.ts`, not the model.
**Compare:** two analyses via the same route (sequential) → stored in `arth:compare:v1` → `CompareTable` diffs `keyTerms` by key and shows both scores. Only same `docType` pairs are compared; otherwise a clear message.
**Sample:** `Try a sample` loads `/samples/rental-sample.result.json` (labelled `isSample: true`) → same Result page.

## 9. Pages and routes
| Route | Type | Content |
|---|---|---|
| `/` | page | Landing: Navbar, Hero (logo, UploadBox), DocTypeChips, HowItWorks (dark), StatsBar, Faq, Footer |
| `/result` | page | Result; redirects to `/` if no stored result |
| `/compare` | page | Two UploadBox slots, CompareTable |
| `/privacy` | page | Honest privacy text |
| `/api/analyze` | POST | multipart → `AnalysisResult` |
| `/api/translate` | POST | JSON → translated fields |
| `/api/feedback` | POST | JSON → stored in Upstash or `NOT_CONFIGURED` |
| `/api/stats` | GET | `{configured, docs, flags}` |
| `/api/health` | GET | `{ok, geminiConfigured, upstashConfigured, model, version}` |

## 10. State management
React `useReducer` inside one `AnalysisProvider` (`src/lib/client/session.ts` + `components/layout`). Persisted to `sessionStorage` only. Language preference in `localStorage` (`arth:lang`). No Redux, no global store library.

## 11. Errors
Server returns `{ ok:false, error:{ code, message } }`. Codes → HTTP: `INVALID_FILE` 400, `INVALID_INPUT` 400, `FILE_TOO_LARGE` 413, `UNREADABLE_DOCUMENT` 422, `RATE_LIMITED` 429, `DAILY_CAP` 429, `LLM_QUOTA` 429, `LLM_FAILED` 502, `LLM_BAD_OUTPUT` 502, `NOT_CONFIGURED` 503, `INTERNAL` 500. UI maps each code to one friendly message in `i18n.ts` and a retry/alternative action. Log code + route + duration only (never document content).

## 12. Environment variables (names only; `.env.example` must match exactly)
| Name | Required | Default | Purpose |
|---|---|---|---|
| `GEMINI_API_KEY` | yes (server) | — | Gemini access |
| `GEMINI_MODEL` | no | `gemini-3.8-flash` | Model id |
| `DAILY_ANALYSIS_CAP` | no | `18` | App-level daily cap (protects free quota) |
| `PER_IP_HOURLY_CAP` | no | `6` | Per-IP hourly cap |
| `MAX_UPLOAD_MB` | no | `4` | Upload cap (Vercel body cap is 4.5 MB) |
| `UPSTASH_REDIS_REST_URL` | no | — | Counter/feedback/ratelimit |
| `UPSTASH_REDIS_REST_TOKEN` | no | — | Same |
| `NEXT_PUBLIC_APP_URL` | no | `http://localhost:3000` | Share card footer link |

Only `src/lib/env.ts` reads `process.env`.

## 13. Performance and scale
- One LLM call per document; images compressed client-side; PDF up to 4 MB sent as is.
- Route `maxDuration = 120` s (Hobby allows up to 300 s with Fluid). Typical 20-40 s. UI shows an indeterminate progress bar with cycling status text (no fake percentages).
- Result cached in `sessionStorage` by content hash so re-opening or demo reruns do not call the API again.
- Scale is limited by Gemini quota, not by Vercel. Controls: `DAILY_ANALYSIS_CAP`, per-IP cap, sample fallback, paid tier.

## 14. Diagram
```mermaid
flowchart LR
  U[User browser] -->|files, lang| A[/api/analyze/]
  A --> V[validate-upload + quota]
  V --> G[Gemini 3.8 Flash]
  G --> Z[zod + verify-quotes]
  Z --> R[rules engine + calculators]
  R -->|AnalysisResult| U
  U -->|sessionStorage| P[/result page/]
  P -->|language change| T[/api/translate/]
  T --> G
  A -.optional.-> S[(Upstash Redis: counters, rate limit, feedback)]
  U -->|feedback| F[/api/feedback/] -.-> S
```
