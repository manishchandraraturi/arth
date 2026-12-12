# CHANGELOG.md

> Format: Keep a Changelog style. One entry per finished phase (tag `p0` … `p6`). Newest on top. The agent adds the entry when a phase is complete, together with the MEMORY.md update.

## Template
```
## [Phase Pn — Name] — YYYY-MM-DD — commit <short hash> — tag <pn>
### Added
- <feature ID> <what>
### Changed
- <what and why>
### Fixed
- <bug and root cause>
### Removed
- <what>
### Known issues
- <issue> (also in MEMORY.md)
### Evidence
- lint/typecheck/test/build: PASS (counts), screenshots in evidence/Pn/
```

## [Phase P6 — Hardening & Launch] — 2026-12-12 — tag p6
### Added
- `tests/eval/run-eval.ts` golden evaluation runner (`npm run eval`).
- Security response headers in `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`) and `tests/unit/p6-security.test.ts` (4 tests).
- `playwright.config.ts` and `tests/e2e/smoke.spec.ts` (`375×812` mobile smoke test).
### Known issues
- Live `npm run eval` (`P6a`) and `capture-sample.ts` (`F-20`) require `GEMINI_API_KEY` in `.env.local`.
### Evidence
- lint/typecheck/test/build: PASS (69/69 unit tests across 11 files); `npm audit --omit=dev`: 0 vulnerabilities.

## [Phase P5 — Packs & Extras] — 2026-12-12 — tag p5
### Added
- `src/lib/rules/{job,loan,insurance,tnc}.ts` and `src/lib/calc/{loan,job,subscription}.ts` (`F-07`, `F-16`, `F-21`).
- `ScamSignalsCard.tsx`, `/compare` (`CompareTable.tsx`, `arth:compare:v1` in `session.ts`) (`F-17`).
- `src/lib/server/stats.ts`, `GET /api/stats`, `StatsBar.tsx`, `POST /api/feedback`, `FeedbackModal.tsx` (`F-18`, `F-19`).
- `tests/fixtures/rental-{risky,fair}.txt`, `scripts/capture-sample.ts`, `"TRY A SAMPLE"` in `UploadBox.tsx`, `"SAMPLE"` badge in `VerdictCard.tsx` (`F-20`).
- Unit tests in `tests/unit/p5-packs-extras.test.ts` (7 tests).
### Known issues
- `public/samples/rental-sample.result.json` not yet captured (`NOT_CONFIGURED`: `GEMINI_API_KEY` missing in `.env.local`).
### Evidence
- lint/typecheck/test/build: PASS (65/65 unit tests across 10 files).

## [Phase P4 — Action Features] — 2026-12-12 — tag p4
### Added
- `src/lib/client/ics.ts` (`ics`), `NegotiationCard`, `QuestionsCard`, `DatesCard` (F-08, F-09, F-11).
- `translateResult()` in `src/lib/llm/gemini.ts` and `POST /api/translate` in `src/app/api/translate/route.ts` with shape/length verification (F-10).
- `src/lib/client/tts.ts`, `ReadAloudButton`, `GlossaryText`, `DocumentView` with verified-only highlights and `"Show in document"` scrolling (F-12, F-14, F-15).
- `SigningCard` (1080×1350, zero PII/quotes) and `src/lib/client/share-card.ts` (`html-to-image`) (F-13).
- Unit tests in `tests/unit/p4-actions.test.ts` (9 tests).
### Evidence
- lint/typecheck/test/build: PASS (58/58 unit tests across 9 files).

## [Phase P3 — Verdict & Results] — 2026-12-12 — tag p3
### Added
- `src/lib/rules/*` (`score.ts`, `rental.ts` `RENT-01`..`RENT-08`, `other.ts` `MISS-01`, `index.ts`) and localized rule/error/result copy in `src/lib/i18n.ts` (`en`/`hi`/`kn`).
- `src/lib/calc/format.ts` (`formatINR`) and `src/lib/calc/rental.ts` (`calculateRental`).
- `src/components/result/*` (`VerdictCard`, `KeyTermsCard`, `RedFlagList`, `MissingList`, `CalculatorPanel`) and complete `/result` page with skeleton/empty/redirect states.
- Unit tests `tests/unit/p3ab-rules-calc.test.ts` (9 tests) and `tests/unit/p3c-result-page.test.ts` (4 tests).
### Changed
- `POST /api/analyze` now returns full `AnalysisResult` (`rules`, `calculators`, `disclaimer`).
### Evidence
- lint/typecheck/test/build: PASS (49/49 unit tests across 8 files).

