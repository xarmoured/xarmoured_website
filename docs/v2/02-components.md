# 02 · Components

Every v2 public component lives in `src/components/v2/`. They are **server components by default**. A component gets `'use client'` only for the part that responds to the visitor, and that part is a small island inside a server-rendered shell.

## v1 → v2 map

| v1 (file) | v2 | Change |
|---|---|---|
| `Brand` (`ui.tsx`) | `BrandMark` | The real octagon logo as inline SVG (white rim, black field, orange X). Server component |
| `ButtonLink` (`ui.tsx`) | `Button` | Octagon shape, no trailing arrow icon. Event tracking moves to a tiny `data-event` listener in the tracker, so the button can be a server component |
| `Reveal` (`ui.tsx`, framer-motion) | — | Removed. No scroll reveals (see [04-motion.md](04-motion.md)). This removes framer-motion from the public bundle |
| `Status` (`ui.tsx`, framer-motion) | admin only | Animates opacity 1 → 1. Make it a plain span; it is admin-only anyway |
| `MaturityTag` (`protocol.tsx`) | `Tag` | Mini-octagon marker plus sentence-case text. Still driven by `capabilities.ts` |
| `PublicHeader` (`public-shell.tsx`, whole header is client) | `SiteHeader` (server) + `MenuIsland` + `ServicesMenuIsland` (client) | Keep v1's native `<dialog>` and disclosure behaviour; it is already accessible. Only the toggles hydrate |
| `ThemeControl` `<select>` in header | `ThemeSwitch` in footer | Radio group: System, Dark, Light. Theme switching is rare, so it leaves the header |
| `AttackDiagram` (`attack-diagram.tsx`) | `AttackPath` | SVG rendered on the server in its final state. A ≤ 2 KB client controller plays the sequence once and drives the stepper |
| `ProcessTimeline` (`public-experiences.tsx`, tabs) | `ProcessRail` (server) | All seven steps visible at once. Tabs hid six of the seven descriptions behind clicks |
| `AvailableServices` cards | `IndexList` | Hairline-separated rows. Same component for services, research and resources |
| `ReportPreview` | `FindingCard` | One complete illustrative finding, labelled as such |
| `PublicationList` filters | `IndexList` + `FilterBar` island | Filtering stays client-side; the list itself is server-rendered |
| `SubmissionForm`, `Turnstile` | unchanged logic, restyled | No behaviour change. Restyle fields and errors to v2 tokens |
| `PublicFooter` | `SiteFooter` (server) | Takes the items removed from primary navigation, plus `ThemeSwitch` |

## Specs

### BrandMark
Inline SVG, 30 px in the header. Wordmark "Xarmoured" in Fira Sans 800, sentence case. Link to `/` with `aria-label="Xarmoured home"`. Replace `src/app/icon.png` and `apple-icon.png` from the same source so the tab icon matches.

### Button
- One primary style: orange octagon (`--signal`), black text, 48 px tall, 15 px / 600.
- Hover: `#FF7A2E`. Active: shape scales to 0.97. Focus: 2 px cyan outline, 4 px offset, on the unclipped element.
- No secondary button. A second action is a `Link`.
- Label says what happens: "Request an assessment", "Download the sample report (PDF)", "Send request".

### Link
Text with a 1 px underline in `--control`, 6 px offset. Hover turns the underline orange. Minimum 44 px tall hit area when it stands alone.

### Tag
Mini octagon (10 px) plus 13 px / 600 text in `--ink-2`.

| Variant | Marker | Text |
|---|---|---|
| Available | Filled cyan | Available now |
| In development | Amber outline | In development, not yet available |
| Planned | Steel outline | Planned |
| Severity | Filled: risk red (high/critical), amber (medium), steel (low) | The severity word |

Color never carries the meaning alone; the text always says it.

### SiteHeader
```
[◇X] Xarmoured   Services▾  Research  Approach  Protocol  Company          [Request an assessment]
```
- Sticky, 68 px, ground color at 86% opacity with a 10 px backdrop blur. 1 px hairline below.
- Services opens a two-column panel: the published services from the CMS on the left, and "How we price and scope" and "Sample report" on the right. Click or Enter opens it, Escape closes and returns focus, and it never opens on hover alone (v1 behaviour, keep it).
- Under 1040 px: brand, the CTA as a compact button, menu button. The menu is a full-height native `<dialog>` with focus containment (v1 logic, keep it).

### AttackPath (the hero)
- Server output: complete SVG in the **final, verified state**, with `<title>` and `<desc>`. Without JavaScript, and with reduced motion, this is what everyone sees.
- Two drawings: horizontal (desktop, `viewBox 0 0 640 372`) and vertical (under 720 px, `viewBox 0 0 360 452`). The vertical one keeps labels legible at 12 px. Both reference the same title and description.
- Nodes: Internet → Identity → Application → API, then the trust boundary, then Data. Octagonal node boxes, Fira 600 label plus a Plex Mono detail (`GET /invoices/{id}`).
- The stop is the logo octagon placed on the boundary.
- Stepper below it: Discover, Trace, Validate, Fix, Verify. `aria-pressed` buttons, a polite live region for the stage note. Pressing a stage cancels autoplay.
- Caption: "Illustrative example. Not live data."

