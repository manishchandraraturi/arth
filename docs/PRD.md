# PRD.md

> Status: v1.0 · Owner: Manish · Date: 2026-12-12 · Product: **Arth** · Tagline: **Know what you're signing.**
> Build window: a few hours (see TASKS.md). Hackathon: Merry Shipmas (Bengaluru, 12 Dec 2026, then 7 days online).

## 0. Reading rules for AI agents
- Every feature has an ID (`F-xx`). Build every ID of the current phase. Never rename, merge or soften an ID.
- No invented data. Real results or clearly labelled sample data. Missing key = `NOT_CONFIGURED` state, never fake output.
- If something cannot be built as written, write `SPEC GAP: <ID> — <WHAT> — <WHY>` in CAPITAL LETTERS and stop that item.
- Names (features, pages, phases, enums, env vars) are defined once here and in ARCHITECTURE.md. Use them exactly.

## 1. What Arth is
Arth is a web app that reads a document a person is about to sign (rental agreement, job offer, loan, insurance policy, app/subscription terms) and tells them, in plain English, Hindi or Kannada: what it says, what is risky, what is missing, what it will cost them, and what to say to fix it. The user uploads a photo or PDF, waits about 20-40 seconds, and gets a verdict: **Sign / Negotiate / Walk away**.

"Arth" (अर्थ / ಅರ್ಥ) means "meaning" and also "wealth" in Hindi and Kannada.

## 2. Problem
- People sign 10-15 pages of dense text without reading it. The loss shows up later: a lost deposit, a job bond penalty, a hidden loan fee.
- Generic chatbots need the user to know what to ask, can get maths wrong, and answer in English only.
- Parents and first-time renters/job seekers are most exposed.

## 3. Vision and goals
- Vision: a plain-language layer over every document you are forced to sign.
- Hackathon goals: (1) a working public URL, (2) 20+ real documents analysed by real people within 7 days, (3) 2-3 real "it caught something" stories, (4) a clean demo in under 3 minutes.

## 4. Personas
| Persona | Needs | Pain today | How Arth helps |
|---|---|---|---|
| Ananya, 22, final-year student, first rental in Bengaluru | Know if the agreement is fair before paying deposit | Lock-in and deposit terms she does not understand; flatmates just say "sign it" | Verdict, exit-cost number, ready message to landlord |
| Rohan, 23, fresher with 2 job offers | Compare offers, spot bonds and variable pay | CTC looks big, guaranteed pay is small; bond hidden in page 6 | Guaranteed vs at-risk split, bond exposure, fake-offer check, compare two offers |
| Mrs. Lakshmi, 58, parent signing a loan/insurance paper | Understand in Kannada/Hindi | Cannot read English legalese; depends on children | Kannada/Hindi summary, read aloud, WhatsApp-ready card |
| Karthik, 30, freelancer taking a personal loan | True cost of the loan | Processing fee, prepayment charge, floating rate | Total interest, fee impact, prepayment charge calculator |

## 5. Product shape
- Responsive web app (mobile first), public URL, no login. English UI with Hindi and Kannada switch.
- Pages: **Landing** (`/`), **Result** (`/result`), **Compare** (`/compare`), **Privacy** (`/privacy`).
- Demo path for judges: Landing → upload (or "Try a sample") → Result → switch to Kannada → Read aloud → Signing card.

## 6. Product principles (non-negotiable)
1. **Quote the clause.** Every red flag shows the exact text from the user's document. If the quote cannot be matched to the transcribed text, the flag is demoted and labelled.
2. **Code does the maths and the score.** The model extracts facts; deterministic code calculates costs, rule hits, risk score and verdict.
3. **Say "not found" instead of guessing.**
4. **Information, not legal advice.** Shown on Landing, Result and the signing card.
5. **Honest privacy.** Documents are sent to Google's Gemini API to be read and are not stored by Arth. Never claim "never leaves your device".
6. **No dead buttons.** A feature that cannot work shows an honest message or is hidden.

