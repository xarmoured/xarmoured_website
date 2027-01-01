# 08 · Search and answer-engine visibility (SEO + AEO)

The goal: when an engineering lead searches for, or asks an AI assistant about, web, API or Android penetration testing, Xarmoured shows up and is quoted, and the visitor lands on a page that converts.

This doc covers both:

- **SEO:** ranking in Google and Bing.
- **AEO:** being quoted by ChatGPT search, Perplexity, Claude, Copilot, Gemini and Google AI Overviews.

They mostly need the same things: a site that crawls cleanly, one canonical URL per page, direct answers, real evidence, and a company name that other sites mention. The brand rules in [README.md](README.md#what-does-not-change) still apply. Nothing here asks for invented clients, ratings, metrics or certifications. Fake signals get pages demoted, and assistants repeat whatever claims they find, so honesty is also the safer SEO.

## What the live site does today (audit, 30 Nov 2026)

I fetched xarmoured.tech with curl and read the code. TTFB is from one run from one location, so treat it as a sign of a problem, not as the baseline. Phase 0 in [07-rollout.md](07-rollout.md) still does the proper measurement.

### Blocking issues: fix before any content work

| # | Problem | Evidence | Fix |
|---|---|---|---|
| S1 | **Every canonical, sitemap entry, OG URL and JSON-LD `@id` points to `www.xarmoured.tech`, and `www` redirects (308) to `xarmoured.tech`.** Search engines are told the real URL is one that redirects. This splits signals and slows indexing | `<link rel="canonical" href="https://www.xarmoured.tech/about">`; `curl -I https://www.xarmoured.tech/` → `308 → https://xarmoured.tech/`; `robots.txt` has `Sitemap: https://www.xarmoured.tech/sitemap.xml` | Choose one host. The apex is already the one being served, so set the **SEO → Site URL** record to `https://xarmoured.tech` and `NEXT_PUBLIC_SITE_URL` to the same value. That is a CMS change with no code. Then add a smoke test: the canonical host must equal the host that answers 200 |
| S2 | **Seven pages exist twice.** CMS `pages` records at the root duplicate `/resources/*` and `/industries/*`. Each copy marks itself as canonical, and both copies are in the sitemap | `/prepare-for-penetration-test` and `/resources/prepare-for-penetration-test` both return 200 with self-canonicals. The seed's `canonical_path` field (`xarmoured_initial_seed_v3_growth.sql`) is never read by `src/` | In admin, archive the seven root pages and add 301s in the **Redirects** module (table below). Then either read `canonical_path` in `pageMetadata()` or remove the field so nobody relies on it |
| S3 | **The FAQ page has no answers.** Its body is one sentence: "Browse the answers below." | `/faq` has about 15 words of content and no `h2`. The answers exist only in the old static `website/faq/index.html` | Move the Q&A into the CMS page body (Markdown `##` question + answer). This page is the best AEO asset the site has. See [Answer blocks](#answer-blocks) |
| S4 | **`llms.txt` sends every link through two redirects** (`www` → apex, then trailing slash → none) and is hand-written, so it will drift from the CMS | `https://www.xarmoured.tech/services/api-security-testing/` → 308 → 308 → 200 | Generate it in a route (`src/app/llms.txt/route.ts`) from published services, resources and research using `siteOrigin()`. No trailing slashes |
| S5 | **`/.well-known/security.txt` returns 503.** For a security company this is a visible trust gap, and the launch checklist already lists it as a blocker | `curl -i https://xarmoured.tech/.well-known/security.txt` → 503 | Fill in the security.txt fields in site settings (`docs/launch-checklist.md` step 7) |
| S6 | **Slow, uncacheable HTML.** TTFB was 1.1–2.4 s on every page tested, with `cache-control: private, no-store` | Single curl run, 30 Nov 2026 | [05-performance.md](05-performance.md) F1–F3. Crawl budget, Core Web Vitals and AI fetchers that give up on slow pages all depend on this |

**Redirect table for S2** (Admin → Redirects, code 301):

| From | To |
|---|---|
| `/prepare-for-penetration-test` | `/resources/prepare-for-penetration-test` |
| `/pentest-report-guide` | `/resources/pentest-report-guide` |
| `/security-retesting-guide` | `/resources/security-retesting-guide` |
| `/android-security-testing-guide` | `/resources/android-security-testing-guide` |
| `/api-authorization-security` | `/resources/api-authorization-security` |
| `/saas-security-testing` | `/industries/saas` |
| `/ecommerce-security-testing` | `/industries/ecommerce` |
| `/startup-security-testing` | `/industries/startups` |

Before archiving, check that the `/resources` and `/industries` copies contain everything the root copies do.

### Important, not blocking

| # | Problem | Fix |
|---|---|---|
| S7 | Title suffixes don't match: CMS titles use `\| Xarmoured`, while `pageMetadata()` appends `— Xarmoured` | One format: `{Primary phrase} \| Xarmoured`, ≤ 60 characters. Change the suffix in `src/lib/seo.tsx` and the template in `src/app/layout.tsx` |
| S8 | Thin money pages. Measured main-content words: service pages 218–245, industry pages about 140, pricing 149, deliverables 157, research write-ups about 145 | The content standard below. Aim for 600–1,200 useful words on service and industry pages, and don't pad |
| S9 | The homepage H1 "Engineering security from both sides of the attack." contains no service or search phrase. The default title leads with "Cybersecurity Engineering" rather than what is for sale | Keep the v2 headline (03-pages). Make the **title** and the **first sentence under the H1** name the service. See [Homepage](#homepage) |
| S10 | Every page has `og:type` `website`, including articles | `article` plus `article:published_time` / `modified_time` on research and resources |
| S11 | `Service` JSON-LD uses `serviceType: "Offensive Security"` for every service, and `provider` repeats the organization instead of referencing it | Use a specific `serviceType` ("API penetration testing") and `provider: {"@id": "<origin>/#organization"}`. See the schema section |
| S12 | The route `loading.tsx` makes `<main>` contain "Loading". The real content arrives later in the HTML, in a hidden `<div id="S:0">` swapped in by script. Google handles this. Simple fetchers used by some assistants read the document in order | When pages become cached or prerendered (05 F1/F2), remove the public `loading.tsx` so content is in normal order in the HTML |
| S13 | First-party analytics doesn't record referrers, so AI-assistant traffic can't be seen | Store a referrer bucket with `page_view` (search / ai-assistant / social / direct / other). Matching on hostnames such as `chatgpt.com`, `perplexity.ai`, `claude.ai`, `copilot.microsoft.com`, `gemini.google.com` is enough. Needs an allowlist migration |
| S14 | The header button says "Talk to an Engineer", but the v2 primary action is "Request an assessment" | Already covered by 06. Listed here because consistent anchor text also helps internal linking |

> **Done in code, 23 Dec 2026.**
> - *S12.* The public `loading.tsx` is gone, so `<main>` holds the real content in document order. `htmlLimitedBots` in `next.config.ts` keeps the title and description in `<head>` for every client, because the Next.js default list leaves out most AI crawlers.
> - *S13.* The first view of a visit stores a category (`src/lib/traffic-source.ts`) in the existing `analytics_events.source` column, so no migration was needed. The referring URL is never sent or stored. Admin → Analytics shows the totals.
> - *IndexNow.* Publishing, editing, renaming or archiving a public record notifies IndexNow after the save (`src/lib/indexnow.ts`), on the production deployment only. Drafts and private records are never announced.

### Already right; keep it

- `robots.ts` allows search and AI crawlers and blocks `/admin`, `/api`, `/auth` and previews.
- Sitemap generated from published records. Previews are noindex. Unknown routes return a real 404 (`src/lib/route-index.ts`).
- Organization and WebSite JSON-LD, BreadcrumbList that matches the visible breadcrumbs, and TechArticle that names the researcher only when attribution is verified.
- Per-record SEO title and description fields in the CMS.
- A real research portfolio of five CVEs with public advisories. This is the strongest authority signal the company has and should be used much more (see [Authority](#authority-and-reach)).

## Principles

1. **One URL per idea.** One canonical host, no trailing slashes, no duplicate CMS pages. Every new page gets a slug once and keeps it. If a slug changes, a redirect is added at the same time.
2. **Answer first.** Each section opens with the direct answer in one to three sentences, then the detail. Assistants lift the opening sentences, and people skimming read only those.
3. **Evidence over adjectives.** Real CVE IDs, vendor advisories, a redacted finding, a sample report, named methods (OWASP WSTG, OWASP API Security Top 10, MASVS). These are what get cited, and they are all honest.
4. **Specific beats broad.** "API penetration testing for multi-tenant SaaS" is winnable. "Cybersecurity company" is not.
5. **Facts stay consistent.** The company description, service names, location ("India, remote-first") and what is not offered read the same on the site, `llms.txt`, JSON-LD, LinkedIn, GitHub and every directory profile. Assistants trust a fact more when several sources agree on it.

## Search intent and page map

These are hypotheses to check in Search Console after S1–S6 ship. I have no search-volume data, so no volumes are claimed. Each topic has exactly one page that targets it, so pages don't compete with each other.

| Intent | Example queries and questions | Page that owns it | Status |
|---|---|---|---|
| Buy: web | web application penetration testing services, web app pentest company India | `/services/web-application-penetration-testing` | Exists, thin |
| Buy: API | API penetration testing, API security testing services, BOLA testing | `/services/api-security-testing` | Exists, thin |
| Buy: Android | Android app penetration testing, mobile app security testing APK | `/services/mobile-application-security-testing` | Exists, thin |
| Buy: retest | pentest retesting, remediation validation | `/services/retesting-remediation-validation` | Exists |
| Buy: by segment | SaaS penetration testing, ecommerce pentest, startup penetration testing | `/industries/saas`, `/ecommerce`, `/startups` | Exists, thin |
| Price | how much does a penetration test cost, pentest pricing India | `/pricing` | Exists, thin. Add real ranges or the real cost drivers |
| Process | how long does a penetration test take, how to prepare for a pentest | `/how-we-work`, `/resources/prepare-for-penetration-test` | Exists |
| Deliverable | what is in a pentest report, sample penetration test report | `/sample-report`, `/resources/pentest-report-guide` | Exists. `/sample-report` needs the page from 03 |
| Compare | pentest vs vulnerability scan, manual vs automated pentest, pentest vs bug bounty | `/resources/pentest-vs-vulnerability-scan` + new | Partly |
| Learn: concepts | IDOR vs BOLA, OWASP API Top 10 explained, tenant isolation testing | `/resources/*` | Partly |
| Compliance-driven | pentest for SOC 2, pentest report for a customer security questionnaire, ISO 27001 pentest requirement | New resources | Missing. Write about what auditors and customers ask for. **Don't** claim compliance certification or partnerships |
| Research | CVE-2026-83743, Invoice Ninja IDOR, BookStack attachment access control | `/research/*` | Exists, thin |
| Brand | Xarmoured, Xarmoured reviews, is Xarmoured legit | `/`, `/about` | Exists. Answer "who is behind it" plainly |

### New pages, in priority order

Write each only when the team can stand behind every sentence. Every page links to the matching service and ends with the primary action.

1. **`/faq`** with real answers (S3): 12–20 questions buyers actually ask. Scope, timelines, testing in production, credentials, report format, retest window, NDA, payment, what isn't offered.
2. **Pentest cost guide:** what moves the price (roles, endpoints, apps, environments, retest), and real ranges if the team is willing to publish them. Pricing pages are among the most-asked buyer questions, and few small firms answer them.
3. **Penetration testing for SOC 2 and customer security reviews:** what auditors and enterprise buyers usually expect a pentest report to contain, and how the Xarmoured report maps to it. Describe what the report contains; no compliance badges.
4. **OWASP API Security Top 10 (2023), explained for engineers**, with links to the API service and the Invoice Ninja IDOR research.
5. **Manual vs automated penetration testing** and **pentest vs bug bounty**.
6. **Android app security testing checklist (OWASP MASVS)**, linked from the Android service.
7. **How long does a penetration test take?** A direct answer with the factors that change it.
8. **Expanded research write-ups**, one per CVE: affected and fixed versions, root cause, the vulnerable pattern in generic code, how to test for it, the fix, the timeline, and links to NVD, GHSA and the vendor advisory. Engineers search CVE IDs, and assistants answering "what is CVE-…" look for exactly this.

Don't build city pages ("penetration testing in Mumbai") unless there is a real local presence. Those are doorway pages.

## Content standard for every public page

| Element | Rule |
|---|---|
| Title | `{Primary phrase} \| Xarmoured`, ≤ 60 characters, phrase first |
| Meta description | 140–160 characters: what it is, who it's for, and one specific thing (a method, a deliverable) |
| H1 | One per page, naming the topic. The service H1 contains the service name |
| Opening | The first 1–2 sentences under the H1 answer "what is this and who is it for" without help from anything else on the page |
| Headings | `h2` written the way a buyer would ask: "What does API penetration testing cover?" |
| Answer blocks | See below |
| Evidence | At least one: an illustrative finding (labelled), a CVE, the sample report, or a named standard |
| Internal links | Service ↔ related resources ↔ related research, using descriptive anchor text, never "click here" or "learn more" |
| Freshness | A visible "Updated <date>" on resources and research, matching `dateModified` |
| Byline | Resources and research name a real author with a short bio (only with their consent); otherwise "Xarmoured" |
| Length | As long as the answer needs. Money pages usually 600–1,200 words. No filler |

### Answer blocks

This is the pattern assistants quote most reliably:

```markdown
## How long does a web application penetration test take?

Most web application tests take 5 to 10 working days of testing, plus 2 to 3 days
for the report. The main factors are the number of user roles, the size of the
API behind the app, and whether a staging environment is available.

- Roles and permissions: each role multiplies the access-control checks
- …
```

The question is the heading, the answer is 40–60 words in the first paragraph, and the detail follows. The numbers in this example are placeholders: **only publish figures the team confirms.**

## Structured data

Generated in `src/lib/seo.tsx` and `src/app/(public)/layout.tsx`. Every node references the organization by `@id` rather than repeating it. Validate with the Rich Results Test and the Schema.org validator after each change.

| Page | Type(s) | Changes from v1 |
|---|---|---|
| Every page | `ProfessionalService` (`@id` `<origin>/#organization`), `WebSite` | Correct host (S1). Add `areaServed` ("Worldwide", or the real list), `contactPoint` (sales email, `contactType: "sales"`), `foundingDate` and `founder` (`Person`) if the founder agrees to be named, and `hasOfferCatalog` listing the published services by `@id`. Logo: a square PNG of at least 112 px, or the SVG from 05 F8 |
| Service detail | `Service` | `@id` `<url>#service`, specific `serviceType`, `provider` by `@id`, `areaServed`, `audience` (`BusinessAudience`). No `offers` or prices unless they are real and published |
| Research detail | `TechArticle` | Add `about` (the CVE ID as `DefinedTerm`, plus vendor and product), `citation` / `sameAs` to the NVD, GHSA and vendor advisory, and `author` only when attribution is verified (unchanged) |
| Resource | `Article` | Real `author` `Person` with a `url` to their profile, `dateModified`, `og:type article` |
| About | `AboutPage` | `mainEntity` → organization `@id` |
| Assessment | `ContactPage` | – |
| FAQ, and Q&A sections on service pages | `FAQPage` | **Decision needed.** `docs/seo-strategy.md` currently says no FAQ schema. Since 2023 Google shows FAQ rich results only for a small set of authoritative government and health sites, so there is no rich result to win. The markup is still valid, it is cheap, and other engines may read it. Recommendation: allow `FAQPage` only where the Q&A is visible on the page, and never promise a rich result. If the owner agrees, update `seo-strategy.md` |
| Detail pages | `BreadcrumbList` | Unchanged |

Never: `AggregateRating`, `Review` or testimonial markup without real, consented reviews, and no `HowTo` (Google no longer shows it). No `SearchAction` unless the site has a working search URL.

## Answer engines (AEO) specifics

- **Let them in, quickly.** `robots.ts` already allows the main AI crawlers. Speed matters (S6): many assistant fetchers work with short timeouts and don't run JavaScript, so content has to be in the HTML in order (S12).
- **Bing matters.** Bing's index is one of the sources behind several assistants' web results. Verify the site in Bing Webmaster Tools, submit the sitemap, and call IndexNow from the publish path. That's one `fetch` after `revalidateTag()` in the admin write handlers, with a key file in `public/`.
- **`llms.txt`:** keep it, generated (S4). It's cheap, but no major engine has confirmed that it uses it, so don't count it as a ranking lever. An optional `/llms-full.txt` with the service pages and FAQ as plain Markdown is fine.
- **Write quotable facts.** Short declarative sentences that stand alone: "Xarmoured is an India-based, remote-first penetration testing company that tests web applications, APIs and Android apps manually and retests every fix." Use that same sentence on the homepage, About, `llms.txt`, LinkedIn and every directory profile.
- **Say what isn't offered.** "Not offered: SOC, MDR, 24/7 monitoring, red teaming, infrastructure testing." Assistants asked "does X do Y" need a clear no as much as a yes, and it keeps bad-fit leads away.
- **Get cited where the assistants already look:** NVD and GitHub advisories, vendor changelogs, OWASP resources, LinkedIn, GitHub, Reddit and security newsletters. See below.

## Authority and reach

Search engines and assistants rank a new company by what other trusted sites say about it. For Xarmoured, the research is the shortcut.

1. **Put the write-up in every CVE's references.** Ask the CNA, or update the GitHub advisory, to add the Xarmoured research URL as a reference on each CVE. NVD and GHSA pages are high-authority and heavily crawled, and assistants cite them. This is the single best link available.
2. **Researcher profiles.** Each researcher's GitHub, LinkedIn and personal site links to their write-ups on xarmoured.tech, with their consent and credited as the brand rules require.
3. **Founder-led LinkedIn.** One post per research publication and per new guide, linking to the page. Use the same company description everywhere.
4. **Security community:** submit genuine write-ups to newsletters and aggregators (for example tl;dr sec, or relevant subreddits where self-posts are allowed), and talk at local OWASP chapter meetings. Only where the content fits the venue.
5. **Directory profiles with real information:** Clutch, GoodFirms, G2 (services) and Crunchbase. Reviews only from real clients who agree to them.
6. **Google Business Profile** only if there is a real address or a defined service area that complies with Google's guidelines. Otherwise skip it.
7. **Open-source tooling** on `github.com/xarmoured-Tech`, with READMEs that link back, if the team builds tools.

## Homepage

The v2 headline in [03-pages.md](03-pages.md) stays. Search needs three things alongside it:

- **Title:** `Penetration Testing for Web Apps, APIs & Android | Xarmoured` (58 characters). Set it in the CMS `home` page `seo_title`.
- **Description:** `Manual penetration testing for web applications, APIs and Android apps, with evidence-led reports and retesting of every fix. Based in India, working worldwide.` Check the length and confirm "working worldwide" before publishing.
- **First sentence under the H1** (the lead) names the services and "penetration testing". The 03 wireframe already does this ("Manual penetration testing for web apps, APIs and Android apps…"). Keep it as real text, not part of the diagram.

## Measurement

Don't publish ranking or traffic numbers that weren't measured. Record them in `docs/v2/seo-log.md` with date and source.

| What | Where | When |
|---|---|---|
| Indexed pages, coverage errors, canonical chosen by Google | Search Console → Pages, URL Inspection | Weekly for the first month after S1–S2, then monthly |
| Queries, impressions, CTR, position per page | Search Console → Performance; Bing Webmaster | Monthly |
| Core Web Vitals | Search Console, plus 05 lab runs | Each phase |
| AI-assistant referrals | First-party analytics referrer bucket (S13) | Monthly |
| Answer-engine presence | A fixed panel of about 20 buyer questions (from the intent table), asked monthly in ChatGPT, Perplexity, Claude, Copilot and Google AI Mode. Record whether Xarmoured is mentioned or cited, and which URL | Monthly |
| Leads by landing page | Leads module plus the `cta_used` event | Monthly |

## Checklist (add to every public-page PR)

- [ ] Title ≤ 60 characters in `{phrase} | Xarmoured` format; description 140–160 characters
- [ ] Canonical is `https://xarmoured.tech/<path>` (no www, no trailing slash) and returns 200
- [ ] One H1; the opening sentence answers the page's question on its own
- [ ] JSON-LD validates; organization referenced by `@id`
- [ ] Page is in the sitemap once, and in `llms.txt` if it's a service, resource or research page
- [ ] At least two internal links in and two out, with descriptive anchors
- [ ] No claim that isn't in `capabilities.ts`, `brand-system.md` or confirmed by the team
