# 07 · Rollout

Search fixes that need no design change (08, S1–S5) ship first, because each day they wait is a day of split or wasted indexing. Speed work follows because it is invisible and low risk. The visual change ships behind a flag so it can be reviewed on the real CMS content before anyone outside sees it.

## Phase 0 · Baseline (half a day)
- Run the measurements in [05-performance.md](05-performance.md#measuring) on production and staging. Commit `docs/v2/perf-log.md`.
- Screenshot every public route in both themes at 390 and 1440 px as the "before" set.

## Phase 0.5 · Search hotfixes (one to two days, mostly in the CMS)
Details and evidence in [08-seo-aeo.md](08-seo-aeo.md#blocking-issues-fix-before-any-content-work).

| Step | Change | Done when |
|---|---|---|
| 0.5.1 | SEO → Site URL and `NEXT_PUBLIC_SITE_URL` set to `https://xarmoured.tech` (S1) | Canonical, `og:url`, sitemap, robots `Sitemap:` and JSON-LD `@id` all use the apex host; a smoke test asserts this |
| 0.5.2 | Archive the seven duplicate root pages; add the 301s from the 08 table (S2) | Each old URL returns 301 to its `/resources` or `/industries` URL; the sitemap lists each page once |
| 0.5.3 | FAQ answers written into the CMS page (S3) | `/faq` has real questions as `h2` with direct answers |
| 0.5.4 | `llms.txt` generated from the CMS (S4) | Every link returns 200 directly, with no redirect |
| 0.5.5 | security.txt configured (S5) | `/.well-known/security.txt` returns 200 with Contact, Expires and Canonical |
| 0.5.6 | Search Console and Bing Webmaster Tools verified for the apex host; sitemap submitted | Both show the sitemap as read; URL Inspection on `/` reports the apex canonical as Google's choice |

## Phase 1 · Speed, no visual change
Each line is one PR. All existing tests stay green: `npm run typecheck`, `npm run test`, `npm run build`, and `tests/production-smoke.mjs`.

| PR | Change | Done when |
|---|---|---|
| 1.1 | Public data layer with anonymous client, React `cache()`, column selection | Homepage makes one read per module per request; no duplicates |
| 1.2 | Tag-based caching + `revalidateTag` on every admin write | Publishing a service shows on the public page within seconds; drafts never appear |
| 1.3 | Proxy: auth only on admin and auth paths; cached redirects | Public request does no Supabase auth work; redirects still resolve |
| 1.4 | Split CSS into admin and public bundles | Public pages load no admin CSS and vice versa; visual diff shows no change |
| 1.5 | Remove `Reveal` from public pages; `Status` without framer-motion | framer-motion absent from public route bundles |
| 1.6 | Server header and footer with client islands | Menu and services panel keyboard tests still pass |
| 1.7 | CSP option chosen and trialled on staging (05, F2) | Security headers and Turnstile pass smoke tests |

## Phase 2 · Foundations
| PR | Change |
|---|---|
| 2.1 | `tokens.css` scoped under `.public-site` behind a `data-design="v2"` attribute on the public wrapper |
| 2.2 | Fira Sans and Plex Mono through `next/font`; Inter removed from public |
| 2.3 | `BrandMark` SVG, new icon set, `logo.png` replaced |
| 2.4 | Primitives: `Button`, `Link`, `Tag`, `Panel`, `IndexList`, `SectionHead` |

> **2.1 done.** `src/styles/tokens-v2.css` is `tokens.css` scoped under `.public-site[data-design='v2']`, loaded by the public layout; `src/lib/design.ts` reads the flag. `--font-sans` and `--font-mono` are held back until 2.2 because v1 uses the same names, so turning the flag on changes no v1 rendering yet. `tests/design-tokens.test.ts` fails if the app copy leaves its scope or drifts from `docs/v2/tokens.css`.
>
> **2.2 done.** Fira Sans through `next/font/local`, chosen at build time by the `xarmoured-design-fonts` alias (details and the Windows preload caveat in 05, F6). With the flag on, the public wrapper sets `font-family: var(--font-sans)` and the skip link uses a system face, so Inter is not downloaded. v1 headlines that use weight 500 render at Fira 400 under the flag until Phase 3 restyles them.
>
> **2.3 done.** `BrandMark` (`src/components/v2/brand-mark.tsx`) replaces `Brand` in the public header, mobile menu and footer when the flag is on; the admin keeps `Brand`. Its styles start `src/styles/v2.css`, the home for v2 component CSS, scoped like the tokens. Icons and `logo.png` are regenerated from `src/design/brand-mark.svg` (05, F8); `tests/brand-mark.test.ts` keeps the component, `icon.svg` and the source in step.
>
> **2.4 done.** `src/components/v2/` (imported from `@/components/v2`): `Button`, `TextLink` (the spec's Link, renamed so it does not shadow `next/link`), `Tag`, `Panel`, `SectionHead`, `IndexList`, plus `BrandMark` moved here. All are server components; `Button` sends analytics through `data-event`, which the tracker now reads. Tag text comes from `maturityTagLabel` in `capabilities.ts` (sentence case). Styles are in `src/styles/v2.css`, including the cyan `:focus-visible` rule for v2 pages. Nothing renders them yet; Phase 3 pages will. Checked with `tests/v2-primitives.test.ts` and a throwaway showcase: zero axe violations (WCAG 2.2 AA tags) in both themes at 1440 and 390 px.

The design flag: an environment variable `NEXT_PUBLIC_DESIGN_V2=true` on staging only, read in the public layout to set `data-design="v2"` and swap component sets. Production stays on v1 until Phase 4.

## Phase 3 · Pages
In this order, each behind the flag: homepage (with `AttackPath`, `ProcessRail`, `FindingCard`), services index and detail, assessment, research index and detail, sample report, Protocol, About, the remaining CMS pages, 404. Split the catch-all into real routes (05, F7) as each page is rebuilt.

Each page PR includes before and after screenshots in both themes at 390 and 1440 px, and an axe run with zero violations.

SEO rides along with every Phase 3 page PR: apply the content standard and per-PR checklist in [08-seo-aeo.md](08-seo-aeo.md), fix the title suffix (S7) and `og:type` (S10) when `seo.tsx` is first touched, and the structured-data changes when the page that carries them is rebuilt. Remove the public `loading.tsx` once pages are cached (S12).

> **3.1 Homepage done (behind the flag).** `src/components/v2/home.tsx`, rendered by `src/app/(public)/page.tsx` when the flag is on, with `AttackPath` (server SVG in its final state plus `attack-path-controller.tsx`, which plays the sequence once and wires the stepper), `ProcessRail` and `FindingCard`. Styles in `src/styles/v2-home.css`. Checked on a flag-on build with demo data: zero axe violations (WCAG 2.2 AA tags) in both themes at 1440 and 390 px, no horizontal overflow, no console errors, one `h1`; autoplay reaches Validate at 1.9 s, a stepper press stops it, reduced motion does not autoplay. `tests/v2-home.test.ts` covers section order, the `show_*` switches and research rows.
>
> Still to do for the homepage: the header and footer are v1 until `SiteHeader`/`SiteFooter` are built. CMS content for Phase 4 review: the demo `headline` is v1's one-sentence line, so the two-tone split does not apply (it only splits between sentences); set the v2 headline, `secondary_label`/`secondary_url` to "See what a finding looks like" / `#evidence`, and `primary_label` in sentence case. The CTA leaves out a reply-time promise until one is confirmed. Without JavaScript, every public page currently shows only "Loading" because of the public `loading.tsx` (08, S12); remove it as part of F1/F2.
>
> **3.2 Services index and detail done (behind the flag).** `src/components/v2/services.tsx`: `ServicesIndexV2` (h1, IndexList, "Not offered" line, links to pricing and the sample report) and `ServiceDetailV2` (intro with the action and timeline, then the CMS fields in the spec's order, rendering only what is populated: description, problem, audience, what we test, how it runs with a compact `ProcessRail`, what you get with the `FindingCard`, retesting, example scope, related research, questions as `<details>`, related services). `CtaBand` is now shared with the homepage; page styles moved to `src/styles/v2-pages.css` under a shared `.v2-page` base. The catch-all route branches to these when the flag is on; the route split (05, F7) is still to do as its own step, since moving the v1 branches out of the catch-all touches production. Checked on a demo dev server with the flag on: zero axe violations in both themes at 1440 and 390 px, no overflow, no console errors, one `h1`. `tests/v2-services.test.ts` covers both pages.
>
> Content notes for Phase 4: the demo data lists "Network & Infrastructure" and "Cloud Security Assessment" as services while the v2 copy says infrastructure testing is not offered; the production CMS should carry only the four services in `capabilities.ts`. Demo service pages run to about 500 words; the 08 target is 600 to 1,200 words of real scope detail. The `FindingCard` is the same illustrative finding on every service; a service-specific one needs content. `next start` runs without demo data (`isDemo` is false in production mode), so page checks with records need the dev server.
>
> **3.3 Assessment done (behind the flag).** `src/components/v2/assessment.tsx`: h1, lead, the form in a `Panel`, and a numbered "What happens next" aside (no reply-time promise). `SubmissionForm` gains a presentation-only `design="v2"` option: "Send request" without an arrow, plain error text for the four required fields ("Enter a work email address, like name@company.com."), and a success message that says what happens next and links the sample report. Honeypot, Turnstile, the Zod schema and the server checks are unchanged; v1 renders exactly as before. Checked on a demo dev server with the flag on: zero axe violations in both themes at 1440 and 390 px, after a failed submit (error summary links meet the 24 px target size) and after a successful demo submission.
>
> **Done afterwards (Dec 2026):** the target choice is now checkboxes (Web app, API, Android, Retest) and Company is optional, as 06 asks. `leadSchema` takes `target_type` as a list or a single value (v1's select still sends one) and stores it as one comma-separated string, so the lead record, the admin field and existing leads are unchanged; `/api/submit` reads every ticked box with `getAll`, and a lead without a company is titled with the contact's name. Company is optional in v1 too, because the schema is shared. `tests/validation.test.ts` covers both. Checked on a demo dev server: zero axe violations in both themes at 1440 and 390 px, and a submission with two targets and no company was saved as `Web app, Retest`.
>
> **3.4 Research index and detail done (behind the flag).** `src/components/v2/research.tsx` and the `FilterBar` island (`filter-bar.tsx`). The index is server-rendered: each `IndexList` row carries `data-category`, `data-severity`, `data-year`, `data-date` and `data-search`, and the island only hides, shows and reorders rows, with a polite count and a "Clear filters" action; only severities that occur are offered. The detail is a journal page: an identifier line (CVE · CWE · CVSS), researcher credit only when `researchAttribution` verifies it, severity tag, published and updated dates, a facts list (vendor, product, affected, fixed in, disclosed, category) with NVD (from a valid CVE ID), GitHub and vendor advisory links (http(s) only), the disclosure timeline, the write-up at a 72ch measure, references and related services. Checked on a demo dev server with seeded fictional records in the e2e namespace: zero axe violations in both themes at 1440 and 390 px, filters, sort, empty state and clear all work. `IndexList` columns are now fractional so rows line up. `tests/v2-research.test.ts` covers both pages.
>
> **Done afterwards (Dec 2026):** code blocks in a research write-up have a copy button (`src/components/v2/code-copy.tsx`, turned on by `Markdown`'s `copyableCode` prop). It stays hidden without JavaScript or without the Clipboard API, and its label changes to "Copied" through a polite live region. Researcher credit only appears for verified attributions, so check that flag on each record in Phase 4.
>
> **3.5 Sample report done (behind the flag).** `src/components/v2/sample-report.tsx`: h1, the report's six sections as a numbered contents list (from `src/lib/report-sections.ts`, now shared with v1's `ReportPreview`), two complete illustrative findings, then a download panel. `FindingCard` takes a `finding` prop; the second example is a reusable password-reset link (high), a well-documented class. The download label carries the file size from one HEAD request, cached for a day and tagged `records:reports` so publishing a report clears it; it reads "PDF" alone when the size is unknown. Without a published report, or with a file URL that is not http(s) or site-relative, the panel says the full sample is not published yet and links to the assessment. Reproduction steps in every `FindingCard` are now numbered (Tailwind's preflight had removed the markers). Checked on a demo dev server, with and without a seeded report: zero axe violations in both themes at 1440 and 390 px. `tests/v2-sample-report.test.ts` covers both states and the size label.
>
> Content for Phase 4: publish the real sample PDF as a `reports` record; the size then appears by itself.
>
> **3.6 Protocol done (behind the flag).** `src/components/v2/protocol.tsx`. The first screen leads with the "In development, not yet available" tag and a plain notice that nothing is available, priced or open to users. The lineage (Evidence, Finding, Remediation, Retest, Measured improvement) is a rail of octagon nodes, each with a maturity tag from `capabilities.ts`: `evidenceLifecycle` gains a `maturity` field (the first four in development, as part of Protocol Attack; measured improvement planned, as continuous validation), and `designGoals` moves there from `company-pages.tsx` so v1 and v2 share it. Then the problem, principles, architecture with the maturity key and four components, the longer-term loop (planned), the company relationship, what Protocol is not, and who it is for. "Discuss Protocol" is a text link; the only button is the CTA band's "Request an assessment". No screenshots or mock dashboards. Checked on a demo dev server: zero axe violations in both themes at 1440 and 390 px, tag above the fold at both widths. `tests/v2-protocol.test.ts` checks that nothing is labelled available and the tag leads.
>
> For Phase 4 content review: confirm the per-step maturity on the lineage rail with whoever owns Protocol.
>
> **3.7 About, CMS pages and 404 done (behind the flag).** `src/components/v2/company.tsx`. `AboutV2`: the CMS headline and story, the four principles, "Honest about what exists today" from `capabilities.ts` `direction` (each with its maturity tag), and a team section only when real `team` records are published (http(s) links only). `CmsPageV2` renders every Markdown-bodied CMS page (FAQ, pricing, how we work, deliverables, privacy, terms, labs) with the CMS `##` headings as real `h2`s; legal pages leave out the CTA band. The 404 is v2 in both places: `NotFoundV2` for `notFound()` and `notFoundHtmlV2()` for the proxy's real HTTP 404, both on the black ground with the octagon and three links. The mark's paths move to `src/design/brand-mark-paths.ts` (plain data) so the proxy does not import React components. Checked on a demo dev server with a seeded FAQ page and team member: zero axe violations in both themes at 1440 and 390 px; `/nope` returns 404. `tests/v2-company.test.ts` covers all three.
>
> Still v1 under the flag: methodology, careers, resources, industries, partners, security, and the header and footer (`SiteHeader`, `SiteFooter`). Known soft 404, also in v1: `/labs` with labs disabled renders the not-found page with status 200, because the proxy's route index lists `labs` as a code route; fixing it means passing the labs setting into the index.
>
> **3.8 SiteHeader and SiteFooter done (behind the flag).** The public layout renders `src/components/v2/site-header.tsx` and `site-footer.tsx` when the flag is on. The header is server-rendered and reuses v1's islands (`HeaderStateProvider`, `DesktopNav`, `MenuToggle`, `MobileMenu`), so the behaviour the spec says to keep is the same code; v1 rules on those island classes are overridden under `.v2-site-header`. Navigation: Services (panel: published services, then all services, pricing and scoping, sample report), Research, Approach, Protocol, Company, and "Request an assessment" as the one action, compact under 720 px; CMS header links still override. The footer is on the ground band: Services, Explore, Company and contact, then copyright (location from `settings.country`), Privacy, Terms and the `ThemeSwitch` radio group (System, Dark, Light), which replaces the header select under the flag and uses `applyTheme`. Checked on a demo dev server: zero axe violations on `/`, `/services` and `/research` in both themes at 1440 and 390 px, and with the panel and the dialog open; Enter opens the panel and Escape closes it with focus returned; the dialog contains focus over 14 tabs and returns it on close; the theme choice applies, persists and follows the system on "System". `tests/v2-shell.test.ts` covers navigation and the footer. Public CSS with the flag on is now 21,666 B gzip, inside the 25 KB budget but close.
>
> Fixed along the way: the open-state marker on `<details>` (FAQ and mobile menu) is the literal "−" character; a CSS escape for it was mangled when written through the shell, so write non-ASCII CSS content as the character itself.
>
> **3.9 Remaining pages done (behind the flag).** `src/components/v2/more-pages.tsx` covers every page that still rendered v1 under the flag: methodology (Approach: the seven-step rail, authorization, four practice notes, framework references), responsible disclosure (reporting address or the fallback, scope of the page, no bug bounty), partners (no formal program, four kinds of collaboration), solutions (audiences with what is delivered today, industry contexts), resources and case studies (index filtered in place by `FilterBar`, whose severity filter now hides when there are no severities), resource, case study and industry details, careers (roles with status, general application) and job pages with the application form. The wording is v1's; only all-caps labels became sentence case. `audiences` and `collaborators` are exported from `company-pages.tsx` so both designs share them. `SubmissionForm`'s presentation-only `design="v2"` now also covers applications ("Send application", a sentence-case success message). With the flag on, no public page renders v1 content any more. Checked on a demo dev server with a seeded resource: 36 page checks (nine pages, two themes, 1440 and 390 px) with zero axe violations, no overflow and no unsafe links; the resume upload's column layout needed its own rule to stop overflowing at 390 px. `tests/v2-more-pages.test.ts` covers them.



## Phase 4 · Launch
- Content review: every claim on every page checked against `brand-system.md` and `capabilities.ts`. Researcher names filled in on research rows. Reply-time promise confirmed.
- Measure again with the same method as Phase 0. Record the comparison in `perf-log.md`.
- Turn the flag on in production. Keep v1 components for one release so it can be switched back by environment variable.
- Remove v1 public components and CSS in the following release.

## Phase 5 · Grow (ongoing, after launch)
- Publish the new pages in [08-seo-aeo.md](08-seo-aeo.md#new-pages-in-priority-order) in order, about two a month, each reviewed against the brand rules.
- Expand each research write-up and get its URL added to the CVE and GHSA references.
- IndexNow call on publish; analytics referrer bucket (S13).
- Monthly: Search Console and Bing review, the AI-assistant question panel, and leads by landing page, recorded in `docs/v2/seo-log.md`.

## Acceptance criteria for v2 as a whole
- Budgets in 05 met on the five measured routes, or each miss explained.
- WCAG 2.2 AA checklist in 06 passes in both themes; manual keyboard and screen reader passes done.
- No numbered labels outside real sequences. No all-caps labels. No trailing arrows on links. Mono only on literal technical strings.
- "Request an assessment" is the only name for the primary action across the site.
- Every maturity label comes from `capabilities.ts`, every diagram is labelled illustrative, every research item credits its researcher.
- Admin UI is visually and functionally unchanged.
- One canonical host across canonical tags, sitemap, robots, `llms.txt` and JSON-LD; no page reachable at two URLs; every public page passes the 08 checklist; JSON-LD validates with no errors.

## Risks
| Risk | Mitigation |
|---|---|
| Cached pages show stale content after publish | Tags on every read and `revalidateTag` on every write path; a test that publishes and reads back |
| A cached read uses a cookie-bound client and caches someone's view | Public data layer uses only the anonymous client; lint rule or code review check that `cookies()` is not called inside cached functions |
| CSP change breaks Turnstile or hydration | Trial on staging first; keep nonces on form routes (option B) if in doubt |
| 21st.dev components bring in heavy dependencies or unclear licences | The checklist in 02; bundle size check in each PR |
| Fira Sans changes line breaks in CMS headlines | Review every CMS headline in Phase 4; headlines use `text-wrap: balance` |
| Archiving duplicate pages loses rankings they had | 301 every old URL to the surviving page in the same step; check Search Console for 404s a week later |
| SEO copy drifts into claims the company can't back | Every new page goes through the Phase 4 content review; the 08 checklist's last item |
| The hero diagram misrepresents real work | It is labelled illustrative, and its scenario is a well-documented class: broken object-level authorization, listed first in the OWASP API Security Top 10 (2023) |


> **After launch, 1 Dec 2026 (fixes from the live site).**
> - *Hero stages 1 to 3 looked the same.* The orange path and the retest were each one `<path>` with four subpaths, and Chromium restarts a dash pattern at every subpath, so no stage could show part of the route; the old offsets were also fractions rather than node positions. Each hop is now its own path with a measured length, and the stages hide whole hops: Discover shows Internet to Identity, Trace runs to the API, Validate crosses the boundary (04-motion). Hops draw one after another. A click on the stepper now cancels the pending autoplay for good (before, the autoplay could start when the figure scrolled into view and override the choice), and the stepper renders disabled until its script is ready, so an early click is never silently lost. `tests/v2-attack-path.test.ts` keeps one subpath per hop.
> - *Large displays.* From 1600 px wide the tokens grow the content column (`--wrap: min(1680px, 72vw)`) and the type scale (display up to 6rem, h2 up to 4.25rem, lead and body slightly larger), continuing from the sizes below 1600 px, which are unchanged. Long-form text keeps its ch measure. The same block is in `docs/v2/tokens.css`.