## 7. Features
### Must-have
| ID | Feature | Description | Phase |
|---|---|---|---|
| F-01 | Document upload | Drop/choose PDF, JPG, PNG, WEBP; camera on mobile; or paste text. Max 4 MB total. Images are compressed in the browser. | P2 |
| F-02 | AI reading + type detection | One Gemini call reads the file and returns structured data (doc type, facts, clauses, missing items, etc.). | P2 |
| F-03 | Verdict and risk score | 0-100 score from the rules engine → Sign / Negotiate / Walk away. | P3 |
| F-04 | Key terms card | Rent, deposit, lock-in, notice, etc. per document type, each with its source quote. | P3 |
| F-05 | Red flags with exact quote | Risky clauses with severity, plain meaning, and the quoted text. | P3 |
| F-06 | Missing-clause check | Important things the document does not say (e.g. deposit refund timeline). | P3 |
| F-07 | Real-money calculators | Rental exit cost by month (P3). Loan interest/fees/prepayment, job guaranteed-vs-at-risk and bond exposure, subscription yearly cost (P5). | P3, P5 |
| F-08 | Negotiation message | Polite ready-to-send WhatsApp/email text asking to change specific clauses. Copy button. | P4 |
| F-09 | Questions to ask before signing | 3-5 specific questions. | P4 |
| F-10 | Language switch | English / हिन्दी / ಕನ್ನಡ for UI and results. Results re-translated via `/api/translate`. | P4 |

