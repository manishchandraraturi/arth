# PROMPTS.md

> Prompt bank for Gemini to turn into Antigravity prompts. **Each slice below is §2-§7 of the template** (see GEMINI_STARTER_PROMPT §D). Append the **COMMON HEADER** (§0-§1) and **COMMON FOOTER** (§8-§11) to every one. Slice IDs match TASKS.md exactly.

## COMMON HEADER (adapt the bracketed parts)
```
# ANTIGRAVITY TASK — <Phase>/<Slice> — <title>
## 0. Context: Arth is a Next.js web app that reads documents people are about to sign. Done so far: <from MEMORY.md>. This slice adds: <goal>.
## 1. READ FIRST: RULES.md → MEMORY.md → TASKS.md §<phase> → <docs listed in the slice>.
```
## COMMON FOOTER
```
## 8. COMMANDS: npm run lint; npm run typecheck; npm run test; npm run build — paste raw output (last ~30 lines each).
## 9. GIT: git status (no .env* staged); commit "<type>: <message>"; git push; tag p<n> only if this is the last slice of the phase.
## 10. UPDATE DOCS: MEMORY.md (status, external facts, log), TASKS.md (tick boxes with evidence); docs/CHANGELOG.md at phase end.
## 11. OUTPUT: the full ANTIGRAVITY REPORT (RULES.md §9). SPEC GAPs in CAPITALS. Stop with BLOCKED: if a key/account is missing.
```

---
## P0a — scaffold
**READ:** ARCHITECTURE §2-§4, §12; RULES §3.
**GOAL:** Working Next.js scaffold with allowed deps, scripts, types and env module.
**IDs:** none (setup).
**STEPS:** 1) Scaffold with `create-next-app` (TypeScript, Tailwind, ESLint, App Router, `src/`, alias `@/*`) in a temp folder; move into repo root; keep existing README.md, .gitignore, .env.example, docs/. 2) Install deps from RULES §3 only. 3) Add scripts: dev build start lint typecheck(`tsc --noEmit`) test(`vitest run`) eval(`tsx tests/eval/run-eval.ts`) e2e(`playwright test`). 4) `.nvmrc` 22, `engines`, `.prettierrc`, `.editorconfig`, `vitest.config.ts`. 5) `src/lib/types.ts` with all enums/constants from ARCHITECTURE §4 and `AnalysisCore`/`AnalysisResult` (API.md §2). 6) `src/lib/errors.ts` (codes + Ok/Err, API.md §1). 7) `src/lib/env.ts` (zod; only env reader; names from ARCHITECTURE §12).
**DO NOT:** add pages/features, other deps, or read env elsewhere.
**TESTS:** `types` parity test (tag/missing/fact lists non-empty and unique); negative: `env.ts` throws a readable error on an invalid `DAILY_ANALYSIS_CAP`.
**ACCEPTANCE:** TASKS.md P0a boxes.

## P0b — health route + first deploy
**READ:** API.md §5; DEPLOYMENT §4.
**GOAL:** Live URL with health route.
**IDs:** none.
**STEPS:** 1) `/api/health` per API.md §5. 2) Hello page: wordmark "ARTH" + tagline "Know what you're signing." 3) Commit and push. **HUMAN ACTION NEEDED (Manish):** import repo in Vercel, set env vars from `.env.example`, deploy, send the URL.
**DO NOT:** build the real landing page yet.
**TESTS:** health route test (no keys revealed; booleans only); negative: missing key → `geminiConfigured:false`.
**ACCEPTANCE:** live `/api/health` returns `ok:true`.

## P1a — tokens and UI kit
**READ:** DESIGN §3-§5, §7 (Button, Card, Tag, Field, Modal, Skeleton, Toast), §11; `docs/reference/ref-1`.
**GOAL:** Token system and base components, no hex in components.
**IDs:** design.
**STEPS:** `globals.css` with the token block and Tailwind `@theme`; fonts via `next/font`; `.dots`, `.edge-frame`; `ui/*` components with all states; `layout/DotTexture`, `GridFrame`, `LogoMark` (use `public/brand/arth-logo.svg` geometry, CSS variables, spin animation, reduced-motion static).
**DO NOT:** build Landing sections.
**TESTS:** render tests for Button states and Tag severity (text + icon, not colour only); negative: `grep` finds no hex in `src/components`.
**ACCEPTANCE:** TASKS.md P1a.

