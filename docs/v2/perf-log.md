# v2 performance log

Method: [05-performance.md](05-performance.md#measuring). Record only measured numbers, with date, commit and environment. Lab and field numbers go in separate rows.

## 30 Nov 2026 · production spot check (not the baseline)

- **Environment:** production, `https://xarmoured.tech`, commit `49b3280` (main at the time).
- **Tool:** `curl -w %{time_starttransfer}`, one request per URL from one Linux workstation. No throttling and no repeats, so this only shows the order of magnitude.

| Route | TTFB (s) | HTML (bytes) |
|---|---|---|
| `/` | 1.95 | 75,985 |
| `/services` | 1.22 | 52,254 |
| `/services/api-security-testing` | 2.33 | 57,378 |
| `/research` | 1.11 | 54,157 |
| `/assessment` | 1.11 | 45,916 |
| `/resources/idor-vs-bola-explained` | 2.39 | 51,226 |
| `/about` | 1.77 | 56,152 |

Every response had `cache-control: private, no-cache, no-store, max-age=0, must-revalidate`.

## Phase 0 baseline

To do: three Lighthouse mobile runs per route (median) for `/`, `/services`, one service, `/research` and `/assessment`, on production and staging, before Phase 1 deploys.

## Phase 1

| Date | Commit | Change | Measured |
|---|---|---|---|
| | | 1.1–1.3: cached public data layer, tag invalidation, proxy auth only on admin paths | Measure on staging after deploy |
| 30 Nov 2026 | see PR | 1.4–1.5: CSS split per area, framer-motion off public pages | Local `next build` + `next start`, no throttling. First-view assets, gzip -9: public routes (`/`, `/services`, `/research`) CSS 23,410 → 13,602 B, JS 227,670 → 186,999 B (10 → 9 chunks, 3 → 0 containing framer-motion). `/admin/login` CSS 23,410 → 13,909 B, JS 219,156 → 219,005 B. Still above the 90 KB JS budget; 1.6 (server header and footer) is next |
| 30 Nov 2026 | see PR | 1.6: server header and footer, client islands for theme select, services panel and mobile menu | Local `next build` + `next start` (demo data), no throttling, gzip -9, measured against main at `d3898e1` with the same script. Public routes: JS 187,043 → 185,789 B (9 chunks either way); CSS unchanged at 13,602 B. HTML grows by about 1 KB gzip per page (`/` 9,231 → 10,224 B), because the server-rendered menu links now travel in the RSC payload, where the client header used to receive the service records as props. The footer no longer hydrates. The JS saving is small: the framework chunks (about 170 KB) dominate, so the 90 KB budget is out of reach without leaner framework chunks or fewer client components on pages |

## Phase 2

| Date | Commit | Change | Measured |
|---|---|---|---|
| 30 Nov 2026 | see PR | 2.1: v2 tokens scoped behind `data-design="v2"` | Local `next build` + `next start`, gzip -9. Public CSS 13,602 → 14,284 B (the tokens load with the flag off too, matching nothing); admin CSS unchanged. JS unchanged |
| 30 Nov 2026 | see PR | 2.2: Fira Sans through next/font behind the flag | Local `next build` + `next start` (demo data), gzip -9, Edge. **Flag off:** no Fira module in the build, no font preloads, fetched fonts unchanged (Inter latin 48,256 B + Plex 400 latin 14,708 B); public CSS 14,284 → 14,397 B, JS 187,056 B. **Flag on:** Fira 400/600/800 preloaded and fetched (23,872 + 24,844 + 25,048 B) plus Plex, no Inter: 88,472 B of fonts, inside the 100 KB budget; public CSS 14,649 B, JS 187,154 B. Preloads verified with the Windows manifest bug patched locally (see 05, F6) |
| 30 Nov 2026 | see PR | 2.3: BrandMark SVG, icon set from one source | Files: `icon.png` 132,854 B → `icon.svg` 338 B; `apple-icon.png` 19,455 → 2,313 B; `favicon.ico` 10,669 → 1,932 B; `logo.png` 132,854 → 4,189 B; `Bold Orange X Octagon Logo.png` (658,313 B) removed. Every page's first view requests the favicon or SVG icon, so the saving applies site-wide |
| 30 Nov 2026 | see PR | 2.4: v2 primitives and their CSS | Local `next build` + `next start` (demo data), flag off, gzip -9. Public CSS 15,293 B (the v2 rules ship with the flag off too, matching nothing; inside the 25 KB budget). JS 187,444 B. No page renders the primitives yet |

## Phase 3

| Date | Commit | Change | Measured |
|---|---|---|---|
| 30 Nov 2026 | see PR | 3.1: v2 homepage behind the flag | Local `next build` + `next start` (demo data), gzip -9. `/` with the flag on: CSS 17,731 B, JS 187,940 B (9 chunks; the hero controller is the only new client code), HTML 10,822 B. Flag off: CSS 17,478 B (the scoped v2 rules ship but match nothing), JS 187,918 B, HTML 9,304 B. JS is still over the 90 KB budget because of the framework chunks and the v1 header islands |
| 30 Nov 2026 | see PR | 3.2–3.8: inner pages, header and footer behind the flag | Local `next build` + `next start` (demo data), flag on, gzip -9. `/`: CSS 21,666 B (budget 25 KB), JS 186,997 B, HTML 11,697 B. The v2 rules ship with the flag off too, matching nothing |

## Lab comparison, v1 against v2 (30 Nov 2026)

- **Environment:** local `next build` + `next start` on Windows, main at `b08b6cd` (all of Phase 3 merged), built once with the design flag off (v1) and once on (v2). No CMS data: production mode has no demo data, so both builds render their fallback content. Same machine, same run, so the two columns compare; the absolute numbers are not field numbers.
- **Tool:** Lighthouse 12.8.2, mobile preset with simulated throttling, performance category only, Edge headless. Three runs per route, median shown.

| Route | Score v1 → v2 | FCP v1 → v2 | LCP v1 → v2 | TBT v1 → v2 | CLS v1 → v2 | Fonts v1 → v2 | Total v1 → v2 |
|---|---|---|---|---|---|---|---|
| `/` | 95 → 93 | 1.54 → 1.85 s | 2.54 → 2.95 s | 125 → 135 ms | 0.081 → 0.004 | 62 → 88 KB | 256 → 284 KB |
| `/services` | 96 → 92 | 1.52 → 1.54 s | 2.50 → 2.74 s | 107 → 210 ms | 0.000 → 0.000 | 62 → 73 KB | 248 → 259 KB |
| `/research` | 96 → 94 | 1.52 → 1.55 s | 2.50 → 2.69 s | 109 → 114 ms | 0.015 → 0.000 | 62 → 73 KB | 245 → 268 KB |
| `/assessment` | 90 → 89 | 1.53 → 1.54 s | 3.01 → 3.36 s | 217 → 185 ms | 0.005 → 0.000 | 62 → 88 KB | 300 → 328 KB |

JavaScript (148 KB on content pages, 201 KB on `/assessment`) and CSS (22 KB) are the same in both builds, and TTFB is about 0.46 s in both.

**What it shows.** v2 removes layout shift (the homepage goes from 0.081 to 0.004, inside the 0.05 budget) and costs 0.2 to 0.4 s of LCP. On every route the LCP element is text (the homepage lead paragraph, a page heading), and almost all of its time is render delay that ends when the web font arrives: v1 waits for one 47 KB Inter variable file, v2 for three Fira files of about 25 KB each fetched together. Neither design meets the 1.8 s LCP budget under this lab throttling; the budget is a field (p75) number, so this needs the staging and field measurement before any conclusion.

**Options to close the gap, in order of cost** (not done; each changes what visitors see and should be decided, then measured the same way):
1. Load Fira 600 without preloading. F6 asked for this; next/font preloads per family, so it means declaring 600 as a separate `localFont` call and checking that the weight still matches.
2. `display: 'optional'` for Fira: the first paint is final (best LCP and CLS), but a first visit on a slow connection may show the fallback face for that page view.
3. Serve the three weights as one variable Fira file if a latin subset of the variable font comes in under the three static files.

Also measured but separate from the design: the TBT and the 148 KB of JavaScript are framework and header-island code that both builds share (see 1.6 above); the 90 KB JS budget needs work outside the visual layer.

### Option 1 tried: preload Fira 400 and 800 only (30 Nov 2026)

`src/design/fonts-v2.ts` now makes two `next/font/local` calls that declare the same `font-family` ("Xarmoured Fira Sans"): 400 and 800 preloaded, 600 not. One family keeps weight matching exact; in the browser the lead paragraph uses the 400 face, nav links 600 and headings 800, all loaded.

The comparison above was taken on Windows builds, which emit no font preloads at all (05, F6), so for this run the manifest plugin was patched to behave as on Linux and restored afterwards. Lighthouse reports confirm the setup: three fonts preloaded in the "before" build, two in the "after" build with 600 starting about 55 ms later. Same method as above, five runs per route, median:

| Route | LCP three preloads → two | Score |
|---|---|---|
| `/` | 3.04 → 2.93 s | 94 → 93 |
| `/services` | 2.76 → 2.90 s | 96 → 89 |
| `/research` | 2.77 → 2.65 s | 95 → 96 |
| `/assessment` | 3.19 → 3.18 s | 92 → 90 |

**Result: neutral within run-to-run noise** (TBT alone moved by up to 200 ms between runs of the same build). It is kept because it matches F6 and removes one file from the critical path at no cost, but it does not close the LCP gap: the LCP is still text waiting for the font swap. Option 2 (`display: 'optional'`) addresses that directly and is the next decision.

A side finding: with preloads (Linux behaviour) v2's first contentful paint is much earlier than in the Windows comparison above (homepage 1.85 → 1.38 s, `/services` 1.54 → 0.92 s), so production on Vercel should fare better than the first table suggests.

### Option 2 tried: `display: 'optional'` for Fira (1 Dec 2026)

Same method (Linux-like builds, five runs, median), `swap` against `optional`, both with the 400/800 preloads: LCP `/` 2.89 → 2.89 s, `/services` 2.81 → 2.79 s, `/research` 2.76 → 2.82 s, `/assessment` 3.09 → 3.16 s. No difference, so it was not kept. With the fonts preloaded they arrive before the first paint under this throttling, and the remaining LCP time is render delay from page work on the throttled CPU, not the font swap. Further LCP work belongs with the JavaScript budget (framework and island code), not the fonts.


## JavaScript budget: where the 148 KB goes (14 Dec 2026)

Local `next build` (Webpack, flag on) + `next start`, script chunks each page loads, gzip -9. The 39 KB `polyfills` chunk is `noModule`, so modern browsers skip it and it is left out.

| Chunk | gzip | What it is |
|---|---|---|
| `3794-…` | 65.7 KB | Next.js App Router runtime |
| `4bd1b696-…` | 63.1 KB | React DOM |
| layout, page, shared islands, webpack runtime | about 19 KB | Site code: header and menu islands, theme, tracker, hero controller |

Content pages (`/`, `/services`, `/careers`) load 147.8 KB. React and the Next.js runtime alone are about 129 KB, so the 90 KB homepage budget in 05, which includes the framework, cannot be met with React 19 and the App Router whatever the site code does; the site's own share is about 13 % of the total. The budget should either be restated as a site-code budget (for example ≤ 25 KB beyond the framework, which the site meets) or be accepted as missed, with the reason recorded here.

`/assessment` loads 194.9 KB: the content-page set plus Zod (28 KB) and react-hook-form (12 KB) for client-side validation. One avoidable cost was fixed: the form imported `leadSchema` from `src/lib/modules.ts`, so a 7.0 KB chunk with the whole admin module and role configuration shipped to the assessment and job pages. The form schemas now live in `src/lib/forms.ts` (re-exported from `modules.ts`), and that chunk loads only in the admin. Next candidates, not done: Zod's smaller `zod/mini` build for the client, or native constraint validation with the Zod check kept on the server only. Both change how errors appear, so they need a decision first.
