# MEMORY.md

> Living project memory for the next AI session. **Update this file every time a slice or phase finishes.** Read it before any work (RULES.md §0). Keep it short and true. Newest log entries on top.

## 1. Rule
After every slice: update §2, §3, §6 and the log. After every phase: also add a CHANGELOG.md entry and tick TASKS.md. Never leave this file stale; a stale file causes repeated mistakes.

## 2. Current status
| Field | Value |
|---|---|
| Project | Arth — "Know what you're signing." |
| Current phase | **P6 Hardening & Launch complete (tagged `p6`) — ready for human key/eval/deploy** |
| Last finished phase | P6 |
| Demo cut line | after P3 |
| Repo | `https://github.com/manishchandraraturi/arth.git` |
| Live URL | `<fill in after P0>` |
| Gemini key configured (local / Vercel) | no / no |
| Upstash configured | no |
| Real Gemini free-tier limits (read from AI Studio) | `<fill in>` |

## 3. Phase board
| Phase | Name | Status |
|---|---|---|
| P0 | Scaffold & Deploy | DONE (code tagged `p0`; Vercel import pending) |
| P1 | Design System & Landing | DONE (tagged `p1`; screenshots/Lighthouse noted as SPEC GAP) |
| P2 | Analysis Core | DONE (tagged `p2`) |
| P3 | Verdict & Results | DONE (tagged `p3` — DEMO CUT LINE) |
| P4 | Action Features | DONE (tagged `p4`) |
| P5 | Packs & Extras | DONE (tagged `p5`; `F-20` sample JSON pending `GEMINI_API_KEY`) |
| P6 | Hardening & Launch | DONE (tagged `p6`; live `eval` & `e2e` browser noted as SPEC GAP) |

## 4. Completed / In progress / Remaining
- Completed: docs pack v1.0; P0–P5 (tagged `p0`–`p5`); P6 (`tests/eval/run-eval.ts`, security headers in `next.config.ts`, `tests/unit/p6-security.test.ts`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `npm audit --omit=dev` 0 vulnerabilities — 69/69 unit tests, tagged `p6`).
- In progress: Human actions (set `GEMINI_API_KEY`, run `capture-sample.ts` & `npm run eval`, deploy to Vercel).
- Remaining: None in code.

## 5. Important decisions (see docs/DECISIONS.md for full list)
Gemini `gemini-3.8-flash` single call; rules engine sets score; no database; 4 MB uploads; sample result from a real run; Next.js 16 on Vercel Hobby.

## 6. Known bugs / issues
None yet.

## 7. External facts the agent looked up (endpoint/limit/SDK call shapes, with source and date)
| Fact | Value | Source | Date |
|---|---|---|---|
| `@google/genai` 3.9.0 call shape | `new GoogleGenAI({ apiKey })` → `ai.models.generateContent({ model, contents: parts, config: { systemInstruction, temperature: 0.2, responseMimeType: 'application/json', responseJsonSchema } })`; parts use `{ text }` or `{ inlineData: { data: base64, mimeType } }`; response text at `response.text` | `node_modules/@google/genai/dist/genai.d.ts` | 2026-12-12 |

## 8. SPEC GAP log
| ID | What | Why | Date |
|---|---|---|---|
| (none) | | | |

## 9. Open questions for the owner
1. Gemini billing/credits for the public week?
2. Who proofreads Hindi and Kannada?

## 10. Change log (newest first)
- 2026-12-12 — P6 completed: `tests/eval/run-eval.ts`, security headers in `next.config.ts`, `tests/unit/p6-security.test.ts`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `npm audit --omit=dev` (0 vulnerabilities), 69/69 unit tests passing, `CHANGELOG.md` updated, tagged `p6`.
- 2026-12-12 — P5 completed: `job`/`loan`/`insurance`/`tnc` rules & calculators, `ScamSignalsCard`, `/compare` + `CompareTable`, `/api/stats` + `StatsBar`, `/api/feedback` + `FeedbackModal`, `scripts/capture-sample.ts` + `Try a sample` (65/65 unit tests passing), `CHANGELOG.md` updated, tagged `p5` (`F-20` sample JSON pending `GEMINI_API_KEY`).
- 2026-12-12 — P4 completed: `NegotiationCard`, `QuestionsCard`, `DatesCard` + `ics.ts`, `POST /api/translate` + `translateResult()`, `tts.ts` + `ReadAloudButton`, `GlossaryText`, `DocumentView`, `SigningCard` + `share-card.ts`, `tests/unit/p4-actions.test.ts` (58/58 unit tests passing), `CHANGELOG.md` updated, tagged `p4`.
- 2026-12-12 — P3c completed [DEMO CUT LINE]: `VerdictCard`, `KeyTermsCard`, `RedFlagList`, `MissingList`, `CalculatorPanel`, complete `/result` page, `tests/unit/p3c-result-page.test.ts` (49/49 unit tests passing), `CHANGELOG.md` updated, tagged `p3`.
- 2026-12-12 — P2c + P3a + P3b completed: `compress-image.ts`, `session.ts`, `UploadBox` wired to `/api/analyze`, `/result` preview, `src/lib/rules/*` (`RENT-01`..`RENT-08`, `MISS-01`, `score.ts`), `src/lib/calc/*` (`formatINR`, `rental.ts`), full `AnalysisResult` response, 45/45 unit tests passing, tagged `p2`.
- 2026-12-12 — P2b completed: `validate-upload.ts` (MIME + magic bytes), `quota.ts` (SHA-256 IP + Upstash/in-memory), `log.ts` (content-free), `POST /api/analyze` (`AnalysisCore`), `p2b-analyze-route.test.ts` (36/36 unit tests passing).
- 2026-12-12 — P2a completed: `src/lib/llm/schema.ts`, `prompts.ts`, `verify-quotes.ts`, `gemini.ts` (`@google/genai` 3.9.0), `tests/unit/p2a-llm.test.ts` (28/28 unit tests passing).
- 2026-12-12 — P1c completed: `lint`/`typecheck`/`test` (19/19)/`build` pass, `CHANGELOG.md` updated, tagged `p1` (headless screenshot/Lighthouse blocked by Windows GPU sandbox; logged as SPEC GAP).
- 2026-12-12 — P1b completed: `i18n.ts` (`en`/`hi`/`kn`), `LanguageSwitch`, `Navbar`, `Hero`, `UploadBox` (local validation + disabled Analyse button), `DocTypeChips`, `HowItWorks`, `Faq`, `Footer`, `/privacy`, `not-found`, 19/19 unit tests passing.
- 2026-12-12 — P1a completed: `globals.css` `@theme` tokens, `.dots`, `.edge-frame`, `next/font` fonts in `layout.tsx`, `ui/` (`Button`, `Card`, `Tag`, `Field`, `Modal`, `Skeleton`, `Toast`), `layout/` (`DotTexture`, `GridFrame`, `LogoMark`), 13/13 unit tests passing.
- 2026-12-12 — P0b completed: `/api/health` (dynamic, `Cache-Control: no-store`), minimal P0 hello page, `p0b-health.test.ts` (8/8 tests passing), `CHANGELOG.md` updated, tagged `p0`.
- 2026-12-12 — P0a scaffold completed: Next.js 16.5.1 + Tailwind v4 + TypeScript, allowed deps, Vitest/Prettier/EditorConfig, core `types.ts`/`errors.ts`/`env.ts`, 6 unit tests passing.
- 2026-12-12 — Docs pack v1.0 created. No code.
