# README.md

# Arth — Know what you're signing.
Upload a rental agreement, job offer, loan, insurance policy or app terms. Arth reads it and tells you, in English, Hindi or Kannada: the verdict (Sign / Negotiate / Walk away), the risky clauses (quoted from your own document), what is missing, what it costs you, and what to say to fix it. Information, not legal advice.

## 1. Quick start (Windows PowerShell)
```powershell
cd E:\Projects\Arth
npm install
copy .env.example .env.local     # then open .env.local and paste GEMINI_API_KEY
npm run dev                      # http://localhost:3000
```
Requirements: Node 22 LTS (`node -v`), Git, a Google AI Studio API key. Never commit `.env.local`.

## 2. Commands
| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `npm run start` | Production build / run |
| `npm run lint` · `npm run typecheck` · `npm run test` | Quality checks |
| `npm run eval` | Runs the two golden fixtures through the real Gemini pipeline (needs a key) |
| `npm run e2e` | Playwright smoke test (P6) |

## 3. Docs map
`docs/PRD.md` what · `docs/ARCHITECTURE.md` how · `docs/DESIGN.md` look · `docs/API.md` routes and LLM contract · `docs/DATABASE.md` data · `docs/SECURITY.md` · `docs/TESTING.md` · `docs/DEPLOYMENT.md` · `docs/DECISIONS.md` · `docs/CHANGELOG.md` · `RULES.md` · `TASKS.md` · `MEMORY.md` · `docs/GEMINI_STARTER_PROMPT.md` · `docs/PROMPTS.md`.

## 4. Privacy in one paragraph
Your document is sent to Google's Gemini API to be read. Arth does not store documents or results on its servers; results live in your browser tab. On Google's free API tier, Google may use content to improve its products; the paid tier states it does not. Please do not upload ID pages.

## 5. Deploy
Push to GitHub, import in Vercel, set the env vars from `.env.example`. See `docs/DEPLOYMENT.md`.

## 6. Three-minute demo script
1. (0:00) "Every renter signs without reading. Arth reads it for you." Show Landing.
2. (0:20) Upload the risky rental photo. While it reads, say what it checks.
3. (0:50) Verdict **Walk away**, score, the flags with quoted text, the missing deposit-refund clause.
4. (1:30) Move the exit-cost slider to month 4: "You'd pay ₹1,75,000."
5. (1:50) Switch to Kannada, press Read aloud (or show the honest voice message).
6. (2:20) Copy the negotiation message; download the signing card.
7. (2:40) Show the job-offer scam check and the usage counter. Close: "Know what you're signing."
Fallback if the API is down or the quota is gone: press **Try a sample**.
