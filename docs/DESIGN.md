# DESIGN.md

> Look and feel = the reference pages in `docs/reference/` copied as closely as possible ("ditto"), with Arth content. Open every reference image before building UI. Components use **tokens only** (no hex in components). Colours below were **sampled from the reference images with code**, not guessed, unless marked ASSUMPTION or EYE.

## 1. References and what is mockup only
| File | What it is | Used for |
|---|---|---|
| `ref-1-optikka-hero.png` | Hero screen of the reference site | Landing hero: grid, nav, headline, paragraph, logo spot (green circle) and **upload spot (red circle)** |
| `ref-2-optikka-how-it-works.png` | Dark "How it works" screen | `HowItWorks` section |
| `ref-3-optikka-contact.png` | Contact form screen | `FeedbackModal` |
| `ref-4-outcrowd-dot-texture.png` | Light dotted hero of another site | **Only the dotted background texture**; ignore sticky notes, cards, button, colours |
| `ref-5-logo-inspiration.png` | Minimal-logo gallery | Logo style (already designed: `public/brand/arth-logo.svg`) |

**Mockup only. Do NOT build:** laptop frame, wall/concrete background, screen bezel, perspective tilt, drop shadows around the screen, the green and red marker circles drawn on the images, Optikka's own text/brand, the 3D ring graphic (we use our logo), the sticky note/clock/integration cards from ref-4.

## 2. Mood
Warm paper, ink-brown type, hairline dotted guides, sharp corners (radius 0), one hot orange accent. Calm, editorial, precise. No gradients except the edge frame (§12). No purple. No drop-shadow cards.

## 3. Tokens (put in `src/app/globals.css`)
```css
:root {
  /* colour: surfaces */
  --bg: #E4DCCC;            /* sampled: hero + contact background */
  --surface: #EFE8DA;       /* ASSUMPTION: lighter paper for cards */
  --surface-dark: #1C1414;  /* sampled: dark section */
  --card-on-dark: #D4C4BC;  /* sampled */
  /* colour: text */
  --ink: #3E2F16;          /* sampled: headline */
  --ink-2: #5F513D;        /* sampled: paragraph */
  --ink-nav: #493A26;      /* sampled: nav */
  --ink-label: #413322;    /* sampled: form labels */
  --on-dark: #E4DBD3;      /* sampled */
  --on-dark-2: #CAC4C1;    /* sampled: mono body on dark */
  /* colour: accent */
  --accent: #D46B48;        /* sampled: soft orange highlight (LARGE text only) */
  --accent-strong: #F24822; /* sampled: Contact title, submit, logo line */
  --accent-on-dark: #D64525;/* sampled: headings on dark */
  --accent-ink: #A8340F;    /* ASSUMPTION: small orange text, contrast 4.8:1 on --bg */
  /* colour: lines */
  --grid-line: #D6C9BC;     /* sampled: dotted guide lines */
  --underline: #5C4F37;     /* sampled: form underline */
  /* colour: status (ASSUMPTION, not in reference) */
  --success: #3F7D4E;  --warning: #C98A1B;  --error: #C4361B;
  /* edge frame (sampled) */
  --frame-a: #C40404;  --frame-b: #D43404;
  /* shadows/radii */
  --radius: 0px;  --shadow: none;
  /* spacing scale (px) */
  --s1: 4px; --s2: 8px; --s3: 12px; --s4: 16px; --s5: 24px; --s6: 32px; --s7: 48px; --s8: 72px; --s9: 112px;
  /* layout */
  --pad: 24px; --maxw: 1440px;
  /* motion */
  --ease: cubic-bezier(.2,.7,.2,1); --t-fast: 150ms; --t-med: 300ms; --t-slow: 600ms;
}
.dots { /* EYE-TUNED from ref-4: dot grid on cream */
  background-color: var(--bg);
  background-image: radial-gradient(rgba(62,47,22,.18) 1px, transparent 1.2px);
  background-size: 12px 12px;
}
```
Tailwind v4: expose these through `@theme` so classes like `bg-bg`, `text-ink` exist. Never write a hex value in a component file.