### Should-have
| ID | Feature | Description | Phase |
|---|---|---|---|
| F-11 | Key dates → calendar | Dates found in the document, user confirms each, downloads `.ics`. | P4 |
| F-12 | Read aloud | Browser speech synthesis in en-IN / hi-IN / kn-IN; honest message if no voice installed. | P4 |
| F-13 | Signing card | One-page PNG summary (verdict, score, top flags, disclaimer) for WhatsApp. | P4 |
| F-14 | Tap-to-explain | Legal words in the summary open a small plain-language popup (from the model's glossary). | P4 |
| F-15 | Document view | The transcribed text with risky clauses highlighted; click a flag to scroll to it. | P4 |
| F-16 | Fake-offer check | For job offers: scam signals (asks for money, free-email sender, no company details, pressure). | P5 |
| F-17 | Compare two documents | Upload two documents of the same type; side-by-side key terms, scores, differences. | P5 |
| F-18 | Usage counter | "Documents checked: N" from an optional Upstash Redis; hidden if not configured. | P5 |
| F-19 | Feedback form | Modal in the style of the reference Contact page; stored in Upstash if configured. | P5 |
| F-20 | Try a sample | One click loads a pre-computed result from a real run on a fictional agreement, labelled SAMPLE. | P5 |
| F-21 | Document packs | Rules + facts + calculators for job_offer, loan_agreement, insurance_policy, terms_conditions (rental in P3). | P5 |

### Later (not in this build)
| ID | Feature | Why not now |
|---|---|---|
| L-01 | Highlights drawn on the original scanned page | Needs reliable bounding boxes from the model; F-15 (text view) is the honest substitute. |
| L-02 | In-browser redaction of Aadhaar/PAN before upload | Needs on-device OCR; too heavy for hours. Interim: privacy notice + advice not to include ID pages. |
| L-03 | "Typical for Bengaluru" benchmarks | Needs real usage data; collect it first. |
| L-04 | Accounts and history | Out of time; privacy cost. |
| L-05 | Fully offline/local model mode | Not needed for hosted use. |

> Cut line: the product is demoable end-to-end after **P3**. If time runs out, cut from the bottom (P6 polish items, then P5, then P4) and report each cut ID as `SPEC GAP`.

## 8. User stories
- As a renter, I upload my agreement and see a verdict and the cost if I leave in month 4, so I can negotiate before signing. (F-01..F-07)
- As a renter, I tap one button to get a polite message asking the landlord to change a clause. (F-08)
- As a parent, I switch to Kannada and press Read aloud. (F-10, F-12)
- As a job seeker, I upload two offers and see which has less risk. (F-17)
- As a job seeker, I see if an offer shows scam signals. (F-16)
- As a borrower, I see total interest and the prepayment charge. (F-07)
- As a user, I send a one-page summary to my family WhatsApp. (F-13)
- As a user, I add my notice-by date to my calendar. (F-11)
- As a judge, I try a sample without uploading anything. (F-20)

## 9. Success metrics
| Metric | Target | How measured |
|---|---|---|
| Time to result | ≤ 40 s for a 5-page document | manual timing, P6 |
| Golden fixture accuracy | risky fixture score ≥ 60, fair fixture score ≤ 29, all planted facts extracted | `npm run eval` |
| Real documents analysed (7 days) | ≥ 20 | usage counter (F-18) |
| Demo | full path in ≤ 3 minutes with no error | rehearsal in P6 |
| Mobile | works at 375 px width | manual + e2e |

## 10. Out of scope
Accounts, payments, legal advice, lawyer marketplace, e-signing, storing documents, tax calculation, non-Indian legal frameworks, native mobile app, document types beyond the six in ARCHITECTURE.md §4.

## 11. Constraints
- Time: a few hours. Hosting: Vercel Hobby (free). LLM: Gemini API.
- Vercel request body cap is 4.5 MB (verified 2026-12-12) → upload cap 4 MB.
- Gemini free tier has low daily limits and may use content to improve Google products (verified on the pricing page; exact free limits for the model UNVERIFIED, one user report shows 5 RPM / 20 RPD). Public use needs a paid tier or credits.

## 12. Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Gemini free quota runs out during demo/users | App stops working | `DAILY_ANALYSIS_CAP`, friendly `DAILY_CAP` message, F-20 sample fallback, paid tier |
| Model misreads a photo | Wrong flags | Quote verification, "not found" rule, `UNREADABLE_DOCUMENT` state, retake advice |
| Model invents a clause | Misleading user | Schema + quote matching; unverified quotes demoted |
| Wrong legal impression | Harm/trust | Disclaimer everywhere; thresholds labelled as general guidance |
| Privacy backlash (IDs in documents) | Trust | Honest notice, no storage, no content logging, advise removing ID pages |
| Too much scope for hours | Unfinished product | Phases with cut line; Later list |
| Kannada voice missing on device | Feature looks broken | Detect voices, show honest message |

## 13. Competitors and difference
| Product | What it does | How Arth differs |
|---|---|---|
| ChatGPT / Gemini / Claude chat | Answer questions about an uploaded doc | Arth is proactive (tells you what to worry about), quotes clauses, calculates costs in code, India-specific rules, Hindi/Kannada, one-tap negotiation text, no prompt skill needed |
| Legal-tech contract reviewers (enterprise) | Review business contracts | Arth is for individuals, free, India-specific personal documents |
| Lawyers | Accurate advice | Slow and costly for a rental or offer letter; Arth helps you decide whether you even need one |

## 14. Assumptions (confirm these)
| ID | Assumption |
|---|---|
| A-01 | Solo builder (Manish) using Gemini (prompt writer) + Antigravity (coder). |
| A-02 | Windows, project at `E:\Projects\Arth`, Node 22 LTS (check with `node -v`). |
| A-03 | Public URL is a free `*.vercel.app` address; no custom domain. |
| A-04 | Model is `gemini-3.8-flash` (verified to exist, supports PDF/image input and structured output). Build on the free tier first; public use needs billing/credits. |
| A-05 | Free-tier content may be used by Google to improve products; paid tier does not. Privacy page says this plainly. |
| A-06 | Rule thresholds (deposit months, lock-in months, etc.) are general heuristics, not legal standards. |
| A-07 | Hindi/Kannada UI strings are AI-written; a human proofreads before launch. |
| A-08 | India only: INR, Indian document types. |
| A-09 | Upstash Redis free plan is available via Vercel Marketplace (UNVERIFIED); counter and feedback are optional. |
| A-10 | A Kannada voice may not exist on a user's device. |
| A-11 | The F-20 sample result is captured from a real run, never hand-written. |
| A-12 | Estimated build time 6-8 hours assumes Antigravity finishes each slice in 30-60 minutes. |
| A-13 | Fonts Inter Tight (display/body) and JetBrains Mono (mono) are matched by eye to the reference. |
| A-14 | Success/warning/error colours were not in the reference; chosen in DESIGN.md. |

## 15. Open questions for the owner
1. Will you enable Gemini billing (small cost per document) or have hackathon credits, for the 7-day public run?
2. Do you have GitHub and Vercel accounts ready?
3. Is anyone available to proofread Hindi and Kannada strings?
4. Is there a team of more than one?
5. Is the Open build track (no sponsor challenge) final? (If a sponsor challenge fits, only the LLM module changes.)
