# 05 · Performance

No speed numbers are claimed here as a baseline. These findings come from reading the code. One spot check: on 30 Nov 2026 a single curl run against production showed 1.1–2.4 s to first byte on every public page tested, with `cache-control: private, no-store`. That is enough to rank F1–F3 first, and it also hurts search crawling (see [08-seo-aeo.md](08-seo-aeo.md), S6), but it is not the baseline. Measure the baseline (last section) before changing anything, so the improvement can be shown rather than asserted.

## Why v1 is slower than it needs to be

### 1. Every public page is rendered on every request
- `src/app/(public)/layout.tsx` sets `export const dynamic = 'force-dynamic'`.
- `src/proxy.ts` generates a fresh CSP nonce per request. Nonce-based CSP requires dynamic rendering in Next.js, so even without the flag nothing could be prerendered.

A marketing site whose content changes when someone presses Publish is being rebuilt for every visitor.

### 2. About eleven database round trips per homepage view, three of them duplicates
`listRecords()` in `src/lib/server.ts` is not wrapped in React `cache()` (only `siteSettings` and `currentUser` are). On `/`:

| Caller | Reads |
|---|---|
| Public layout `generateMetadata` | `seo` |
| Public layout | `navigation`, `announcements`, `services`, `service_categories`, `seo` (again) |
| Home `generateMetadata` | `pages` |
| Home page | `pages` (again), `services` (again), `research`, plus `siteSettings` |

Each query is `select('*')` with `limit(1000)`, so the homepage downloads every published research record's full JSON to show three rows.

### 3. The proxy does work on every request
`src/proxy.ts` creates a Supabase server client and calls `auth.getClaims()` for every path, public pages included. For visitors without auth cookies that is cheap. For anyone with a session cookie (the team browsing their own site) it may involve a token check or refresh. Public GET requests also re-fetch the redirects table from Supabase every 5 seconds per instance (`cache: 'no-store'`).

### 4. One CSS bundle for two different apps
`src/app/layout.tsx` imports both `globals.css` (82 KB raw, mostly the admin workspace) and `public.css` (49 KB raw) at the root, so public visitors download admin styles and admins download public styles. The October audit also notes "multiple accumulated responsive/polish layers" in the public CSS.

### 5. Animation library and client components on public pages
- `Reveal` and `Status` in `src/components/ui.tsx` import framer-motion; `Reveal` is used on public pages (`company-pages.tsx`, the catch-all page).
- `public-shell.tsx` is one `'use client'` file holding both the header and the footer, so the footer's links and the header's markup hydrate even though only the menu toggles need to.
- `public-experiences.tsx` is entirely client-side, including the publication list.

### 6. Fonts load late
Inter and Plex Mono are pulled in with CSS `@import` from `@fontsource` inside `globals.css`. There is no preload and no metric-matched fallback, which risks a late swap and layout shift on headlines.

### 7. One route file for everything
`src/app/(public)/[...path]/page.tsx` is 1,045 lines and branches on `section`. Nothing can be generated per route (`generateStaticParams`), and every section ships through the same server bundle.

### 8. Assets
`public/logo.png` is 133 KB for a 512 px mark that can be a 1 KB SVG. `public/Bold Orange X Octagon Logo.png` has spaces in its name and should be renamed or removed.

## Budgets

| Metric | Budget (75th percentile, mobile) |
|---|---|
| Largest Contentful Paint | ≤ 1.8 s |
| Interaction to Next Paint | ≤ 150 ms |
| Cumulative Layout Shift | ≤ 0.05 |
| Time to First Byte, cached HTML | ≤ 200 ms |
| JavaScript, homepage, compressed | ≤ 90 KB (framework included) |

> Measured 14 Dec 2026: React DOM and the Next.js runtime are about 129 KB compressed on their own, so this budget cannot be met as written. See perf-log.md, "JavaScript budget".
| CSS, public, compressed | ≤ 25 KB |
| Fonts | 3 Fira weights + 1 Plex weight, latin, WOFF2, ≤ 100 KB total |
| Requests before first paint | HTML, 1 CSS, 2 preloaded fonts |

