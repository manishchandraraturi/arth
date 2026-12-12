# RULES.md

> Single source of rules for every AI that touches this repo (Antigravity, Gemini, anything else). `AGENTS.md` and `GEMINI.md` only point here. If a task prompt conflicts with these rules or with `docs/`, **the docs win**; report the conflict.

## 0. Always do this first
1. Read `RULES.md` (this file), then `MEMORY.md`, then `TASKS.md`, then the docs named in the task (`docs/PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `API.md`, …).
2. Restate the task in 2-3 lines and list the IDs (F-xx, phase) in scope.
3. When finished: update `MEMORY.md` and `TASKS.md` (checkboxes + log), run the commands in §8, commit, push, and send the REPORT (§9).

## 1. Must always
- Build every ID of the phase/slice, using the exact names in PRD/ARCHITECTURE/API/DESIGN.
- Work in small vertical pieces: one slice ≈ 1 hour, ≤ 10 files touched, ≤ 300 lines per file, ≤ 40 lines per function.
- Test as you go. Show raw command output as proof.
- Read the current official docs before using an API whose call shape you are unsure of (Gemini SDK, Next.js route handlers, Upstash). Record what you found in `MEMORY.md` → "External facts".
- Validate input at every boundary with zod. Return the `Result`/`Ok|Err` envelope from API.md.
- Use design tokens and the reference images for all UI.
- Stop and ask (use `BLOCKED:` format, §11) when a doc is ambiguous, a key/account is missing, or a vendor API differs from the docs.

## 2. Must never
- Invent libraries, functions, files, endpoints, model names or env vars. If it is not in the docs and you are not sure it exists, check the docs or stop.
- Add a dependency not listed in ARCHITECTURE §2 without a DECISIONS.md row first.
- Put fake data in runtime code. No key = `NOT_CONFIGURED` state. Mocks live only in `tests/`. The only allowed demo data is the F-20 sample captured from a real run.
- Let the model set score, verdict, calculators or `quoteVerified`. Code does that.
- Read `process.env` anywhere except `src/lib/env.ts`.
- Call Gemini from the browser, or import `@google/genai` outside `src/lib/llm/`.
- Use `any`, `@ts-ignore`, `dangerouslySetInnerHTML`, string-built queries, hex colours in components, other UI kits, or icon libraries.
- Log or store document content, extracted text, quotes or facts.
- Commit secrets, `.env.local`, or force-push.
- Delete, skip or weaken a test to make it pass. Report failing tests instead.
- Start the next phase before the current one is complete and tested.
- Leave dev servers running when you finish.
- Use these words about finished work: "should work", "probably", "mock", "placeholder", "for now", "TODO". Prove it or report it as a gap.

## 3. Allowed libraries (exact list; versions verified 2026-12-12; install with the version `npm` resolves for the range, do not invent others)
`next` 16.5.1 · `react`/`react-dom` 19.3.1 · `typescript` (from create-next-app) · `tailwindcss` 4.3.5 (+ its official Next/PostCSS plugin) · `@google/genai` 3.9.0 · `zod` 4.6.7 · `html-to-image` 1.11.13 · `ics` 3.13.0 · `@upstash/redis` 1.41.1 · dev: `vitest` 5.1.2, `@playwright/test` 1.66.0 (P6 only), `tsx`, `eslint` + `eslint-config-next` (from create-next-app), `prettier`.
**Forbidden:** any other UI kit (MUI, Chakra, shadcn, Bootstrap), icon packages, state libraries (Redux, Zustand), ORMs, auth libraries, analytics/tracking scripts, Tesseract/OCR packages, any LLM SDK other than `@google/genai`, packages published in the last 14 days.

## 4. Coding standards
- TypeScript strict. No `any`. Prefer `type`/`interface` from `src/lib/types.ts`.
- Names: files `kebab-case.ts` (components `PascalCase.tsx`), functions `camelCase`, types `PascalCase`, constants `UPPER_SNAKE_CASE`, env vars as in ARCHITECTURE §12, rule IDs as in ARCHITECTURE §5.
- One responsibility per file. Pure logic (rules, calc, verify-quotes) has no I/O and is unit-tested.
- Errors use the codes in API.md §1. Wrap risky calls in try/catch and map to a code.
- Comments explain **why**, not what. No commented-out code. No dead code.
- Formatting: Prettier defaults; LF line endings (CRLF warnings on Windows are harmless).
- Accessibility and UI rules: DESIGN.md §11. No dead buttons. Every screen has loading, empty and error states.

## 5. Handling and fixing errors
1. Read the whole error message and stack trace. Copy the key lines into your notes.
2. Find the root cause (reproduce, add a failing test if possible). Do not guess.
3. Fix the cause with the smallest change that does not break other things. Re-run **all** checks, not only the failing one.
4. Never swallow an error (`catch {}` is forbidden). Either handle it with a mapped code or re-throw.
5. Log server errors through `src/lib/server/log.ts` (route, code, duration, docType only).
6. If the same fix fails twice, stop, write what you tried in the REPORT, and ask.

## 6. Edge cases to always handle
Empty/oversized/wrong-type files; blurry or unrelated photos (`UNREADABLE_DOCUMENT`); multi-page documents; model returns invalid JSON; model returns unknown tag or id (drop + count); null facts (rules skip, UI says "not found in your document"); zero interest rate; `monthlyRent` = 0 or null (skip deposit rule); very long clauses; Hindi/Kannada text; missing voice for TTS; `sessionStorage` unavailable (still show result in memory, warn on refresh); quota exhausted (`DAILY_CAP`/`LLM_QUOTA` message + sample button); user double-clicks Analyse (disable while loading); slow network (cancel button).

## 7. Avoiding hallucination
- If the task needs a fact that is not in the docs (an endpoint, a limit, a name), look it up in the official docs or ask. Write the finding in `MEMORY.md`.
- Mark every unverified claim `UNVERIFIED` in code comments/docs.
- Use exact strings from docs (error codes, enums, copy) by copying them; do not paraphrase.
- Never claim a test passed without pasting its output.

## 8. Commands (run and paste raw output, last ~30 lines each)
`npm run lint` · `npm run typecheck` · `npm run test` · `npm run build` · (P6) `npm run eval`, `npm run e2e`.
Stop any command that hangs for more than 2 minutes and report it.

## 9. Mandatory REPORT format (end of every slice)
```
# ANTIGRAVITY REPORT
PHASE/SLICE: <e.g. P3 / 3b>
TASK: <one line>
STATUS: DONE | PARTIAL | BLOCKED
COMMIT: <short hash> · PUSHED: yes|no (paste git push result) · TAG: <tag or none>
## 1. What I built (plain English, ≤ 10 lines)
## 2. Files changed   | Path | New/Modified | Why |
## 3. IDs             | ID | DONE / PARTIAL / NOT DONE / SPEC GAP | Evidence (file:line, test name, screenshot) |
## 4. SPEC GAPS (CAPITALS) — "NONE" only if truly none:   SPEC GAP: <ID> — <WHAT> — <WHY>
## 5. Commands run (RAW output): lint, typecheck, test (counts + new test names), build
## 6. Manual verification (what I ran/clicked/saw) + screenshot paths in evidence/<phase>/
## 7. Acceptance criteria from TASKS.md  [x]/[ ] each with evidence
## 8. Deviations from docs/prompt (or NONE)
## 9. Assumptions (or NONE)
## 10. Env vars / accounts / actions needed from the human (names only)
## 11. Known issues / risks / unsure points
## 12. Suggestions (not implemented)
## 13. Updated docs: MEMORY.md ✔/✘ · TASKS.md ✔/✘ · CHANGELOG.md ✔/✘ (phase end)
## 14. Next suggested slice
```
A report with a missing section, or with summaries instead of raw output, is rejected.

## 10. Folders and files
Do not modify: `docs/reference/*`, `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN.md`, `docs/API.md` (propose changes in the REPORT instead). You may edit: `MEMORY.md`, `TASKS.md`, `docs/CHANGELOG.md`, `docs/DECISIONS.md` (append only). Screenshots go to `evidence/<phase>/` (git-ignored except `.gitkeep`; keep a copy outside the repo if needed).

## 11. STOP conditions
Stop and write `BLOCKED: <what> — <need> — <done so far>` when: a key/account is missing; docs are ambiguous or contradict each other; a vendor API differs from the docs; a change would be destructive; a needed file is in a do-not-modify folder; the slice would exceed 10 files.

## 12. Git
Commit to `main` in small steps with conventional commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`). Run `git status` first and confirm no `.env*` file is staged. `git push` after every slice. Tag finished phases `p0` … `p6`. Never force-push. Never create or change the remote. If no remote exists, stop and report.

## 13. Antigravity notes
Look at the reference images before building any UI. Keep plans short. Do not "improve" the design. Do not refactor unrelated code. Prefer finishing the slice over starting a new one.

## 14. Known traps of fast coding models
| Trap | Counter-instruction |
|---|---|
| Hardcoded sample data "to show the UI" | Empty state; only the F-20 real-run sample may be shown, labelled SAMPLE |
| Model output used as score/verdict | Only `rules/` code sets them |
| Mocking Gemini in runtime code | No key → `NOT_CONFIGURED` |
| UI drifting from the reference | Open `docs/reference/*`; tokens and components only |
| Skipping/weakening tests | Never; report failures |
| Reading env in many files | `env.ts` only |
| Starting the next phase early | Only the listed slice |
| Inventing SDK method names | Read current docs, record in MEMORY.md, or STOP |
| Giant files | Limits in §1 |
| Dead buttons / placeholder text | Works, hidden, or disabled with an honest tooltip |
| Claiming "done" without proof | Raw output in the REPORT |
