# 01 · Design direction

## Concept: the path, the boundary, the stop

Xarmoured's work has one shape. An attacker's path enters a system, crosses a trust boundary it should not cross, and gets stopped by a control. Then the same path is retested to prove it stays stopped.

The logo already contains the last step: an octagon, the shape of a stop sign, with an orange X. v2 makes that the visual system.

| Element | Meaning | Visual |
|---|---|---|
| The path | What an attacker can reach | Signal orange line, 2.5 px, square elbows |
| The boundary | What the system trusts | Cyan dashed line, 1 px |
| The stop | The control that closes the path | The logo octagon |
| The retest | Evidence the fix holds | Cyan line that ends at the octagon |

Everything else on the page is quiet so those four things carry the identity.

## What v1 does that v2 drops

Found by reading `src/app/(public)/page.tsx`, `src/components/*` and the live homepage.

| v1 | Problem | v2 |
|---|---|---|
| Accent `#F47A45` | Doesn't match the logo. `public/logo.png` samples at `#FC5B02` | Use the logo orange, `#FC5B02` |
| `Brand` in `ui.tsx` draws a different, angular X with no octagon | The logo and the header mark are two different brands | One mark: the octagon logo as inline SVG |
| Numbered eyebrows on every section (`01 / SERVICES`, `02 / HOW WE WORK`…) | Numbers mean sequence. Services, Protocol and Research are not steps | Number only the real sequence (the 7-step engagement and the 5-stage hero) |
| All-caps tracked labels everywhere, many in mono | Reads as template chrome; mono loses meaning when it's on everything | Sentence case. Mono only for literal technical strings: CVE IDs, endpoints, versions |
| Slogans stacked in the hero: "FIND / UNDERSTAND / FIX / VERIFY", "ASSUMPTION → EVIDENCE → CONFIDENCE", "Look closer. Go deeper.", then the same four words again above the final CTA | Four taglines compete with the headline and say the same thing | One headline. The diagram says the rest |
| Proof strip of four claims right under the hero | Repeats the process section | Removed. One factual line: what is available now |
| `↗` or `→` appended to most links and buttons | Arrow on everything means arrow on nothing | Links are underlined text. Buttons are shaped. No trailing arrows |
| Two names for one action: "Talk to an Engineer" (header) and "Request an assessment" (hero, CTA) | Visitors can't tell if these are different things | One name everywhere: **Request an assessment** |
| Seven top-level nav items, including Partners and Solutions | Partners has no program behind it (per its own page); crowding hides Services | Five items: Services, Research, Approach, Protocol, Company. Others move to the footer |
| Hero diagram dwells about 11.6 s before it finishes (`DWELL` in `attack-diagram.tsx`) | Most visitors scroll before the payoff | The full sequence finishes in 3.2 s |
| Light theme background `#F5F3EE` (warm cream) | Drifts from the logo's black and white, and reads like a generic editorial template | Cool paper `#F3F5F6` |
| Service cards with icons | Icon-per-card grid is the default SaaS pattern, and the icons add nothing | An index list: name, what's tested, link |

## Color

Contrast ratios were computed with the WCAG 2.x formula. Text pairs meet 4.5:1, large text and UI parts meet 3:1.

### Dark (flagship)

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--ground` | `#000000` | Hero, final CTA, footer. The logo's field | |
| `--surface` | `#101316` | Page background | |
| `--raised` | `#181D22` | Panels, the process band | |
| `--rule` | `#2A3138` | Decorative hairlines only | 1.4:1 (decorative) |
| `--control` | `#5C6670` | Input and control borders | 3.2:1 on surface |
| `--ink` | `#F2F4F5` | Text. The logo's white rim | 16.9:1 on surface |
| `--ink-2` | `#9AA4AE` | Secondary text | 7.4:1 on surface |
| `--signal` | `#FC5B02` | The path, primary buttons, CVE IDs | 5.9:1 on surface, 6.6:1 on ground |
| `--on-signal` | `#000000` | Text on orange buttons | 6.6:1 |
| `--verify` | `#55C8C3` | Boundary, retest, "Available now", focus ring | 9.3:1 on surface |
| `--risk` | `#F06F73` | Real severity and failures only | 6.4:1 |
| `--warn` | `#E4B567` | Medium severity, "In development" | |

### Light

| Token | Hex | Notes |
|---|---|---|
| `--surface` | `#F3F5F6` | Cool paper, not cream |
| `--raised` | `#FFFFFF` | |
| `--rule` | `#D5DADE` | |
| `--control` | `#7A848E` | 3.5:1 on surface |
| `--ink` | `#101316` | 17.0:1 |
| `--ink-2` | `#535D67` | 6.1:1 |
| `--signal` | `#FC5B02` | Buttons and the path only. It is 2.9:1 on paper, so never use it for text |
| `--signal-text` | `#B33F00` | Orange text in light mode, 5.3:1 |
| `--verify` | `#0E6B66` | 5.8:1 |
| `--risk` | `#B3262F` | 5.9:1 |
| `--warn` | `#70500F` | Carried from v1 |