## 4. Typography
Fonts (EYE: reference looks like a neo-grotesk, e.g. Neue Montreal/Helvetica-style; mono body in dark section). Each font is **one token** to swap: `--font-sans` = Inter Tight, `--font-mono` = JetBrains Mono, via `next/font/google`. Fallbacks: `system-ui, sans-serif` / `ui-monospace, monospace`.
| Role | Size / line-height | Weight | Colour | Where |
|---|---|---|---|---|
| H1 hero | `clamp(44px, 6vw, 96px)` / 0.95, tracking −0.04em | 500 | `--ink` | Landing headline |
| H2 section | `clamp(32px, 3.4vw, 56px)` / 1.05, tracking −0.03em | 500 | `--ink` (dark section: `--on-dark`, accent word `--accent-on-dark`) | "How it works", Result sections |
| H3 card title | 22px / 1.2 | 500 | `--ink` | Cards |
| Hero paragraph | `clamp(18px, 1.9vw, 28px)` / 1.3 | 400 | `--ink-2`, highlight words `--accent` | Landing |
| Body | 16px / 1.55 | 400 | `--ink-2` | Results text |
| Mono body | 15px / 1.6 | 400 | `--on-dark-2` | Dark section |
| Nav / labels | 12px / 1.2, uppercase, tracking 0.02em | 500 | `--ink-nav` | Nav, small labels |
| Wordmark | 16px, uppercase, tracking 0.28em | 600 | `--ink` | "ARTH" next to/within nav |
| Score number | `clamp(96px, 14vw, 200px)` / 0.9 | 500 | `--ink` | Result |
| Button link | 20px–28px, uppercase optional | 500 | `--ink` | "• CHOOSE FILE" style |
Numbers: `font-variant-numeric: tabular-nums`; rupees use Indian grouping (`₹2,50,000`) via `formatINR`.
Hindi/Kannada: add `lang` attribute; use `font-family: var(--font-sans), "Noto Sans Devanagari", "Noto Sans Kannada", sans-serif` (load Noto via `next/font/google`).

## 5. Surface recipe
Flat paper. Cards: `--surface` fill, 1px `--grid-line` border, radius 0, no shadow, padding 24px (16px mobile). Dark section: `--surface-dark` fill, cards `--card-on-dark`. Dotted texture only on page background (`.dots`), never on cards.

## 6. Landing grid (desktop ≥ 1024 px) — copy of ref-1
Outer padding 24px. Three columns **34% | 14% | 52%**, three rows **36% | 23% | 41%** of a `min-height: 100svh` (min 720px) stage. Guide lines: 1px **dotted** `--grid-line` at the two column boundaries (full height) and two row boundaries (full width). `GridFrame` draws them.
```
┌──────────────────────┬──────────┬──────────────────────────────────┐
│ ARTH        DOCUMENTS│          │ HOW IT WORKS        FEEDBACK EN हि ಕ│  ← nav row (row 1)
│                      │          │                                  │
│ READ BEFORE          │          │                                  │
│ YOU SIGN             │          │                                  │
├────────────[LOGO]────┼──────────┼──[ UPLOAD BOX ]───── SCROLL DOWN ┤  ← row 2
│        (rotating)    │          │                                  │
├──────────────────────┴──────────┼──────────────────────────────────┤
│ Know what                       │ Arth reads your rental agreement,│
│ you're signing.                 │ job offer or loan, flags what is │
│                                 │ risky, and tells you what to say │
│                                 │ — what it really costs you.      │  ← row 3
└─────────────────────────────────┴──────────────────────────────────┘
```
Placements (from the reference, as % of stage): wordmark top-left; "DOCUMENTS" nav item at ~22% of width; "HOW IT WORKS" at start of column 3; "FEEDBACK" + language switch right-aligned. Small label "READ BEFORE / YOU SIGN" (11-12px caps, `--ink-label`) at the left edge just above the row-2 line. **Logo** (green-circle spot): ~190 px (`clamp(120px, 15vw, 200px)`), right end of column 1, centred on the row-2 band. **Upload box** (red-circle spot): left edge = column 3 start + 16px, top aligned with the row-2 band, width `clamp(420px, 38vw, 560px)`, min-height 150px. "SCROLL DOWN" 11px caps at the right edge of row 2. H1 bottom-left spanning columns 1-2. Paragraph bottom-right in column 3, 4 lines, last phrase in `--accent`: "what it really costs you."
Tablet (768-1023): 2 columns 40|60, same order, logo 120px. Mobile (<768): single column, order = Navbar, logo 96px (left), H1, paragraph, UploadBox (full width), DocTypeChips; only horizontal dotted lines; nav = wordmark + FEEDBACK + language switch.