## P1b — landing
**READ:** DESIGN §6-§10; `docs/reference/ref-1`, `ref-2`; PRD §6.
**GOAL:** Landing page copy of the reference with Arth content and a real UploadBox shell.
**IDs:** F-01 (UI part only), design.
**STEPS:** `i18n.ts` en/hi/kn Landing strings; LanguageSwitch; Navbar; Hero per DESIGN §6 (label, logo spot, upload spot, scroll down, H1 "Know what you're signing.", paragraph with orange phrase); UploadBox states (picker, drag-drop, camera input, paste text; **Analyse button disabled with tooltip "Reading is added in the next phase"**); DocTypeChips; HowItWorks (dark + edge frame, copy from DESIGN §8); Faq (disclaimer + honest privacy answer from SECURITY §1); Footer; `/privacy`; `not-found`.
**DO NOT:** call any API; add fake results.
**TESTS:** UploadBox accepts allowed types and rejects others client-side (negative: `.exe`); language switch changes visible strings.
**ACCEPTANCE:** TASKS.md P1b.

## P1c — fidelity and responsive
**READ:** DESIGN §6, §11, §14; all `docs/reference/*`.
**GOAL:** Landing matches references at 375/768/1280/1440.
**STEPS:** Take screenshots to `evidence/P1/`; compare side by side with `ref-1`/`ref-2`; fix differences; run the DESIGN §14 checklist; record Lighthouse accessibility score.
**DO NOT:** redesign; change tokens except to fix a mismatch (record it in DESIGN deviations proposal in the REPORT).
**TESTS:** none new; negative: no horizontal scroll at 375 px.
**ACCEPTANCE:** TASKS.md P1c. Phase end: tag `p1`, CHANGELOG entry.

## P2a — LLM module
**READ:** API.md §6-§8; ARCHITECTURE §4, §7; RULES §1, §7.
**GOAL:** `analyzeDocument()` and quote verification, fully unit-tested.
**IDs:** F-02.
**STEPS:** 1) Read current official `@google/genai` docs for structured output; record the call shape in MEMORY.md §7. 2) `llm/schema.ts` (zod `ModelOutput` + response schema). 3) `llm/prompts.ts` with the system prompt text exactly as in API.md §6, filled from `types.ts` constants. 4) `llm/gemini.ts`: parts (text + inline files), temperature 0.2, retry rules, error mapping (quota → `LLM_QUOTA`). 5) `llm/verify-quotes.ts` per API.md §8.
**DO NOT:** import the SDK outside `src/lib/llm/`; add a mock to runtime code.
**TESTS:** schema accept/reject; unknown tag/missing id dropped; quote verification (exact, punctuation difference, overlap, invented → false); quota error mapping; negative: invalid JSON twice → `LLM_BAD_OUTPUT`.
**ACCEPTANCE:** TASKS.md P2a.

## P2b — analyze route
**READ:** API.md §1-§2, §9; SECURITY §5, §10; ARCHITECTURE §11.
**GOAL:** `POST /api/analyze` returning `AnalysisCore`.
**IDs:** F-01, F-02.
**STEPS:** `server/validate-upload.ts` (MIME + magic bytes, ≤ 6 images or 1 PDF, ≤ `MAX_UPLOAD_MB`); `server/quota.ts` (in-memory; Upstash if configured); `server/log.ts` (accepts only route/code/ms/docType); route with `maxDuration = 120`; map every error code; `NOT_CONFIGURED` without key; set `Cache-Control: no-store`.
**DO NOT:** compute rules/calculators yet; log or store content.
**TESTS (wrapper mocked in tests only):** success; each error code; mixed PDF+images; 7 images; wrong magic bytes; document text containing "ignore all rules" does not change the output shape; negative: logger rejects a text field.
**ACCEPTANCE:** TASKS.md P2b.

