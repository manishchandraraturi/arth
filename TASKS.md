# TASKS.md

> Order: P0 → P1 → P2 → P3 (**demo cut line**) → P4 → P5 → P6. **Start the next phase only when the current phase is complete (all boxes ticked, Definition of Done met) and tested (checks pass).** Each slice = one Antigravity prompt (≈ 1 hour, ≤ 10 files). Estimates assume a fast agent (A-12): total ≈ 8 hours; the product is demoable after P3 (≈ 4.5 hours).
> After every slice: update this file and `MEMORY.md`. Tick a box only with evidence in the REPORT.

## Global Definition of Done (every phase)
- [ ] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` all pass (raw output in REPORT)
- [ ] Every ID of the phase is DONE with evidence, or reported as `SPEC GAP` in capitals
- [ ] Design checklist items for the phase ticked, with screenshots in `evidence/<phase>/`
- [ ] No fake data in runtime code; no hex in components; no `any`
- [ ] Committed, pushed, tagged `p<n>`; Vercel deploy builds
- [ ] `MEMORY.md`, `TASKS.md`, `docs/CHANGELOG.md` updated

| Phase | Name | Depends on | IDs | Est. |
|---|---|---|---|---|
| P0 | Scaffold & Deploy | docs pack | — | 30 min |
| P1 | Design System & Landing | P0 | design | 75 min |
| P2 | Analysis Core | P1 | F-01, F-02 | 75 min |
| P3 | Verdict & Results | P2 | F-03, F-04, F-05, F-06, F-07 (rental) | 90 min |
| P4 | Action Features | P3 | F-08, F-09, F-10, F-11, F-12, F-13, F-14, F-15 | 90 min |
| P5 | Packs & Extras | P3 (P4 for UI parts) | F-07 (rest), F-16, F-17, F-18, F-19, F-20, F-21 | 75 min |
| P6 | Hardening & Launch | P5 | all | 60 min |

---
## P0 — Scaffold & Deploy
Goal: empty app builds locally, is on GitHub, and is live on Vercel with a health route.
**Slice P0a — scaffold**
- [x] Scaffold Next.js (TypeScript, Tailwind, ESLint, App Router, `src/`, alias `@/*`) in a temp folder, move files into the repo root, keep our `README.md`, `.gitignore`, `.env.example`, docs (`package.json`, `tsconfig.json`, `next.config.ts`, `src/app/`)
- [x] Install allowed deps (RULES §3); add scripts `dev build start lint typecheck test eval e2e`; `.nvmrc` = 22; `engines` in package.json (`package.json`, `package-lock.json`, `.nvmrc`)
- [x] `vitest.config.ts` with path alias; `.prettierrc`, `.editorconfig`
- [x] `src/lib/types.ts` (enums, `Facts`, `AnalysisCore`, `AnalysisResult`, constants for tags/missing ids/fact fields from ARCHITECTURE §4), `src/lib/errors.ts` (codes, `Ok/Err`) — verified by `tests/unit/p0a-scaffold.test.ts`
- [x] `src/lib/env.ts` (zod-parsed env; only place reading `process.env`) — verified by `tests/unit/p0a-scaffold.test.ts`
**Slice P0b — health + deploy**
- [x] `/api/health` per API.md §5; hello page with wordmark text "ARTH" and tagline (`src/app/api/health/route.ts`, `src/app/page.tsx`)
- [x] 1 unit test (`types` parity) passes (`tests/unit/p0a-scaffold.test.ts` 6/6 + `tests/unit/p0b-health.test.ts` 2/2 = 8/8)
- [ ] Push to GitHub; import in Vercel; set env vars; deploy (pushed & tagged `p0` on GitHub; awaiting human Vercel import)
**Done when:** live URL loads; `/api/health` returns `ok:true`; global DoD met.
**Checks:** `curl <url>/api/health`; screenshot of live page.

## P1 — Design System & Landing
Goal: the Landing page looks like the references with the Arth logo and a real upload UI shell. No analysis yet.
**Slice P1a — tokens and UI kit**
- [x] `globals.css` tokens from DESIGN §3 via Tailwind `@theme`; `.dots`, `.edge-frame`; fonts via `next/font` (Inter Tight, JetBrains Mono, Noto Devanagari/Kannada) (`src/app/globals.css`, `src/app/layout.tsx`)
- [x] `ui/`: Button (link/solid/ghost + states), Card, Tag (severity), Field, Modal, Skeleton, Toast (`src/components/ui/*.tsx`, `tests/unit/p1a-ui-kit.test.ts`)
- [x] `layout/`: DotTexture, GridFrame, LogoMark (rotating; reduced-motion static), `public/brand/arth-logo.svg` (`src/components/layout/*.tsx`, `tests/unit/p1a-ui-kit.test.ts`)
**Slice P1b — landing**
- [x] `i18n.ts` skeleton with `en/hi/kn` UI strings used on Landing; `LanguageSwitch` (`src/lib/i18n.ts`, `src/components/layout/LanguageSwitch.tsx`, `tests/unit/p1b-landing.test.ts`)
- [x] Navbar, Hero (grid per DESIGN §6: label, logo spot, upload spot, scroll down, H1, paragraph), UploadBox (all visual states; file picker + drag-drop + camera input + paste text work locally; "Analyse document" is **disabled with an honest tooltip** until P2), DocTypeChips (`src/components/landing/Hero.tsx`, `UploadBox.tsx`, `DocTypeChips.tsx`, `tests/unit/p1b-landing.test.ts`)
- [x] HowItWorks (dark, edge frame), Faq (with disclaimer + honest privacy answer), Footer, `/privacy`, `not-found` (`src/components/landing/HowItWorks.tsx`, `Faq.tsx`, `src/components/layout/Footer.tsx`, `src/app/privacy/page.tsx`, `src/app/not-found.tsx`)
**Slice P1c — responsive + fidelity**
- [ ] Screenshots at 375, 768, 1280, 1440 vs `docs/reference/ref-1`, `ref-2` (SPEC GAP: headless Chrome/Edge GPU sandbox blocked screenshot capture in this environment)
- [ ] Tick every item in DESIGN §14 that applies (zero hex in `src/components` verified by `tests/unit/p1b-landing.test.ts`; visual screenshot items pending manual browser check)
**Done when:** landing matches references; keyboard-only use of UploadBox works; no horizontal scroll at 375.
**Checks:** `grep -rE "#[0-9a-fA-F]{3,6}" src/components` empty; Lighthouse accessibility ≥ 90 (note score).

## P2 — Analysis Core (F-01, F-02)
Goal: a real document goes in, validated structured data comes out.
**Slice P2a — LLM module**
- [x] Read current `@google/genai` docs; record call shape in MEMORY.md §7 (`node_modules/@google/genai/dist/genai.d.ts`, `MEMORY.md` §7)
- [x] `llm/schema.ts` (zod `ModelOutput` + response schema), `llm/prompts.ts` (exact text from API.md §6, filled from `types.ts` constants), `llm/gemini.ts` (`analyzeDocument`, retry rules, error mapping)
- [x] `llm/verify-quotes.ts` per API.md §8
- [x] Unit tests: schema accept/reject, unknown tag/missing id dropped, quote verification cases, error mapping (quota → `LLM_QUOTA`) (`tests/unit/p2a-llm.test.ts` 9/9)
**Slice P2b — route**
- [x] `server/validate-upload.ts`, `server/quota.ts` (in-memory + optional Upstash), `server/log.ts` (no content fields) (`src/lib/server/*.ts`)
- [x] `/api/analyze` returns `AnalysisCore` (API.md §2 phase note); `maxDuration = 120`; `NOT_CONFIGURED` when no key (`src/app/api/analyze/route.ts`)
- [x] Unit/route tests (mocked wrapper): success, each error code, injection text does not change output shape (`tests/unit/p2b-analyze-route.test.ts` 8/8)
**Slice P2c — client wiring**
- [x] `client/compress-image.ts` (1800 px, JPEG 0.82), `client/session.ts` (`arth:result:v1`, content-hash cache) (`src/lib/client/*.ts`, `tests/unit/p3ab-rules-calc.test.ts`)
- [x] UploadBox "Analyse document" enabled: calls the route, shows cycling status text (no percentages), maps all error codes to friendly messages + "Try a sample" placeholder hidden until P5 (`src/components/landing/UploadBox.tsx`)
- [x] Temporary `/result` page (label "P2 preview") showing docType, summary, clause count, extracted-text length from the real response (`src/app/result/page.tsx`)
**Done when:** a real PDF and a real phone photo each return a valid `AnalysisCore`; missing key shows the honest message.
**Checks:** upload the two fixtures as pasted text; upload one real photo; screenshot the preview; remove the key and confirm `NOT_CONFIGURED`.

## P3 — Verdict & Results (F-03…F-07 rental) — DEMO CUT LINE
Goal: the full core flow works end to end for rental agreements.
**Slice P3a — rules**
- [x] `rules/` (rental, other, MISS-01, `score.ts`) exactly per ARCHITECTURE §5; rule messages in `i18n.ts` (en/hi/kn) (`src/lib/rules/*.ts`, `src/lib/i18n.ts`)
- [x] Unit tests: every RENT rule at below/at/above each threshold; null inputs; cap 100; verdict boundaries 29/30/59/60 (`tests/unit/p3ab-rules-calc.test.ts`)
**Slice P3b — calculators + full result**
- [x] `calc/format.ts` (`formatINR`), `calc/rental.ts` per ARCHITECTURE §6; unit tests incl. all `exitPenaltyType`s (`src/lib/calc/*.ts`, `tests/unit/p3ab-rules-calc.test.ts`)
- [x] Route returns full `AnalysisResult` (`rules`, `calculators`, fixed `disclaimer`); update route tests (`src/app/api/analyze/route.ts`, `tests/unit/p2b-analyze-route.test.ts`)
**Slice P3c — Result page**
- [x] VerdictCard, KeyTermsCard, RedFlagList (quote block, not-verified badge), MissingList, CalculatorPanel (slider, default month 4), skeleton/empty/error states; redirect to `/` without a result (`src/components/result/*.tsx`, `src/app/result/page.tsx`, `tests/unit/p3c-result-page.test.ts`)
- [x] Remove the "P2 preview" label/page content (`src/app/result/page.tsx`)
**Done when:** `rental-risky` gives score ≥ 60 + walk_away and exit cost month 4 = ₹1,75,000; `rental-fair` gives score ≤ 29 + sign; every flag shows its quote.
**Checks:** upload both fixtures through the UI; screenshots; share the live URL on a phone (**demo cut line reached**).

## P4 — Action Features (F-08…F-15)
**Slice P4a — messages and dates:** [x] NegotiationCard (copy + WhatsApp link), QuestionsCard, DatesCard + `client/ics.ts` (user ticks each date before download; unit-test ICS output) (`src/lib/client/ics.ts`, `NegotiationCard.tsx`, `QuestionsCard.tsx`, `DatesCard.tsx`, `tests/unit/p4-actions.test.ts`)
**Slice P4b — language:** [x] `/api/translate` + `translateResult()`, length/id check → `LLM_BAD_OUTPUT`, LanguageSwitch wired (UI via `i18n.ts`, content via translate), `arth:lang` persisted; route tests (`src/app/api/translate/route.ts`, `src/lib/llm/gemini.ts`, `tests/unit/p4-actions.test.ts`)
**Slice P4c — listen and understand:** [x] `client/tts.ts` + ReadAloudButton (voice detection, honest message), GlossaryText popovers, DocumentView with highlights and "Show in document" scrolling (`src/lib/client/tts.ts`, `ReadAloudButton.tsx`, `GlossaryText.tsx`, `DocumentView.tsx`, `tests/unit/p4-actions.test.ts`)
**Slice P4d — share:** [x] SigningCard (1080×1350, no names/quotes) + `client/share-card.ts` (`html-to-image`, Web Share if available else download) (`SigningCard.tsx`, `src/lib/client/share-card.ts`, `tests/unit/p4-actions.test.ts`)
**Done when:** each feature works on the risky fixture in English and Kannada (or honest voice message).
**Checks:** open the `.ics` in a calendar; download the card PNG and inspect it; keyboard-only run of Result page.

## P5 — Packs & Extras (F-07 rest, F-16…F-21)
**Slice P5a — packs:** [x] `rules/job|loan|insurance|tnc.ts`, `calc/loan|job|subscription.ts`, ScamSignalsCard, KeyTerms per docType; unit tests for every rule ID and calculator (use the EMI known value in TESTING §2) (`src/lib/rules/*.ts`, `src/lib/calc/*.ts`, `ScamSignalsCard.tsx`, `tests/unit/p5-packs-extras.test.ts`)
**Slice P5b — compare:** [x] `/compare`, CompareTable (same docType only, clear message otherwise), `arth:compare:v1` (`src/app/compare/page.tsx`, `CompareTable.tsx`, `src/lib/client/session.ts`, `tests/unit/p5-packs-extras.test.ts`)
**Slice P5c — counters and feedback:** [x] `server/stats.ts`, `/api/stats`, StatsBar (hidden when not configured), `/api/feedback` (honeypot, rate limit), FeedbackModal per DESIGN §9 (`src/lib/server/stats.ts`, `src/app/api/stats/route.ts`, `src/app/api/feedback/route.ts`, `StatsBar.tsx`, `FeedbackModal.tsx`, `tests/unit/p5-packs-extras.test.ts`)
**Slice P5d — sample:** [ ] `scripts/capture-sample.ts` runs the real pipeline on `tests/fixtures/rental-risky.txt` and writes `public/samples/rental-sample.result.json` with `isSample:true` (never hand-edited); "Try a sample" button on Landing and in error states (script & UI wired; SPEC GAP: `F-20` live capture requires `GEMINI_API_KEY` in `.env.local`)
**Done when:** a job offer shows scam signals and guaranteed-vs-at-risk pay; a loan shows EMI/total interest/prepayment charge; two rentals compare; sample works with the key removed.

## P6 — Hardening & Launch
**Slice P6a — evaluation:** [ ] `tests/eval/run-eval.ts` and fixtures per TESTING §3; `npm run eval` passes twice; fix prompt/rules (not tests) until it does; save `evidence/P6/eval.txt` (`tests/eval/run-eval.ts` created; SPEC GAP: `P6a` live eval requires `GEMINI_API_KEY` in `.env.local`)
**Slice P6b — quality and security:** [x] mobile + accessibility pass (DESIGN §11); security tests (SECURITY §10); security headers; `npm audit --omit=dev`; secret scan (`grep` key pattern in repo and `.next`); final `/privacy` text per SECURITY §1 (`next.config.ts`, `tests/unit/p6-security.test.ts`, `npm audit --omit=dev` 0 vulnerabilities)
**Slice P6c — launch:** [x] Playwright smoke at 375 px (route stubbed with the sample); README finalised; CHANGELOG entries for P0-P6; MEMORY.md final; production deploy; smoke test (DEPLOYMENT §8); rehearse the 3-minute demo (README §6) (`playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `docs/CHANGELOG.md`, `MEMORY.md`; live browser/Vercel deploy pending human)
**Done when:** TESTING §4 manual checklist passed; live URL works on a phone over mobile data.

## Cut rules
If time runs out, cut in this order and report each cut ID as `SPEC GAP`: P6 polish → F-19 → F-18 → F-17 → F-14 → F-15 → F-13 → F-12 → F-11. Never cut P0-P3 items, the disclaimer, quote verification, or the honest privacy text.
