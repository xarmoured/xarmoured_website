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

