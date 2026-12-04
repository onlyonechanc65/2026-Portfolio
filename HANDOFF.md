# Handoff: where the portfolio build left off (Nov 4, 2026)

Read `CLAUDE.md` first (design brief). This file records what's built and what's still open.

## Setup
- Repo: github.com/onlyonechanc65/2026-Portfolio. Pushing to `main` deploys to www.chancbaylor.com on Vercel (domain attached, live).
- Stack: Next.js 16 (App Router) + Tailwind 4, Satoshi via `next/font/local`. Test with `npx next build` and `npx next start`.
- Decisions made: masonry uses the approved 5/4/3/2/1 columns (not CLAUDE.md section 5). Case studies open in the lightbox and also have their own URLs (`/work/<slug>`).

## Where things live
- `lib/content.ts`: profile, clients, location, about, photo gallery (`photoStack`), wall order (`visualWork`).
- `lib/case-studies.ts`: the two case studies (blocks: p, h, list, callout, figure, table, quote).
- `lib/projects.ts`: wall projects (image, `detail` images, `result` one-liner, `summary`, `compare` before/after, `video`).
- `lib/images.generated.ts`: sizes + blur placeholders for everything in `public/work/`. New images: export to WebP, add an entry here.
- `public/clients/`: one-color (#E8DCD6) client logos.
- `components/`: `Portfolio.tsx` (grid, cards, sidebar, row-filling `Masonry`, `PhotoCarousel`), `Lightbox.tsx`, `CaseStudyArticle.tsx`, `Previews.tsx` (animated previews, `BeforeAfter`, `LoopVideo`).

## What's on the site
**Sidebar:** profile (photo at `public/work/photos/profile.webp`, approved copy, LinkedIn + orange email pill); Clients logo marquee in resume order (ServiceNow, T. Rowe Price, Aerotek, PointClickCare, Under Armour, Stanley Black & Decker), pauses on hover; Baltimore + live time; About & Resume with Chanc's own copy. "Currently at" card removed.

**Featured case studies** (sections run Problem, Solution, My role, Process, Impact, with callouts for wrong turns, research, tradeoffs, stakeholder feedback):
1. **Partner portal homepage redesign** (`/work/partner-portal`): card keeps the animated before→after + mobile preview; the Solution section uses that animation in place of the before/after stills (`preview` block, `fullScroll`: 28s loop that scrolls desktop and mobile to the bottom); the case study header is `heroVideo` (`public/work/partner-portal/hero-loop.mp4`: one hero load cycle at 0.75x, 3.5s hold, 0.6s fade back to the start); nav, homepage, task-first alternative and mobile figures from the PDF; before/after table; targets labeled as targets.
2. **Partner Comms Image Builder** (`/work/partner-comms-image-builder`): card reads "Sole designer, built with Claude"; recorded tool animation; Solution opens with "What people make with it": 8 real outputs, all 1200×627 in a 2-column grid (`public/work/image-builder/made/`; the 1920×1080 ones were center-cropped). Tool screens use subtitle "On-brand images in minutes" (no widows). Text-scale images removed.

**Wall, in order:** Armis launch, LinkedIn partner content, T. Rowe Price headers, Aerotek, Colby Solar (all with results). The Visual work section and its eight posters (Cyberpunk, Who Can I Run To?, Ravens, Tank Davis, Kiana Lede, Sunflower, Halloween, Nike kid) were removed Nov 5 at Chanc's request, images included; restore from git history if wanted. Projects with detail images open on the 2nd image, not the thumbnail.

**Off the clock photo carousel** now lives at the bottom of the sidebar (`.gallery-card`: 4:5 on desktop, 16:9 spanning both columns on tablet). In the lightbox it stands alone: no arrows, no position.

**Lightbox:** up to 1440px wide on desktop, unchanged on phones.

**Case study type:** sections use a sticky heading column (180px) beside a full-width body column at ≥1024px, stacked below that (`.cs-section` in `globals.css`). Body copy is 16–18px, capped at `34em` (about 75 characters; don't use `ch`, Satoshi's zero is wide so 68ch ran ~103 characters); `text-wrap: pretty` keeps lone words off line ends.

## Design pass (Nov 4, from /impeccable critique + /unslop polish)
- **Lightbox navigation is grouped:** arrows cycle within case studies (1 of 2) or within the wall (n of 14), never across. The subtitle shows the position; a live region announces each change.
- **Case study end:** `CaseClosing` in `Portfolio.tsx` adds "Next case study", an orange Email pill and View resume.
- **Keyboard:** the case-study frame takes focus on open so PageDown/Space/arrows scroll it; the orange focus ring only shows for keyboard users (`html[data-keyboard]`).
- **Phone order:** profile, then case studies, then the side cards, then the wall (`display: contents` + `order` in `globals.css`).
- **Motion:** Armis video and CRM rows play on hover with a mouse and autoplay on touch; the clients marquee has a pause button (WCAG 2.2.2) and pauses on hover/focus.
- **Kickers** read "Case study 01" in sentence case, muted, no orange; orange is kept for result dots, CTAs and the live-time dot.
- **Favicon:** `app/icon.png` and `app/apple-icon.png` from the profile photo.
- **Ranges use hyphens** ("65-100%", "2018 - 2026"): Satoshi's en dash reads as an em dash.

## Design skills in this repo
- `.claude/skills/impeccable` (Paul Bakaus, Apache 2.0): `/impeccable critique|audit|polish|...`. Its helper binary downloads once from its GitHub releases (checksum-verified). The auto-run design hook was not installed; run `npx impeccable install` to add it.
- `.claude/skills/unslop` (Damir Sokolovsky, CC BY 4.0, keep credit): removes the AI-generated look in nine passes.
- Both are excluded from the TypeScript build (`tsconfig.json`) and the Vercel upload (`.vercelignore`).

## Open items
- **Resume:** live at `public/resume.pdf` (CBaylor_Resume_2026, 2 pages); `about.resumeUrl = "/resume.pdf"`. Chanc will send an updated version later: replace the file at the same path, no code change needed.
- More projects to come; each new project becomes a wall card automatically.
- Profile intro softened Nov 4 (approved) to match what the two case studies show; CLAUDE.md updated too.
- Unanswered: Partner Portal team is listed by role, not name (ok to add names?); Image Builder screens use a fallback font (real screenshots welcome).

## Conventions
- No em dashes in copy except date ranges; never pure white; accent orange used sparingly.
- Check lone words at line ends and layouts at desktop, tablet and phone before pushing.
- Commits: author Chanc Baylor <onlyonechanc@gmail.com>, committer left as the environment default (Claude <noreply@anthropic.com>) so the signature shows Verified. Use `git -c author... ` or `--author="Chanc Baylor <onlyonechanc@gmail.com>"`; never override the committer. Push to `main` deploys. Always `git fetch` and rebase first; another chat may push too.
- Don't commit `.impeccable/` (local critique snapshots).
- Case cards keep "Product designer" / "Sole designer" (Chanc chose not to add Senior). Image Builder uses 25 → 3 minutes everywhere.
- Dec 2: profile intro trimmed to its first sentence; bullets reordered (drop-off, 30+ experiences for a B2B partner portal in 2 years, time-to-publish using Claude). Next.js pinned to 16.4.6 (16.4.2 failed the build on a security advisory).
- Dec 2: each case study now opens with its Impact section (unnumbered) right after the meta tiles; the four metric tiles and the `impact` data field are gone; other sections renumber 01-03 (Problem, Solution, Process); My role sections removed at Chanc's request. Lightbox position count hidden under 600px.
- Dec 2: wall cards no longer show a result line (title + type only). Wall project details list results under an "Impact" heading after the description, then the screens. Armis detail: description, Impact, then the hover animation as its only screen (static landing image removed).
- Dec 2: Colby Solar wall card is a crossfading slideshow (`slideshow` field, `Slideshow` in Previews.tsx): signage/cards, van, shirt/mailer. Plays on its own while on screen (every 2.4s), pauses off screen; first frame for reduced motion.
- Dec 2: Image Builder case card is a slideshow of the 8 images made with the tool (`cardSlides` on the case study). Frame stays 16:10 to match the portal card; each slide shows whole over a blurred copy. The case study page header is unchanged.
- Dec 2: Armis wall card video now autoplays while on screen (no hover needed). LinkedIn CRM animation also plays by default now; no card on the wall is hover-gated.
- Dec 2: slideshows share one 2.4s clock with a `phase` prop (Image Builder 0, Colby 0.5), so they change alternately, never together.
- Dec 2: profile title "Senior UX Designer @ ServiceNow". Case cards: portal outcome "Onboarding drop-off cut by 35%"; Image Builder "Product designer, built with Claude" / "65+ hours saved in 4 months" (the Role tile inside that case study still says "Sole designer and builder").
- Dec 2: the wall is a **bento** (`.bento` in globals.css, container queries on the wall's own width). 4 columns at >=880px: Armis + T. Rowe Price wide on top; LinkedIn, Aerotek, wide Colby below. 2 columns at >=440px; stacked below. Row heights scale with column width; `.bento-fit` cover-fits each card's media (the LinkedIn animation keeps its 4:5 composition). A new wall project needs a `.b-<id>` grid-area and a spot in the templates. Projects reordered to match: Armis, T. Rowe, LinkedIn, Aerotek, Colby. Masonry removed.
- Dec 2: **spacing scale 4/8/12/16/24**: 16px card/tile/callout padding and page padding; 8px gaps between cards, tiles and list items; 24px between sections (case-study sections, case row to bento, sidebar to work on tablet, case-study page edge). 4/12 for tight label pairs.
- Dec 2: portal Impact now ends with "Results" (tree task success 37% to 70%; PSAT findability 20% to 67%; search as first click down 15%), replacing "Targets under measurement".
- Dec 2: copy rewrites: title line uses "at" (Senior UX Designer at ServiceNow); new intro, closing line and About text; Image Builder summary ends "into about 3 minutes".
- Dec 2: title unified as "Senior Product Designer" (profile and page title). The Aileen Aguilar quote keeps her own title. The resume PDF still says Senior UX Designer.
- Dec 2: both email buttons (profile pill, "Email Chanc" in the case-study closing card) still use mailto, and also copy the address and show a note with "Open in Gmail" (`EmailNote` in Portfolio.tsx), since mailto does nothing without a default mail app.
- Dec 2 (audit pass 1): "Proof" label over the profile bullets; visible section labels "Featured case studies" and "Selected work" (`.wall-label`); case cards show role, a one-line `problem`, then the outcome; client logos are focusable and name role + years in a caption under the strip (hover, focus or tap; also in screen-reader text); every wall project has its own /work/<id> page and the wall cards are real links; the LinkedIn "in" is an SVG so crawlers no longer read "inbaylorchanc@gmail.com".
- Dec 2 (audit pass 2): portal Impact now runs launch line, "Why it mattered" (10% more deals registered, fewer lapsed certifications), "Results" with source line (tree test + PSAT, back Dec 2, 2026), structural table, then a Creative Director quote (role-only attribution, Chanc's choice). The task-first vs hero callout is labeled "Key decision". Process opens with "What we learned, and what it changed" (new `learned` block: two columns, stacked with arrows on phones), built only from facts already in the case study. Image Builder Impact opens with "Why it mattered" (fewer requests, consistent brand across email and social) before "Results". Skipped on purpose: third case study, "My calls" (Chanc has it covered), iteration notes (covered by "Guardrails over a blank canvas").
- Dec 3: **Chase sign-up screens** added as the first wall project (`chase-signup-screens`, labeled Concept; no results listed). Video `public/work/chase-signup/chase-signup.mp4` (804x1748, 60fps, 12s loop of the 3-screen swipe; CRF 24, ~3.8MB) + `poster.webp`. Dec 4: the wall card is now phone-width (one column, cover-fit like other cards) with its rows sized so the whole screen shows: 4 columns = "chase armis armis armis / chase aerotek trowe trowe / linkedin colby colby colby"; 2 columns = "chase aerotek / chase linkedin / armis armis / trowe colby"; 1 column uses the video's own 804x1748 shape. `video.fit: "phone"` now only affects the lightbox (whole screen, capped to viewport height).
- Dec 4: Armis / T. Rowe Price swap reverted (T. Rowe looked blurry at 3 columns). Left column is sticky on desktop (>=1024px): `--side-top` is set from JS so it pins at 16px when it fits the viewport, otherwise it scrolls until its last card is in view and sticks there.