## [Phase P2 — Analysis Core] — 2026-12-12 — tag p2
### Added
- `src/lib/llm/*` (`schema.ts`, `prompts.ts`, `verify-quotes.ts`, `gemini.ts`) using `@google/genai` 3.9.0.
- `src/lib/server/*` (`validate-upload.ts` with MIME + magic-byte checks, `quota.ts` with SHA-256 IP + Upstash/in-memory caps, `log.ts` content-free logger).
- `src/app/api/analyze/route.ts` (`POST /api/analyze`, `maxDuration = 120`, `Cache-Control: no-store`).
- `src/lib/client/compress-image.ts` (1800 px, JPEG 0.82), `src/lib/client/session.ts` (`arth:result:v1` + content-hash cache), `UploadBox` wired to `/api/analyze`, temporary `/result` preview.
### Evidence
- lint/typecheck/test/build: PASS (45/45 unit tests across 7 files).

## [Phase P1 — Design System & Landing] — 2026-12-12 — tag p1
### Added
- `src/app/globals.css` `@theme` design tokens, `.dots`, `.edge-frame`, `.tabular-nums`, and `prefers-reduced-motion` rules; `next/font/google` fonts (`Inter_Tight`, `JetBrains_Mono`, `Noto_Sans_Devanagari`, `Noto_Sans_Kannada`) in `src/app/layout.tsx`.
- `src/components/ui/*` (`Button`, `Card`, `Tag`, `Field`, `Modal`, `Skeleton`, `Toast`) and `src/components/layout/*` (`DotTexture`, `GridFrame`, `LogoMark`, `LanguageSwitch`, `Navbar`, `Footer`).
- `src/lib/i18n.ts` (`en`/`hi`/`kn` copy), `src/components/landing/*` (`Hero`, `UploadBox`, `DocTypeChips`, `HowItWorks`, `Faq`), `src/app/page.tsx`, `src/app/privacy/page.tsx`, `src/app/not-found.tsx`.
- Unit tests `tests/unit/p1a-ui-kit.test.ts` (5 tests) and `tests/unit/p1b-landing.test.ts` (6 tests), including zero-hex-in-components check.
### Known issues
- Headless Chrome/Edge screenshot capture and Lighthouse CLI could not run in this sandboxed Windows environment (logged as SPEC GAP).
### Evidence
- lint/typecheck/test/build: PASS (19/19 unit tests across 4 files).

## [Phase P0 — Scaffold & Deploy] — 2026-12-12 — tag p0
### Added
- Next.js 16.5.1 (App Router, TypeScript strict, Tailwind v4) scaffold, allowed dependencies (`@google/genai`, `zod`, `html-to-image`, `ics`, `@upstash/redis`, `vitest`, `tsx`, `prettier`), `.nvmrc`, `.prettierrc`, `.editorconfig`, `vitest.config.ts`.
- `src/lib/types.ts`, `src/lib/errors.ts`, `src/lib/env.ts`.
- `src/app/api/health/route.ts` (`GET /api/health` with `Cache-Control: no-store`, dynamic rendering via `connection()`).
- Minimal P0 hello page in `src/app/page.tsx` and metadata in `src/app/layout.tsx`.
- Unit tests `tests/unit/p0a-scaffold.test.ts` (6 tests) and `tests/unit/p0b-health.test.ts` (2 tests).
### Changed
- Updated `package.json` `typecheck` script to `next typegen && tsc --noEmit`.
### Known issues
- Live Vercel deployment pending human project import.
### Evidence
- lint/typecheck/test/build: PASS (8/8 unit tests across 2 files).

## [Unreleased]
- Documentation pack created (v1.0, 2026-12-12). No code yet.