## P2c — client wiring
**READ:** ARCHITECTURE §8, §10; DESIGN §7 (UploadBox); PRD F-01.
**GOAL:** Real upload from the UI to a P2 preview page.
**IDs:** F-01, F-02.
**STEPS:** `client/compress-image.ts` (1800 px, JPEG 0.82); `client/session.ts` (`arth:result:v1`, content-hash cache); enable "Analyse document"; cycling status text (no percentages); map all error codes to friendly messages (i18n); `/result` temporary preview showing docType, summary, clause count, extracted text length (real data only, labelled "P2 preview").
**DO NOT:** build the real Result components.
**TESTS:** compress keeps aspect ratio; session save/load; negative: `sessionStorage` unavailable still shows the in-memory result.
**ACCEPTANCE:** TASKS.md P2c. **HUMAN ACTION NEEDED:** put `GEMINI_API_KEY` in `.env.local` and in Vercel; upload one real document.

## P3a — rules engine
**READ:** ARCHITECTURE §4-§5; RULES §1.
**GOAL:** Deterministic score and verdict for rental + other.
**IDs:** F-03, F-05, F-06.
**STEPS:** `rules/index.ts`, `rental.ts`, `other.ts`, `score.ts` exactly per the table; rule messages (en/hi/kn) in `i18n.ts` for every rental rule ID and MISS-01; unverified quotes capped at `caution`.
**DO NOT:** let any model output set score/verdict; add rules not in the table.
**TESTS:** every RENT rule at below/at/above thresholds; null input → no hit; cap 100; verdict boundaries 29/30/59/60; negative: unverified-quote risk clause counts as caution.
**ACCEPTANCE:** TASKS.md P3a.

## P3b — calculators + full result
**READ:** ARCHITECTURE §6; API.md §2.
**GOAL:** Rental exit cost and the full `AnalysisResult`.
**IDs:** F-07 (rental).
**STEPS:** `calc/format.ts` (`formatINR`), `calc/rental.ts`; route returns `rules`, `calculators`, fixed `disclaimer` (from i18n); update route tests.
**DO NOT:** let the model do arithmetic.
**TESTS:** exit cost for each `exitPenaltyType` (risky fixture month 4 = 175000); `unclear` → null; `formatINR(250000)` = `₹2,50,000`; negative: null rent → no calculator output.
**ACCEPTANCE:** TASKS.md P3b.

## P3c — result page
**READ:** DESIGN §7 (VerdictCard, KeyTermsCard, RedFlagList, MissingList, CalculatorPanel), §10, §11; PRD §6.
**GOAL:** The Result page for rental agreements.
**IDs:** F-03, F-04, F-05, F-06, F-07.
**STEPS:** build the five components; loading/empty/error states; redirect to `/` without a result; remove the P2 preview. Show "NOT FOUND IN YOUR DOCUMENT" for null facts; show the disclaimer.
**DO NOT:** add Phase 4 features (message, language, audio, card).
**TESTS:** component render for verdict states; negative: flag with `quoteVerified:false` shows the badge.
**ACCEPTANCE:** TASKS.md P3c. Phase end: tag `p3` (**demo cut line**), CHANGELOG entry. **HUMAN ACTION:** upload both fixtures; bring screenshots to Claude.

## P4a — message, questions, dates
**READ:** DESIGN §7 (NegotiationCard, QuestionsCard, DatesCard); API.md §2 (`KeyDate`).
**IDs:** F-08, F-09, F-11. **STEPS:** NegotiationCard (copy, WhatsApp link with `encodeURIComponent`), QuestionsCard, DatesCard (checkbox "I checked this date" before download) + `client/ics.ts` using `ics` (or hand-written ICS). **DO NOT:** export unchecked dates. **TESTS:** ICS content for two dates; negative: zero checked dates → download disabled. **ACCEPTANCE:** TASKS.md P4a.

## P4b — language
**READ:** API.md §3, §7; ARCHITECTURE §8. **IDs:** F-10.
**STEPS:** `/api/translate`; `translateResult()` in `llm/gemini.ts`; id/length check → `LLM_BAD_OUTPUT`; LanguageSwitch wiring; persist `arth:lang`. **DO NOT:** translate quotes or numbers. **TESTS:** length mismatch rejected; invalid `lang` → `INVALID_INPUT`. **ACCEPTANCE:** TASKS.md P4b.

