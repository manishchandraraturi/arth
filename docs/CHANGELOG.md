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