## 7. Components (structure, states, content)
**Navbar** — 56px high; wordmark "ARTH" (+ `LogoMark` 24px optional on non-landing pages); items as in §6; sticky on Result/Compare. States: hover = underline 1px; focus-visible ring; active page = `--accent-ink` underline.
**LogoMark** — inline SVG from `public/brand/arth-logo.svg` using CSS variables (`--ink`, `--accent-strong`). Landing: rotates on Y axis (`perspective: 800px; animation: spin 9s linear infinite`). `prefers-reduced-motion`: static. Nav/favicon: static.
**UploadBox** (the key component, red-circle spot) — sharp 1px **dashed** `--ink-2` outline, transparent fill (dots show through), padding 24px.
- Idle: mono label "DROP PDF OR PHOTO" (12px caps) · large text "Upload your document" (28px, `--ink`) · two link-buttons "• CHOOSE FILE" and "• USE CAMERA" (camera hidden on desktop without camera) · third link "• PASTE TEXT" opens a textarea inline · small note "PDF, JPG, PNG, WEBP · up to 4 MB · not stored by Arth".
- Dragover: border becomes solid `--accent-strong`, label "RELEASE TO ADD".
- Selected: thumbnail/name/size list (max 6 images or 1 PDF), "REMOVE" per file, primary `Button` "Analyse document".
- Analysing: files disabled; indeterminate bar (2px, `--accent-strong`) + `aria-live="polite"` status text cycling "Reading your pages…", "Finding the clauses…", "Checking the numbers…" (no percentages).
- Error: `--error` text under the box with the mapped message and "Try again" / "Try a sample".
- Disabled/NOT_CONFIGURED: honest message "Reading is not set up on this server yet." + "Try a sample".
**DocTypeChips** — under UploadBox: `Auto-detect` (default) · Rental · Job offer · Loan · Insurance · Terms. 32px high, 1px `--ink-2` border, uppercase 11px; selected = `--ink` fill, `--bg` text.
**HowItWorks** — see §8. **StatsBar** — one line mono: "DOCUMENTS CHECKED 128 · RED FLAGS FOUND 540", hidden when `configured:false`. **Faq** — 5 items, accordion with plus/minus, hairline separators; includes the disclaimer. **Footer** — wordmark, links (Privacy, Feedback), "Information, not legal advice."
**Button** — variants: `link` (bullet "•" + text, no border; hover underline), `solid` (`--ink` fill, `--bg` text, 48px min height, 0 radius, padding 0 24px), `ghost` (1px `--ink` border). States: hover (solid → `--ink-2` fill), active (translateY 1px), focus-visible (2px `--accent-strong` ring, 2px offset), disabled (50% opacity, no pointer), loading (text replaced by "…" with `aria-busy`).
**Card / Tag** — Tag = 11px caps, 1px border; severity tags: `RISK` (`--error` border+text, "▲" icon), `CAUTION` (`--warning`, "◆"), `INFO` (`--ink-2`, "●"). Never colour alone.
**Field** — underline input (1px `--underline`, transparent fill, 18px text), label above in `--ink-label` 18px with `*` for required; focus: 2px `--accent-strong` underline; error: `--error` underline + message below.
**Modal** — see §9. **Toast** — bottom-centre, `--ink` fill, `--bg` text, 3 s. **Skeleton** — `--grid-line` blocks with 1.2 s opacity pulse.

