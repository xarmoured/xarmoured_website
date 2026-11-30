# 03 · Pages

Wireframes are schematic. `▓` is the black ground band, `[ ]` is a button, `___` is a link, `◇` is the octagon.

## Homepage

The homepage answers four questions in order: what do you do, how, what do I get, and how do I start.

```
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
▓ ◇ Xarmoured   Services▾ Research Approach Protocol Company   [Request…]  ▓
▓────────────────────────────────────────────────────────────────────────▓
▓ We find                              INTERNET                     ┆     ▓
▓ the path in.                            └─ IDENTITY               ┆     ▓
▓ Then we prove                                 └─ APPLICATION      ┆     ▓
▓ it’s closed.          (steel)                        └─ API ──────◇ DATA▓
▓                                                                   ┆     ▓
▓ Manual penetration testing for web     [Discover|Trace|Validate|Fix|Verify]
▓ apps, APIs and Android apps…          The same path is tested again…    ▓
▓ [Request an assessment]  See what a finding looks like___               ▓
▓ ──────────────────────                Illustrative example. Not live data▓
▓ Available now: web, API and Android testing, plus retesting              ▓
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓

Four services, one             ◆ Available now
standard of evidence.          Scope follows your system…
───────────────────────────────────────────────────────────────────────────
Web application testing   Authentication, authorization, logic…   View scope
API security testing      Object-level authorization, tenancy…    View scope
Android app testing       Client, storage, transport, backend…    View scope
Retesting                 The original path against your fix…     View scope

░ Find the path.               Scanners point at possible weaknesses…    ░
░ Close the loop.                                                        ░
░ ◇1───◇2───◇3───◇4───◇5───◇6───◇7   (orange 1–5, cyan 6–7)                ░
░ Scope Map  Test Valid Report Remed Retest — one line each              ░

What you get is evidence,      ┌──────────────────────────────────────╲
not a scanner export.          │ Illustrative finding        ● Medium │
Each finding records…          │ Invoice records readable across…     │
Download the sample report___  │ Affected  GET /api/v1/invoices/{id}  │
                               │ Reproduce 1. 2. 3.                   │
                               │ Fix …     Retest ✓ returns 404. Closed│
                               └──────────────────────────────────────┘

Published research.            Reported to vendors, published after a fix…
CVE-2026-83743   Invoice Ninja: authorization bypass …          ● Medium
CVE-2026-83744   Invoice Ninja: server-side request forgery     ● Medium
CVE-2026-86285   BookStack: improper access control …           ● Medium
All research___

┌─ ○ In development, not yet available ─────────────────────────────────╲
│ Protocol: evidence that follows the fix all the way through.   Read___ │
└────────────────────────────────────────────────────────────────────────┘

▓ Have an application that needs testing?          [Request an assessment] ▓
▓ Tell us what it does and who uses it…                                    ▓
▓ footer                                                                   ▓
```

Changes from v1, in order:
1. **Hero.** Headline that names the whole job. Secondary action points at evidence ("See what a finding looks like") instead of Protocol, which is not available yet. The proof strip is gone.
2. **Services.** Index rows, no icons.
3. **Process.** All seven steps visible, no tabs.
4. **Evidence (new).** The illustrative finding plus the sample report download. This replaces claims with the deliverable.
5. **Research.** Same data, now with researcher credit on each row and the CVE ID as the lead.
6. **Protocol.** Smaller, below the evidence, clearly tagged. It stays on the homepage because it is the company's direction, but it no longer competes with what is for sale.
7. **CTA.** One button. If `settings.sales_email` is set, show it as a link below the sentence.