The hero, final CTA and footer stay on `--ground` in both themes. The black band is the brand, and it keeps the path diagram identical in both modes. Light mode changes the reading surfaces between them.

### Color rules

- Orange means **the attacker's path or the one action we want you to take**. Nothing else is orange: no decorative glows, gradients or orange headings.
- Cyan means **verified or available**. Focus rings are cyan because focus is "you are here".
- Red appears only on real risk: severity, failed boundary, form errors.
- No gradients except the two-color process rail (orange steps then cyan steps), where the change of color carries meaning.

## Type

**Fira Sans** for everything readable. **IBM Plex Mono** (already packaged) for literal technical strings only.

Why Fira Sans: it was commissioned by Mozilla as the system face for Firefox OS, so it was drawn for screens and small sizes; it stays clear at 13 px, it has tabular figures for versions and dates, and its ExtraBold has a dense, stamped quality that matches signage and the octagon. It is also much less common than Inter, which v1 uses and which is the default choice on a large share of SaaS and security sites. Licensed under the SIL OFL, self-hosted with `@fontsource/fira-sans`.

| Role | Face | Weight | Size | Line-height | Tracking |
|---|---|---|---|---|---|
| Display (H1) | Fira Sans | 800 | `clamp(2.5rem, 1.5rem + 3.4vw, 4.5rem)` | 1.02 | −0.025em |
| H2 | Fira Sans | 800 | `clamp(2rem, 1.45rem + 2.2vw, 3.25rem)` | 1.02 | −0.025em |
| H3 | Fira Sans | 800 | 1.375rem (22 px) | 1.15 | −0.015em |
| Lead | Fira Sans | 400 | `clamp(1.125rem, 1.05rem + .3vw, 1.3125rem)` | 1.55 | 0 |
| Body | Fira Sans | 400 | 1rem (16 px) | 1.6 | 0 |
| UI / buttons / nav | Fira Sans | 600 | 0.9375rem (15 px) | 1 | 0 |
| Small | Fira Sans | 400 | 0.875rem (14 px) | 1.5 | 0 |
| Meta | Fira Sans | 600 | 0.8125rem (13 px) | 1.4 | 0 |
| Technical literal | IBM Plex Mono | 400 | 0.8125–0.875rem | 1.4 | 0 |

Rules:

- Three Fira weights only: 400, 600, 800. Latin subset. The prototype's latin-subset WOFF files are 24–25 KB each; WOFF2 will be smaller.
- Two-tone headlines carry structure, not decoration: in the hero, the first sentence is ink and the second is steel (`--ink-2`). The two sentences are the two halves of the work. Do not apply this to single words.
- Reading measure 46–72ch. Headings have a `max-width` in `ch` so they break on meaning, plus `text-wrap: balance`.
- Sentence case everywhere, including tags and buttons. No tracked-out uppercase labels.

## Space and layout

- Spacing scale (px): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Content width 1240 px, gutters `clamp(20px, 4vw, 48px)`.
- Sections: 128 px vertical padding on desktop, 64 px under 1040 px.
- Section heads are a two-column split: heading left, the one sentence that matters right. Under 1040 px they stack.
- Everything is left-aligned. Nothing is centred except icons inside controls.
- Lists over grids: services, research and resources are index rows separated by hairlines, scannable like a table of contents.

## Shape: the octagon language

There is no border-radius in v2. Corners are either square or cut at 45°.

| Token | Value | Used on |
|---|---|---|
| `--cut` | 10 px | Full octagon: buttons, step nodes |
| `--cut-lg` | 22 px | Single top-right corner cut: panels (the finding card, Protocol band, forms) |
| Mini octagon | 10 × 10 px | State markers in tags: filled cyan = available, outlined amber = in development, filled amber = medium severity |

Implementation rule: **never put `clip-path` on a focusable element.** It clips the focus outline. Paint the shape on `::before` (and `::after` for a 1 px border) and keep the element itself rectangular. See `.btn` and `.panel` in the prototype. Where `corner-shape: bevel` is supported, it can replace the pseudo-elements later; check browser support before relying on it.

No shadows except the translucent sticky header. No glows, no glassmorphism cards, no noise textures.

## Principles

1. **Show the work, not adjectives.** A finding with its reproduction steps beats any claim about rigour.
2. **One loud thing per screen.** On the homepage that is the hero path. Everything after it is calm.
3. **Structure only when it is information.** Numbers mean order. Mono means a literal string. Orange means the path or the action.
4. **Honest by construction.** Maturity tags, illustrative labels and researcher credit are part of the components, not afterthoughts.
5. **Fast is a design property.** If a visual needs a library, it has to earn its kilobytes. Most don't.
