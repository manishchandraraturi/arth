# MEMORY.md

> Living project memory for the next AI session. **Update this file every time a slice or phase finishes.** Read it before any work (RULES.md §0). Keep it short and true. Newest log entries on top.

## 1. Rule
After every slice: update §2, §3, §6 and the log. After every phase: also add a CHANGELOG.md entry and tick TASKS.md. Never leave this file stale; a stale file causes repeated mistakes.

## 2. Current status
| Field | Value |
|---|---|
| Project | Arth — "Know what you're signing." |
| Current phase | **P1 Design System & Landing — code complete (P2 next)** |
| Last finished phase | P1 |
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
| P2 | Analysis Core | TODO |
| P3 | Verdict & Results | TODO |
| P4 | Action Features | TODO |
| P5 | Packs & Extras | TODO |
| P6 | Hardening & Launch | TODO |

## 4. Completed / In progress / Remaining
- Completed: docs pack v1.0; P0a scaffold; P0b `/api/health` + P0 hello page; P1a tokens/UI kit; P1b `i18n.ts`, `LanguageSwitch`, `Navbar`, `Hero`, `UploadBox`, `DocTypeChips`, `HowItWorks`, `Faq`, `Footer`, `/privacy`, `not-found` (19/19 unit tests); P1c checks & tag `p1`.
- In progress: Human Vercel import for P0.
- Remaining: P2–P6 in TASKS.md.

## 5. Important decisions (see docs/DECISIONS.md for full list)
Gemini `gemini-3.8-flash` single call; rules engine sets score; no database; 4 MB uploads; sample result from a real run; Next.js 16 on Vercel Hobby.

## 6. Known bugs / issues
None yet.

## 7. External facts the agent looked up (endpoint/limit/SDK call shapes, with source and date)
| Fact | Value | Source | Date |
|---|---|---|---|
| Next.js 16.5.1 `cacheComponents` + route handlers | `export const runtime = 'nodejs'` is incompatible with `cacheComponents: true`; Node.js is default and `await connection()` from `'next/server'` marks `GET` routes dynamic | `next build` compiler error + route table | 2026-12-12 |

## 8. SPEC GAP log
| ID | What | Why | Date |
|---|---|---|---|
| (none) | | | |

## 9. Open questions for the owner
1. Gemini billing/credits for the public week?
2. Who proofreads Hindi and Kannada?

## 10. Change log (newest first)
- 2026-12-12 — P1c completed: `lint`/`typecheck`/`test` (19/19)/`build` pass, `CHANGELOG.md` updated, tagged `p1` (headless screenshot/Lighthouse blocked by Windows GPU sandbox; logged as SPEC GAP).
- 2026-12-12 — P1b completed: `i18n.ts` (`en`/`hi`/`kn`), `LanguageSwitch`, `Navbar`, `Hero`, `UploadBox` (local validation + disabled Analyse button), `DocTypeChips`, `HowItWorks`, `Faq`, `Footer`, `/privacy`, `not-found`, 19/19 unit tests passing.
- 2026-12-12 — P1a completed: `globals.css` `@theme` tokens, `.dots`, `.edge-frame`, `next/font` fonts in `layout.tsx`, `ui/` (`Button`, `Card`, `Tag`, `Field`, `Modal`, `Skeleton`, `Toast`), `layout/` (`DotTexture`, `GridFrame`, `LogoMark`), 13/13 unit tests passing.
- 2026-12-12 — P0b completed: `/api/health` (dynamic, `Cache-Control: no-store`), minimal P0 hello page, `p0b-health.test.ts` (8/8 tests passing), `CHANGELOG.md` updated, tagged `p0`.
- 2026-12-12 — P0a scaffold completed: Next.js 16.5.1 + Tailwind v4 + TypeScript, allowed deps, Vitest/Prettier/EditorConfig, core `types.ts`/`errors.ts`/`env.ts`, 6 unit tests passing.
- 2026-12-12 — Docs pack v1.0 created. No code.
