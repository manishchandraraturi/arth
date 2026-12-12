# DECISIONS.md

> Log of important decisions. Add a row before changing the stack or adding a dependency. Newest at the bottom.

| ID | Date | Decision | Reason | Source / status |
|---|---|---|---|---|
| D-01 | 2026-12-12 | Use one multimodal Gemini call to read documents (no local OCR/Tesseract, no local model) | Build must finish in hours; hosted app cannot use the owner's laptop; vision models read photos and PDFs directly | Owner request + Gemini model page (inputs: text, image, PDF) |
| D-02 | 2026-12-12 | Model `gemini-3.8-flash`, configurable by `GEMINI_MODEL` | Verified it exists, supports image/PDF input and structured output, has a free tier; newer "Gemini 4" models are paid-only | ai.google.dev pricing + model page, checked 2026-12-12 |
| D-03 | 2026-12-12 | Next.js 16 App Router on Vercel Hobby | One repo, one-click deploy, free; Antigravity knows it well | `npm view next` = 16.5.1 |
| D-04 | 2026-12-12 | No database and no accounts in v1 | Time; privacy (no document storage); less to secure | PRD L-04 |
| D-05 | 2026-12-12 | Risk score and verdict come from a deterministic rules engine; model only extracts facts/tags | Explainable, testable, resists prompt injection | ARCHITECTURE §5 |
| D-06 | 2026-12-12 | Every flag must quote the document; unverified quotes are demoted | Trust and anti-hallucination | API.md §8 |
| D-07 | 2026-12-12 | F-15 text-view highlights instead of highlights on the original image (L-01 later) | Reliable bounding boxes not guaranteed; hours budget | PRD §7 |
| D-08 | 2026-12-12 | In-browser redaction (L-02) deferred; honest privacy text + "don't upload ID pages" | Needs on-device OCR; too heavy | PRD §7 |
| D-09 | 2026-12-12 | Browser `speechSynthesis` for Read aloud; show honest message if no voice | No paid TTS, no keys; Kannada voice availability varies (A-10) | MDN Web Speech API (not re-verified) |
| D-10 | 2026-12-12 | Optional Upstash Redis for counter/feedback/rate-limit; app works without it | Needs one extra account; keep optional | UNVERIFIED free plan |
| D-11 | 2026-12-12 | Upload cap 4 MB, images compressed client-side | Vercel 4.5 MB body cap (a 20 MiB beta exists via `VERCEL_SUPPORT_LARGE_REQUEST_BODY=1`, not used) | Vercel docs, checked 2026-12-12 |
| D-12 | 2026-12-12 | Tailwind v4 with CSS-variable tokens; sharp corners; dotted guide lines | Matches Optikka reference; fast for the agent | DESIGN.md |
| D-13 | 2026-12-12 | F-20 sample result is captured from a real run | No fabricated data rule | PRD A-11 |
| D-14 | 2026-12-12 | App-level daily cap + per-IP cap + sample fallback | Free quota is small and project-wide | Gemini rate-limit docs; one user report of 20 requests/day for 3.8 Flash (UNVERIFIED) |
| D-15 | 2026-12-12 | Privacy text states that free-tier content may be used by Google to improve products | Pricing page lists "Used to improve our products: Yes" for free tier, "No" for paid | ai.google.dev pricing page |
| D-16 | 2026-12-12 | Rule thresholds are heuristics, labelled as general guidance | No verified legal standard used | PRD A-06 |
| D-17 | 2026-12-12 | Use `ics` package (or hand-write ICS if install fails) | Small, standard format | `npm view ics` = 3.13.0 |

## Deviations from the earlier discussion
- Offline local OCR and "no external API" idea dropped (D-01): hosted real users need a hosted model.
- "Highlights on the original page" and "redaction before upload" moved to Later (D-07, D-08).
- "In-hand salary" calculator replaced by "guaranteed vs at-risk pay" (tax not calculated).