### Result page components
- **VerdictCard**: left = score (`Score number`) with "/100"; right = verdict word in H1 size with a coloured square (Sign `--success`, Negotiate `--warning`, Walk away `--error`) plus text; below: summary paragraph (body 18px), disclaimer line, language switch, actions row: "• READ ALOUD" "• SIGNING CARD" "• COPY MESSAGE".
- **KeyTermsCard**: two-column definition list (label mono caps 12px / value 22px), each with small "SOURCE" disclosure that reveals the quote.
- **RedFlagList**: one row per flag: severity tag, title (H3), plain meaning (body), quote in a block with 3px left border `--accent-strong` and mono 14px text; badge "QUOTE NOT VERIFIED — CHECK THE ORIGINAL" when `quoteVerified:false`. Sorted risk → caution → info. Clicking "Show in document" scrolls `DocumentView` to the quote.
- **MissingList**: rows with "NOT FOUND IN YOUR DOCUMENT" mono label, label, why.
- **CalculatorPanel**: big number (Score-number style, 64px) + slider (native `input[type=range]` styled with `--ink` track and square `--accent-strong` thumb) + one-line explanation + note when a value is unclear.
- **NegotiationCard**: text block (`--surface`), buttons "• COPY" "• OPEN IN WHATSAPP" (`https://wa.me/?text=` encoded). **QuestionsCard**: numbered list. **DatesCard**: each date with checkbox "I checked this date", then "• DOWNLOAD .ICS". **ScamSignalsCard** (job): list with RISK tags. **GlossaryText**: dotted underline words; tap/hover opens a small popover (`--ink` fill, `--bg` text, max 240px). **DocumentView**: mono 14px text, highlights `background: rgba(242,72,34,.18)` with 2px bottom border `--accent-strong`. **CompareTable**: sticky first column of labels, two columns, differing cells get a `--accent` left border; footer shows both scores. **SigningCard**: off-screen 1080×1350 DOM (cream, dots, logo, verdict, score, top 3 flags (titles only), disclaimer, `NEXT_PUBLIC_APP_URL`). It contains no names, addresses or quotes.

## 8. HowItWorks (copy of ref-2)
Full-width section, `--surface-dark` fill, padding 24px, min-height 100svh (desktop). Top row repeats wordmark/nav in `--on-dark`. H2 "How it **works**" (word "works" in `--accent-on-dark`). Three equal columns (mobile: stacked) with 48px gap:
1. Illustration: a CSS/SVG dashed document card with a plus. Title (orange, 26px) **Upload**. Body (mono 15px `--on-dark-2`): "Drop a photo or PDF of your rental agreement, job offer, loan or policy. We read it in seconds."
2. Illustration: stacked lines (logo motif) with two lines highlighted `--accent-on-dark`. Title **Understand**. Body: "Every risky clause is quoted from your own document. The maths is done by code, not guessed by AI."
3. Illustration: small verdict card showing "Negotiate 54". Title **Act**. Body: "Get a verdict, the cost of leaving, questions to ask and a ready message to send, in English, Hindi or Kannada."
Illustrations sit on `--card-on-dark` tiles, 1px borders, no photos. Edge frame (§12) around this section.

## 9. FeedbackModal (copy of ref-3)
Full-screen overlay, `--bg` fill + dots, two columns divided by a dotted line at 48%. Top-left wordmark, top-right "CLOSE" (12px caps). Bottom-left giant **Feedback** in `--accent-strong`, `clamp(56px, 9vw, 128px)`. Right column fields (underline style): First name, Email (optional), Message* (textarea, 4 rows). Bottom-right "• SUBMIT" (28px, `--ink`). Honeypot hidden field. Success: replace form with "Thank you." Failure `NOT_CONFIGURED`: "Feedback is not set up on this server yet." Esc closes; focus trapped. Edge frame (§12) around the overlay.