Search: the title, description and lead sentence for the homepage are in [08-seo-aeo.md](08-seo-aeo.md#homepage). Every page in this doc also follows the 08 content standard (title format, one H1, an opening that answers on its own, question headings, internal links).

The CMS homepage fields (`eyebrow`, `headline`, `summary`, `primary_*`, `secondary_*`, `services_heading`, `research_heading`, `final_cta`, `lifecycle_*`, `show_*`) keep working. `eyebrow` is no longer rendered; leave the field in place so nothing breaks. Suggested copy is in the prototype.

### Mobile (390 px)
Headline, lead, CTA, text link, availability line, then the vertical diagram and stepper. The header shows the brand, a compact "Request an assessment" button, and the menu button. Every section stacks. Research rows stack ID, title, credit, tag.

## Services index `/services`
```
Services                                    ◆ Available now
Manual testing for the paths an attacker could take.
───────────────────────────────────────────────────────────
[IndexList of published services, with a line of scope each]
───────────────────────────────────────────────────────────
Not offered: SOC, MDR, 24/7 monitoring, red teaming, infrastructure.   ← stated plainly
How we price and scope___   Sample report___
▓ CTA band ▓
```
Saying what is not offered prevents bad-fit leads and builds trust.

## Service detail `/services/[slug]`
```
Services / API security testing
API security testing                         [Request an assessment]
One-paragraph summary.                       Typical scope: …  Retest: included/available
─────────────────────────────────────────────────────────────────────
What we test        (from CMS testing areas: two-column list)
How it runs         (ProcessRail, compact)
What you get        (FindingCard specific to this service type)
Example scope       (CMS example_scope)
Related research    (IndexList, only if related_research exists)
Questions           (<details> list from CMS FAQs)
▓ CTA band ▓
```
Render only populated fields, as now. Keep Service JSON-LD, with the changes in 08. "Questions" uses the answer-block pattern from 08. Aim for 600–1,200 words of real scope detail; today these pages carry about 220–245.

## Research index `/research` and detail `/research/[slug]`
Index: heading, one sentence on disclosure policy, `FilterBar` (category, severity, year, sort), then `IndexList`. Empty state: "Research appears here after the vendor has released a fix. Read how we approach testing." plus link.

Detail is a journal page:
```
CVE-2026-83743 · CWE-639 · CVSS 6.5        (mono line, real fields only)
Invoice Ninja: authorization bypass
Research by <name>, published through Xarmoured.   ● Medium
───────────────────────────────────────────────────────────────
Affected / Fixed in / Vendor advisory / GitHub advisory   (definition list)
Timeline                                                  (dated ordered list)
Body (72ch, Markdown, code blocks with copy button)
Related service___
```
Research pages carry links to NVD, GHSA and the vendor advisory, and a visible "Updated" date. Each write-up covers root cause, generic vulnerable pattern, how to test for it and the fix (08, new pages item 8).

## Protocol `/protocol`
Lead with the "In development, not yet available" tag in the first screen. Use the same path vocabulary: Evidence → Finding → Remediation → Retest → Measured improvement as a horizontal rail with octagon nodes, all labelled with maturity from `capabilities.ts`. No screenshots or mock dashboards until there is a real product to show.

## Assessment `/assessment`
```
Request an assessment
Tell us about the system. We reply with a proposed scope.
┌ form panel ─────────────────────────────╲   What happens next
│ Name / Work email / Company            │   1. We read it and reply, usually
│ What should we test? (web/API/Android) │      within two working days
│ Environment / Auth / Retest needed     │   2. A short scoping call
│ Anything else                          │   3. A written proposal with scope,
│ [Turnstile]                            │      dates and price
│ [Send request]                         │   We never share your details.
└─────────────────────────────────────────┘
```
"What happens next" is a real sequence, so it is numbered. Confirm the reply time with the team before publishing it.

## Sample report `/sample-report`
A page, not just a PDF link: the report's structure as a contents list, two complete `FindingCard`s, then the PDF download with its file size.

## FAQ `/faq`
The question list as `h2`s with direct answers, grouped by Scope, Process, Report and retest, and Commercial. Today the page has no answers (08, S3). Ends with the CTA band.

## About `/about`
Founder-led story told plainly: who, why, what is available, what is in development (from `capabilities.ts` `direction`). No team grid unless there are real people to show.

## 404
On the black ground: the octagon, "This page doesn't exist." and three links: Services, Research, Request an assessment. It must return HTTP 404 (v1 fixed this in the proxy; keep it).

## Navigation summary
- Primary: Services (menu), Research, Approach, Protocol, Company.
- Header action: Request an assessment.
- Footer only: Industries (Solutions), Partners, Resources, Pricing, How we work, Deliverables, FAQ, Careers, Contact, Responsible disclosure, security.txt, Privacy, Terms.
- Keep CMS-driven header links (`navigation` records with `placement = header`) as an override, as v1 does.
