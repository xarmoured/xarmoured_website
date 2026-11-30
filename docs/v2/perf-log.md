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