Any PR that breaks a budget explains why in its description.

## The fixes, in order of payoff

### F1 · Cache public data and revalidate on publish (biggest win, lowest risk)
- Add a public data layer, for example `src/lib/public-data.ts`, using the **anonymous** Supabase client with no cookies. RLS already limits anonymous reads to published records, so caching cannot leak drafts.
- Cache each read with a tag per module (`records:services`, `records:research`, `settings`). Next 16 offers `'use cache'` with `cacheTag`/`cacheLife` when `cacheComponents` is enabled, and `unstable_cache` otherwise. Per `AGENTS.md`, read `node_modules/next/dist/docs/` for the installed version before choosing.
- Call `revalidateTag()` for the module after every successful save, publish, unpublish, reorder and delete in `src/app/api/admin/*` and `src/app/admin/actions.ts`.
- Select only the columns each view needs. The homepage needs three research rows, not up to a thousand.
- Wrap any remaining per-request reads in React `cache()` so one request never asks twice.
- Preview (`?preview=true`) keeps its current authenticated, uncached path.

### F2 · Let public pages be prerendered
Remove `force-dynamic` from the public layout once F1 is in. Then decide the CSP approach:

| Option | How | Trade-off |
|---|---|---|
| A. Hash/SRI-based CSP for public routes | Next's experimental SRI support emits integrity hashes, so pages can be static with a strict `script-src`. The inline theme script is a fixed string, so its hash can go in the policy | Experimental; check that it works with the installed Next version and the webpack build. Trial on staging |
| B. Nonce only where needed | Keep the nonce on `/admin`, `/assessment`, `/careers/*` (Turnstile forms) and previews. Other public pages use the hash policy from A | Two CSP policies to maintain |
| C. Keep nonces everywhere | Pages stay dynamic, but F1 makes each render cheap | Smallest change; slower first byte than static |

Recommended: ship F1 with option C first (safe), then trial A or B on staging and keep it if security headers and Turnstile still pass `tests/production-smoke.mjs`.

### F3 · Make the proxy cheap for visitors
- Only create the Supabase client and call `getClaims()` for `/admin`, `/api/admin` and `/auth` paths.
- Move published redirects into a cached read tagged `records:redirects` (or into `next.config.ts` for permanent ones), instead of a 5-second poll.
- Keep the route-index 404 logic; it already fails open.

### F4 · Split and trim CSS
> **Done (Phase 1.4).** `src/styles/public-base.css` + `src/styles/public.css` load only in the public layout; `src/styles/admin.css` only in `src/app/admin/layout.tsx`. The split was generated mechanically: every rule of the old `globals.css` went to the side(s) whose source files use its classes, in the original order, and the `public.css` rules the workspace relied on (theme variables, `.admin-app`, breadcrumbs, code colours) were appended to `admin.css`. Tailwind runs with `source(none)` and per-side `@source` lists. Rules that match nothing (about 12 KB, for example the v1 `.hero` block) were kept in `admin.css` for safety; delete them when the admin CSS is next reviewed. The root `not-found.tsx` imports no CSS, because CSS imported there is preloaded on every route.

- `src/app/admin/admin.css` imported only by the admin layout. `src/app/(public)/site.css` imported only by the public layout.
- Rebuild public CSS from `docs/v2/tokens.css` and the component specs, rather than adding a fifth layer on top of v1.
- Check whether public pages use Tailwind utilities at all. If not, keep Tailwind for admin only.

### F5 · Cut public JavaScript
> **Partly done (Phase 1.5).** `Reveal` is gone from public pages (now plain elements) and lives in `src/components/motion.tsx` for the admin dashboard only; `Status` is a plain span. No public route chunk contains framer-motion.
>
> **Header and footer done (Phase 1.6).** `src/components/public-shell.tsx` is now a server component. Its client islands live in `src/components/public-shell-islands.tsx`: `ThemeControl`, `DesktopNav` (services button, `aria-current` links and the services panel), `MenuToggle` and `MobileMenu` (the dialog and its focus trap), sharing open state through `HeaderStateProvider`. The menu links are server-rendered children; a click on any link inside the panel or dialog closes it. The footer ships as HTML only. `ProcessRail`, `IndexList` and `FindingCard` are still open.