### ProcessRail
Seven steps in one row on desktop, a vertical rail on mobile. Octagonal step nodes, numbered because the order matters. The rail is orange for steps 1 to 5 and cyan for 6 and 7 (fixing and verifying). Step copy comes from `src/lib/lifecycle.ts` and the CMS `lifecycle_*` fields, as now.

### IndexList
```
Name of thing ........ one-line description ..................... View scope
─────────────────────────────────────────────────────────────────────────────
```
- Whole row is one link. On hover and focus, a 2 px orange line draws along the bottom edge (240 ms). That is the path motif at small scale.
- Research rows lead with the CVE ID in Plex Mono, in `--signal-text`, then the title, then fixed version and researcher credit, then the severity tag.
- Columns collapse to a stack under 720 px.

### FindingCard
Panel with the top-right corner cut. Header line: "Illustrative finding, sample report format" and the severity tag. Then a definition list: Affected, Conditions, Reproduce (ordered list), Fix, Retest (cyan check plus result). This is the most persuasive thing on the site because it shows the deliverable, so it appears on the homepage, on every service page and on `/sample-report`.

### Panel
Top-right corner cut at 22 px. 1 px `--rule` border drawn with `::before`/`::after`, fill `--raised`. Used for the finding, the Protocol band and the assessment form. Not used to chop lists into cards.

### Forms (assessment, contact, careers)
- Labels above fields, 14 px / 600. Fields 48 px tall, 1 px `--control` border, square corners, `--raised` fill.
- Focus: 2 px cyan outline. Error: red text below the field, linked with `aria-describedby`, and the field border turns red. Error text says what to fix ("Enter a work email address, like name@company.com").
- One submit button with the action's name: "Send request". On success, the panel is replaced by a confirmation that says what happens next and when.

### SiteFooter
Three columns: Services, Explore (Research, Resources, Industries, Partners, Pricing and scoping, How we work, Deliverables, FAQ), Company and contact (About, Careers, Contact, Responsible disclosure, security.txt, socials). Bottom row: copyright, "Based in India", Privacy, Terms, `ThemeSwitch`.

## Using 21st.dev

[21st.dev](https://21st.dev) is a community registry of React components in the shadcn format. Components are copied into the repo with `npx shadcn@latest add <url>`, and most assume Tailwind, Radix and often framer-motion. Many authors publish there, so quality and licences vary per component.

For this site, the honest position is that **native HTML already covers the hard interaction parts**. v1's header uses `<dialog>` and disclosure buttons correctly, FAQs can be `<details>`, and the stepper is about 40 lines. So 21st.dev is mainly a catalogue to study patterns, and an occasional source for a primitive.

### Good uses

| Need | Look for | Condition |
|---|---|---|
| Copy button on code blocks in research advisories | A small "copy to clipboard" button | No animation library |
| Research and resource search | A command-palette pattern (Radix or cmdk based) | Load it only when the visitor opens search |
| Toasts in the admin | Any accessible toast | Admin bundle only |
| Reference for header and menu polish | Navigation menu demos | Study the interaction and keep the native implementation |

### Do not install
Animated beams, meteors, sparkles, aurora or spotlight backgrounds, particle fields, globes, logo marquees, bento grids, 3D tilt cards, animated gradient borders, typewriter terminals, and number tickers. Each one either breaks the brand rules (fake terminals, implied metrics, decoration over evidence) or adds JavaScript to make something move that should not move.

### Checklist before merging anything from 21st.dev
1. **Licence:** the author's licence permits commercial use. Record it.
2. **Provenance:** put the source URL, author, date and licence in a comment at the top of the file.
3. **Location:** `src/components/v2/vendor/`. Never mixed into admin components.
4. **Dependencies:** list every package it adds. No framer-motion on public routes unless the motion responds to a visitor action and CSS cannot do it.
5. **Client boundary:** remove `'use client'` if nothing interactive needs it.
6. **Restyle:** remove rounded corners, shadows and gradients; use v2 tokens.
7. **Accessibility:** keyboard path, roles, focus return, and reduced motion all checked by hand plus axe.
8. **Weight:** check the route's JS before and after with the bundle analyser. Anything over 5 KB compressed on a public route needs a reason in the PR.

### Setup, if a component is adopted
Add `components.json` at the repo root with aliases pointing at `@/components/v2/vendor` and `@/lib/utils`, and the CSS path at `src/app/public.css` (or its v2 replacement). Run the install command on a branch, then apply the checklist above before committing. The 21st CLI and MCP can install components from an editor as well. Their docs say installs from the 21st registry require a membership, so check the account before planning around them.
