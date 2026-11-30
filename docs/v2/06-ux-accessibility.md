# 06 · UX and accessibility

## Who the site is for
1. **An engineering lead or CTO at a SaaS or ecommerce company** who needs a penetration test, often before a customer security review or launch. Wants to know scope, method, deliverable, price range and how fast they can start.
2. **A security engineer** checking whether Xarmoured is competent. Reads the research and the sample finding.
3. **A candidate or collaborator.** Looks for Careers or Partners in the footer.

The homepage is built for the first, with proof for the second.

## The conversion path
```
Home ──► Service page ──► Sample finding / report ──► Request an assessment ──► Confirmation
  └────────────────────────────────────────────────────────────►┘ (header button, every page)
```
- Every page has exactly one primary action, **Request an assessment**. Same label in the header, hero, service pages and CTA band.
- The secondary path is always evidence: a finding, the sample report, research.
- `cta_used` analytics already fire for links to `/assessment`; keep that.

## Copy rules
- Sentence case, plain verbs, active voice.
- Buttons name what happens: "Request an assessment", "Send request", "Download the sample report (PDF)". The confirmation repeats the verb: "Request sent."
- Say what is and isn't offered. "Not offered: SOC, MDR, 24/7 monitoring, red teaming, infrastructure testing."
- Errors say what to fix, not that something went wrong: "Enter a work email address, like name@company.com."
- Empty states point somewhere: "Research appears here after the vendor has released a fix. Read how we approach testing."
- No slogans that repeat the headline. No "industry-leading", "cutting-edge", "robust".
- Promises (reply time, report format) are confirmed with the team before they go live.

## Navigation
- Five primary items plus the action. Services opens a panel, not a hover menu.
- Breadcrumbs on detail pages (Services / API security testing), matching the BreadcrumbList JSON-LD.
- The current page is marked with `aria-current="page"` and ink-colored text.

## Forms
- Ask only what scoping needs. Required: name, work email, what to test. Optional: company, environment, authentication, retest, notes.
- Group the target choice as checkboxes (Web app, API, Android, Retest), not a dropdown.
- Validate on submit and on blur after the first submit, never on every keystroke.
- Keep the honeypot, Turnstile, Zod validation and server-side checks exactly as they are.
- After success: say what happens next and when, and offer the sample report while they wait.

## WCAG 2.2 AA checklist

| Area | Requirement | Where it's handled |
|---|---|---|
| Contrast | Text ≥ 4.5:1, large text and UI ≥ 3:1, both themes | Token tables in 01; `--signal` is never small text in light mode |
| Focus | Visible 2 px cyan ring, never clipped | `clip-path` only on pseudo-elements |
| Focus not obscured (2.4.11) | Sticky header must not cover focused elements | `scroll-padding-top: 84px` on `html` |
| Target size (2.5.8) | Interactive targets ≥ 24 px; we use 44 px | Buttons 48 px, nav and links 44 px |
| Keyboard | Menu, services panel, stepper, filters, forms all usable with keyboard only | Native `<dialog>`, `<button>`, `<details>` |
| Escape and focus return | Menus close on Escape and return focus to their trigger | v1 behaviour, kept |
| Motion | Respect `prefers-reduced-motion`; no autoplay over 5 s | Hero finishes in about 4 s, plays once, and the stepper controls it |
| Status messages | Stage notes and form results announced politely | `aria-live="polite"` |
| Graphics | Diagrams have a title and description, and are labelled illustrative | `AttackPath` |
| Color alone | Tags and severity always include text | `Tag` |
| Headings | One H1, no skipped levels | Page templates |
| Reflow | No horizontal scroll at 320 px | Checked in the prototype at 390 px; test 320 px too |
| Language | `lang="en"` | Root layout |
| Skip link | First focusable element | Root layout, kept |

Testing: run axe in Playwright on every public route in both themes (the existing `@axe-core/playwright` setup), then a manual keyboard pass and a screen reader pass (VoiceOver on iOS, NVDA on Windows) over the homepage, one service page and the assessment form.
