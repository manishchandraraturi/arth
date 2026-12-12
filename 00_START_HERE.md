# 00_START_HERE.md

> Baby steps for Manish. One action per step. Do them in order. Do NOT paste any API key into any chat. Tell me (Claude) when you finish a step if you want me to check it.

## What is in this pack
| Where | Files |
|---|---|
| Root (`E:\Projects\Arth\`) | `README.md`, `RULES.md`, `TASKS.md`, `MEMORY.md`, `AGENTS.md`, `GEMINI.md`, `.env.example`, `.gitignore`, this file |
| `docs\` | `PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `DATABASE.md`, `API.md`, `SECURITY.md`, `TESTING.md`, `DEPLOYMENT.md`, `DECISIONS.md`, `CHANGELOG.md`, `GEMINI_STARTER_PROMPT.md`, `PROMPTS.md` |
| `docs\reference\` | the 5 design reference images |
| `public\brand\` | `arth-logo.svg` |

## Part 1 — Setup (about 30 minutes)
1. Unzip the pack into `E:\Projects\Arth`. Check that `E:\Projects\Arth\RULES.md` and `E:\Projects\Arth\docs\PRD.md` exist.
2. Install **Node.js 22 LTS** and **Git** if missing. In PowerShell run `node -v` and `git --version`. Send me both outputs if unsure.
3. On GitHub create a new **empty public repo** named `Arth` (no README, no .gitignore, no license). Copy its URL.
4. In PowerShell:
   ```powershell
   cd E:\Projects\Arth
   git config --global user.name "Your Name"
   git config --global user.email "your-real-github-email"
   git init
   git branch -M main
   git remote add origin <paste-repo-url>
   git add -A
   git status
   ```
   Read `git status`. There must be **no** `.env` file in the list.
5. `git commit -m "docs: add Arth documentation pack"` then `git push -u origin main`. Refresh GitHub and confirm the files are there.
6. Get a Gemini key: open Google AI Studio → **API keys** → create key. Keep it in Notepad only. In AI Studio, open the **Rate limits** page for your project and note the real numbers for `gemini-3.8-flash` (requests per minute and per day). One public report says the free tier may be as low as 20 requests per day, so check yours.
7. Create your private env file: in PowerShell `copy .env.example .env.local`, open `.env.local`, paste the key after `GEMINI_API_KEY=`. Save. (This file is git-ignored.)
8. Make a free **Vercel** account using "Continue with GitHub". Do nothing else there yet.
9. Open a **new Gemini chat**. Send these in order (upload the files or paste the text):
   1. `docs\GEMINI_STARTER_PROMPT.md`
   2. `RULES.md`, `docs\PRD.md`, `docs\ARCHITECTURE.md`, `docs\DESIGN.md`, `docs\API.md`, `TASKS.md`, `docs\PROMPTS.md`, `docs\TESTING.md`, `docs\SECURITY.md`
   3. Then this message: *"Setup facts: Windows, Node 22, repo URL `<your url>`, repo already initialised and first commit pushed, `.env.local` created, deadline: build finished today, hackathon demo today. Reply exactly as section B says."*
10. Gemini replies with a short plan and the **first Antigravity prompt (P0a)**. Send me that reply and I will check it before you run it (recommended).

## Part 2 — The build loop (repeat for every slice)
1. Open **Antigravity**, open the folder `E:\Projects\Arth`.
2. Paste Gemini's prompt into Antigravity's agent chat and run it. (Antigravity's buttons may look different from what I describe; follow what you see.)
3. When it finishes, copy the **whole REPORT** and paste it into the Gemini chat.
4. Gemini answers **ACCEPT / FIX / REDO** and writes the next prompt. Paste that into Antigravity.
5. If Antigravity says `BLOCKED:`, do the human action it asks for, or bring it to me.
6. Never skip a phase. Never let Antigravity start the next phase on its own.

## Part 3 — Things only you can do (they appear in the prompts as HUMAN ACTION)
- **After P0b:** in Vercel → Add New → Project → import `Arth` → add the env vars from `.env.example` (paste your key there) → Deploy. Open `https://<your-project>.vercel.app/api/health`. It should show `ok:true`.
- **After P1 and after P3:** send me screenshots and the REPORTs. I will check them against the docs.
- **Before P4b (language):** find someone who reads Hindi and Kannada to check the strings, or tell me and we mark them unchecked.
- **Before P5d (sample):** make sure the key works; the sample is captured from a real run.
- **Optional (P5c):** in Vercel, add the Upstash Redis integration for the counter and feedback.
- **Before real users:** decide on Gemini billing or credits (free tier is small and Google may use free-tier content to improve its products).

## Part 4 — Today's time plan (event is 10:00-18:00, then 7 days online)
| Time | Do |
|---|---|
| Before 10:00 | Part 1 steps 1-9 |
| 10:00-10:30 | P0 (scaffold + deploy). Open app.merryshipmas.com and read the challenges; pick **Open build** unless a sponsor challenge fits |
| 10:30-14:45 | P1, P2, P3 (**demo cut line**) |
| 14:45-18:00 | P4, start P5 |
| Days 2-7 | Finish P5, P6; share the live link in college, PG and flatmate WhatsApp groups; collect 2-3 real "it caught something" stories |
If you are behind: follow the **Cut rules** at the bottom of `TASKS.md` and tell Gemini which IDs you are cutting. Never cut the disclaimer, quote verification, or the honest privacy text.

## Part 5 — Rules of thumb
- Short prompts to Antigravity are not better. Use the full template.
- If anything looks fake (hardcoded results), reject it. The rules forbid it.
- Keep `MEMORY.md` updated; it is what stops the next AI session from repeating mistakes.
