# MEMORY.md

> Living project memory for the next AI session. **Update this file every time a slice or phase finishes.** Read it before any work (RULES.md §0). Keep it short and true. Newest log entries on top.

## 1. Rule
After every slice: update §2, §3, §6 and the log. After every phase: also add a CHANGELOG.md entry and tick TASKS.md. Never leave this file stale; a stale file causes repeated mistakes.

## 2. Current status
| Field | Value |
|---|---|
| Project | Arth — "Know what you're signing." |
| Current phase | **P0 Scaffold & Deploy (P0a done, P0b next)** |
| Last finished phase | none |
| Demo cut line | after P3 |
| Repo | `https://github.com/manishchandraraturi/arth.git` |
| Live URL | `<fill in after P0>` |
| Gemini key configured (local / Vercel) | no / no |
| Upstash configured | no |
| Real Gemini free-tier limits (read from AI Studio) | `<fill in>` |

## 3. Phase board
| Phase | Name | Status |
|---|---|---|
| P0 | Scaffold & Deploy | IN PROGRESS (P0a done) |
| P1 | Design System & Landing | TODO |
| P2 | Analysis Core | TODO |
| P3 | Verdict & Results | TODO |
| P4 | Action Features | TODO |
| P5 | Packs & Extras | TODO |
| P6 | Hardening & Launch | TODO |

## 4. Completed / In progress / Remaining
- Completed: docs pack v1.0; P0a scaffold (Next.js 16.5.1, Tailwind v4, TypeScript, Vitest, allowed deps, `src/lib/types.ts`, `src/lib/errors.ts`, `src/lib/env.ts`, `tests/unit/p0a-scaffold.test.ts`).
- In progress: P0 (P0b health + deploy next).
- Remaining: P0b and P1–P6 in TASKS.md.

## 5. Important decisions (see docs/DECISIONS.md for full list)
Gemini `gemini-3.8-flash` single call; rules engine sets score; no database; 4 MB uploads; sample result from a real run; Next.js 16 on Vercel Hobby.

## 6. Known bugs / issues
None yet.

## 7. External facts the agent looked up (endpoint/limit/SDK call shapes, with source and date)
| Fact | Value | Source | Date |
|---|---|---|---|
| (add rows) | | | |

## 8. SPEC GAP log
| ID | What | Why | Date |
|---|---|---|---|
| (none) | | | |

## 9. Open questions for the owner
1. Gemini billing/credits for the public week?
2. Who proofreads Hindi and Kannada?

## 10. Change log (newest first)
- 2026-12-12 — P0a scaffold completed: Next.js 16.5.1 + Tailwind v4 + TypeScript, allowed deps, Vitest/Prettier/EditorConfig, core `types.ts`/`errors.ts`/`env.ts`, 6 unit tests passing.
- 2026-12-12 — Docs pack v1.0 created. No code.
