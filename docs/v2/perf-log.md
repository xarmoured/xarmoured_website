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
