# DEPLOYMENT.md

## 1. Hosting
Vercel Hobby (free). Verified 2026-12-12: request/response body cap 4.5 MB; default and max function duration on Hobby is 300 s with Fluid compute. Hobby is meant for personal, non-commercial use (check Vercel's current terms before any commercial use). Public URL: `https://<project>.vercel.app` (A-03).

## 2. Environment variables
Same list as ARCHITECTURE §12 and `.env.example`:
```
GEMINI_API_KEY=            # required, server only
GEMINI_MODEL=gemini-3.8-flash
DAILY_ANALYSIS_CAP=18
PER_IP_HOURLY_CAP=6
MAX_UPLOAD_MB=4
UPSTASH_REDIS_REST_URL=    # optional
UPSTASH_REDIS_REST_TOKEN=  # optional
NEXT_PUBLIC_APP_URL=       # set to the live URL in production
```
Set them in Vercel → Project → Settings → Environment Variables (Production + Preview). Never put `GEMINI_API_KEY` in a `NEXT_PUBLIC_` variable.

## 3. Gemini key and quota (do before P2)
1. Open Google AI Studio → API keys → create a key (use a Google account you control).
2. Free tier is enough to build and test. **Free-tier limits for `gemini-3.8-flash` are UNVERIFIED** (one public report shows 5 requests/min and 20 requests/day). Read the "Rate limits" page in AI Studio for your project and write the real numbers in MEMORY.md.
3. For the 7-day public run, enable billing or use hackathon credits; set `DAILY_ANALYSIS_CAP` below your real daily limit. Rough cost on the paid tier is a few rupees per document (UNVERIFIED estimate; check the pricing page).

## 4. First deploy (P0)
1. Push the repo to GitHub (`main`).
2. Vercel → Add New → Project → import the repo → Framework preset Next.js (auto) → Deploy.
3. Open the URL. Expect the P0 hello page. Open `/api/health`. Expect `{"ok":true,...}`.
Every later phase: `git push` to `main` triggers an automatic production deploy. Use a Preview deployment (branch) only if a change is risky.

## 5. Build and run commands
`npm install` · `npm run dev` · `npm run build` · `npm run start`. Node 22 LTS (add `"engines": {"node": ">=22"}` and `.nvmrc`).

## 6. Optional: Upstash Redis (P5)
Vercel → Storage / Marketplace → Upstash Redis (free plan availability UNVERIFIED) → connect to the project. It adds `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (rename in `env.ts` if Vercel uses different names, and record it in MEMORY.md). Without it, counters/feedback show honest "not configured" states.

## 7. Domain
Default `*.vercel.app` is fine for the hackathon. Optional custom domain later (e.g. a `.in` domain; price UNVERIFIED): buy at a registrar → Vercel → Domains → add → follow DNS instructions. Not part of this build.

## 8. Post-deploy smoke test (run after every production deploy)
- [ ] `/` loads, logo rotates, upload box visible
- [ ] `/api/health` shows `geminiConfigured: true`
- [ ] "Try a sample" opens `/result` (after P5)
- [ ] One real document on a phone over mobile data returns a result
- [ ] `/privacy` loads

## 9. Rollback
Vercel → Deployments → choose the last good deployment → Promote to Production. Record the incident in MEMORY.md.