- Delete `Reveal` from public pages. Make `Status` a plain span. framer-motion then only loads in admin (`content-order.tsx`).
- Split `public-shell.tsx` into a server `SiteHeader` and `SiteFooter` plus two islands: the menu dialog and the services panel.
- Make `ProcessRail`, `IndexList` and `FindingCard` server components. Only `FilterBar`, the hero controller and the forms hydrate.
- Keep `AnalyticsTracker`. It is small and already uses `keepalive`.

### F6 · Fonts
> **Done behind the flag (Phase 2.2).** `src/design/fonts-v2.ts` loads Fira Sans 400/600/800 (latin WOFF2 from `@fontsource/fira-sans`) through `next/font/local` with an Arial metric-matched fallback; Plex Mono 400 keeps loading from `public-base.css`. Only 400 and 800 preload, as listed below: 600 is a second `localFont` call without preload that declares the same `font-family`, so weight matching stays exact (measured in perf-log, "Option 1"). Deviation from the list below: **Inter stays for v1** until Phase 4 removes v1; with the flag on, public pages fetch no Inter.
>
> How the flag reaches fonts: next/font preloads every font in a layout's module graph, applied or not, so a runtime `if` would make production preload 74 KB of unused Fira. `next.config.ts` therefore aliases `xarmoured-design-fonts` to `fonts-v2.ts` or `fonts-v1.ts` (empty) at build time, for webpack and Turbopack, and adds the target to webpack's cache version so flipping the flag never reuses the other build's resolution.
>
> Windows caveat: in the installed Next 16, `next-font-manifest-plugin` matches `'/next-font-loader/index.js?'` with forward slashes, so **Windows builds emit no font preloads at all**. Linux builds (Vercel, CI) are unaffected. Local checks used a temporary patch to that line; check preloads on staging, not on a Windows build.

- Self-host Fira Sans 400/600/800 and IBM Plex Mono 400, latin subset, WOFF2.
- Load them with `next/font/local` (or `next/font` with the fontsource files) so they are preloaded and get a metric-adjusted fallback, which removes the swap shift.
- Preload only 400 and 800. 600 and the mono can load normally.
- Remove Inter.

### F7 · Real routes
Split the catch-all into `services/[slug]`, `research/[slug]`, `careers/[slug]`, `resources/[slug]`, `industries/[slug]`, `protocol`, `assessment`, `security`, `sample-report`, with `generateStaticParams` from published slugs. Keep the catch-all for CMS `pages` only. Route-level 404s become simpler too.

### F8 · Assets
> **Done (Phase 2.3).** One source, `src/design/brand-mark.svg` (the prototype's octagon with the X redrawn to the logo's proportions). `scripts/build-icons.mjs` generates `src/app/icon.svg` (338 B, replaces the 132,854 B `icon.png`), `apple-icon.png` (19,455 → 2,313 B), `favicon.ico` (16/32/48, 10,669 → 1,932 B) and `public/logo.png` for JSON-LD (132,854 → 4,189 B). `public/Bold Orange X Octagon Logo.png` (658 KB) is deleted. `og-image.jpg` is unchanged. The icons apply to v1 too: they show the same mark the PNGs did.

Replace `logo.png` with an SVG mark and generate the icon set from it. Keep `og-image.jpg` at about 1200 × 630, under 150 KB. No other images are needed on the homepage.

## Measuring

Before work starts, and after each phase:

1. `npm run build`. Record the per-route JavaScript size the build prints.
2. Lab: Lighthouse (mobile, simulated throttling), three runs per page, median, for `/`, `/services`, one service, `/research`, `/assessment`. Or WebPageTest on a mid-range Android profile.
3. Field: the Core Web Vitals report in Search Console once there is enough traffic. Optionally report `web-vitals` values to `/api/events`; that needs a new event name in the database allowlist (a small migration).
4. Record results in `docs/v2/perf-log.md` with date, commit and environment. Don't publish a number that was not measured.