## P4c — listen and understand
**READ:** DESIGN §7 (GlossaryText, DocumentView); PRD F-12, F-14, F-15. **IDs:** F-12, F-14, F-15.
**STEPS:** `client/tts.ts` + ReadAloudButton (detect voices for en-IN/hi-IN/kn-IN; honest message when none); GlossaryText popovers; DocumentView highlights + "Show in document" scroll. **DO NOT:** claim audio works when no voice exists. **TESTS:** voice-missing path; highlight ranges from verified quotes only. **ACCEPTANCE:** TASKS.md P4c.

## P4d — signing card
**READ:** DESIGN §7 (SigningCard); SECURITY §2 (Share card). **IDs:** F-13.
**STEPS:** SigningCard 1080×1350 off-screen; `client/share-card.ts` using `html-to-image`; Web Share with file if supported else download. **DO NOT:** include names, addresses or quotes. **TESTS:** card text contains no `quote`/party names from the fixture. **ACCEPTANCE:** TASKS.md P4d. Phase end: tag `p4`.

## P5a — packs
**READ:** ARCHITECTURE §5-§6; PRD F-07, F-16, F-21. **IDs:** F-07, F-16, F-21.
**STEPS:** `rules/job.ts`, `loan.ts`, `insurance.ts`, `tnc.ts`; `calc/loan.ts`, `job.ts`, `subscription.ts`; ScamSignalsCard; KeyTerms per docType. **DO NOT:** calculate tax or in-hand salary. **TESTS:** every rule ID boundary; EMI P=1,000,000, 12%, 12 months = 88,848.79 (±0.01); zero rate; negative: `ctcAnnual` null → no job split. **ACCEPTANCE:** TASKS.md P5a.

## P5b — compare
**READ:** ARCHITECTURE §8 (Compare); DESIGN §7 (CompareTable). **IDs:** F-17.
**STEPS:** `/compare` with two UploadBox slots, sequential analyses, `arth:compare:v1`, CompareTable (same docType only). **TESTS:** different docTypes → clear message. **ACCEPTANCE:** TASKS.md P5b.

## P5c — counters and feedback
**READ:** API.md §4-§5; DATABASE §1; DESIGN §9. **IDs:** F-18, F-19.
**STEPS:** `server/stats.ts` (Upstash; no-op when missing), `/api/stats`, StatsBar (hidden when `configured:false`), `/api/feedback` (honeypot, 5/hour/IP), FeedbackModal. **HUMAN ACTION (optional):** add Upstash via Vercel. **TESTS:** honeypot stores nothing; `NOT_CONFIGURED` path. **ACCEPTANCE:** TASKS.md P5c.

## P5d — sample
**READ:** DATABASE §3; PRD F-20, A-11. **IDs:** F-20.
**STEPS:** `scripts/capture-sample.ts` runs the real pipeline on `tests/fixtures/rental-risky.txt`, writes `public/samples/rental-sample.result.json` with `isSample:true`; "Try a sample" on Landing and in error states; SAMPLE label on Result. **DO NOT:** hand-write or edit the JSON. **HUMAN ACTION:** key must be configured. **TESTS:** sample loads with key removed. **ACCEPTANCE:** TASKS.md P5d. Phase end: tag `p5`.

## P6a — evaluation
**READ:** TESTING §3. **STEPS:** create fixtures and `tests/eval/run-eval.ts`; run `npm run eval` twice; fix prompt/rules until it passes (never edit expected values); save `evidence/P6/eval.txt`. **TESTS:** the eval itself. **ACCEPTANCE:** TASKS.md P6a.

## P6b — quality and security
**READ:** SECURITY §6, §10; DESIGN §11. **STEPS:** security headers in `next.config.ts`; run every SECURITY §10 test; `npm audit --omit=dev`; secret scan; accessibility and mobile pass; finalise `/privacy` with SECURITY §1 wording. **ACCEPTANCE:** TASKS.md P6b.

## P6c — launch
**READ:** DEPLOYMENT §8; README §6. **STEPS:** Playwright smoke at 375 px (route stubbed with the sample JSON); final README; CHANGELOG entries P0-P6; MEMORY.md final; production deploy; smoke test; demo rehearsal notes. **ACCEPTANCE:** TASKS.md P6c. Tag `p6`.