## 10. Screens table
| Route | Main content |
|---|---|
| `/` | Navbar, Hero grid (logo, UploadBox, headline, paragraph), DocTypeChips, HowItWorks, StatsBar, Faq, Footer |
| `/result` | Navbar (sticky), VerdictCard, KeyTermsCard, RedFlagList, MissingList, CalculatorPanel, ScamSignalsCard (job), NegotiationCard, QuestionsCard, DatesCard, DocumentView, "Analyse another" link |
| `/compare` | Two UploadBox slots, CompareTable |
| `/privacy` | H1 + plain text sections, same grid language |
| 404 | H1 "Page not found" + link home |

## 11. States, motion, responsiveness, accessibility
- **States everywhere:** hover, active, focus-visible, loading (Skeleton), empty, error, disabled. No dead buttons: if it cannot work, hide it or disable with a tooltip that says why.
- **Motion:** logo spin; section fade-up 300 ms `--ease` once on scroll; link underline slide 150 ms; modal fade 300 ms. Nothing else. All motion off under `prefers-reduced-motion`.
- **Breakpoints:** sm < 768, md 768-1023, lg 1024-1439, xl ≥ 1440 (content `max-width: var(--maxw)`). Test at 375, 768, 1280, 1440 widths.
- **Accessibility:** body text contrast ≥ 4.5:1 (`--ink` 9.5:1, `--ink-2` 5.6:1, `--accent-ink` 4.8:1 on `--bg`); `--accent` and `--accent-on-dark` only for text ≥ 24px; visible focus ring; full keyboard use of UploadBox (Enter/Space opens picker); `aria-live` for status and errors; every input has a label; severity never by colour alone; touch targets ≥ 44px; `lang` set to `en`/`hi`/`kn` on translated blocks; `alt` text for logo; charts/sliders have text equivalents ("Leaving in month 4 costs ₹…").

## 12. Edge frame
`.edge-frame { border: 6px solid; border-image: linear-gradient(135deg, var(--frame-a), var(--frame-b)) 1; }` — red-to-orange frame seen on the dark and contact screens of ref-2/ref-3. Used **only** on HowItWorks and FeedbackModal.

## 13. Declared deviations from the references
| # | Deviation | Reason | Revert |
|---|---|---|---|
| 1 | Dot texture from ref-4 on the cream background | Owner request | remove `.dots` from body |
| 2 | Wordmark is Inter Tight with wide tracking, not the reference's squared-O font | Font not identifiable | swap `--font-sans` for wordmark |
| 3 | Success/warning/error colours invented | Not in reference | edit tokens |
| 4 | Edge frame only on two components | Frame in reference may be a screen-capture effect | add class elsewhere |
| 5 | Fonts matched by eye | No access to original | swap font tokens |
| 6 | Dot spacing/opacity tuned by eye | Screenshot scale unknown | edit `.dots` |

## 14. Design acceptance checklist (agent must tick with screenshots in `evidence/<phase>/`)
- [ ] Landing at 1440×900 side by side with `ref-1`: same grid lines, nav positions, label, logo spot, upload spot, headline, paragraph
- [ ] Colours match tokens (no hex in components: `grep -rE "#[0-9a-fA-F]{3,6}" src/components` returns nothing)
- [ ] Logo rotates; static under reduced motion
- [ ] Dot texture visible on cream, not on cards
- [ ] HowItWorks matches `ref-2` (dark, orange accent word, three columns)
- [ ] FeedbackModal matches `ref-3`
- [ ] 375 px width: no horizontal scroll, UploadBox full width
- [ ] Every interactive element shows hover, focus-visible, disabled states
