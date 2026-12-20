# Xarmoured design v2

The design upgrade for the public site at xarmoured.tech. It makes the site look like Xarmoured and nobody else, makes it noticeably faster, and makes it findable in search engines and AI assistants, without changing what the company claims.

"v2" here means the second generation of the **public site design**. It is unrelated to the numbered SQL seeds (`xarmoured_initial_seed_v2_company_only.sql` and so on).

## Read in this order

| Doc | What it decides |
|---|---|
| [01-design-direction.md](01-design-direction.md) | The concept, what changes from v1 and why, and every token: color, type, space, shape |
| [02-components.md](02-components.md) | Component specs, the v1 → v2 mapping, and how to use 21st.dev without bloating the bundle |
| [03-pages.md](03-pages.md) | Page-by-page layouts with wireframes, desktop and mobile |
| [04-motion.md](04-motion.md) | The one orchestrated moment, interaction motion, reduced motion |
| [05-performance.md](05-performance.md) | What makes v1 slow (with file references), budgets, and the fix list |
| [06-ux-accessibility.md](06-ux-accessibility.md) | Conversion path, navigation, copy rules, forms, WCAG 2.2 AA checklist |
| [07-rollout.md](07-rollout.md) | Phased plan as PR-sized steps, acceptance criteria, risks |
| [08-seo-aeo.md](08-seo-aeo.md) | Search and AI-assistant visibility: live-site audit, blocking fixes, page map, content standard, structured data, authority, measurement |
| [tokens.css](tokens.css) | Drop-in custom properties for both themes |
| [prototype/index.html](prototype/index.html) | Static homepage reference. Open it in a browser; screenshots in `prototype/screens/` |

## The idea in one paragraph

The logo is an octagon: a stop sign with an X in it. v1 never used that. v2 builds the whole visual language from it. The attack path is orange, the trust boundary is a dashed cyan line, and the control that closes the path is the octagon itself. Every engagement Xarmoured runs ends the same way: the original path is retested and stops at the control. The homepage hero shows exactly that, once, in about three seconds. Buttons, tags and step markers share the octagon's 45° corners, so the brand is recognisable from any fragment of the page.

## What does not change

These rules come from `docs/brand-system.md` and still bind every v2 decision:

- Client quotes come only from published case studies with the client's permission (`client-quotes.tsx`). Nothing shows until one exists.
- No invented customers, logos, metrics, testimonials, certifications or partnerships. No fake terminals, hooded figures, padlocks, Matrix rain or "live" dashboards.
- Maturity labels (Available now / In development / Planned) come from `src/lib/capabilities.ts` and nowhere else.
- Research is credited to the researcher ("Research by <name>, published through Xarmoured"), never to the company.
- Diagrams are labelled as illustrative.
- Dark and light themes are both first-class. System preference first, explicit choice persists.
- Admin UI, auth, RLS, the content model and intake flows are out of scope. v2 is a public-site change.

## Targets

- **Fast:** public pages served from the cache or prerendered, ≤ 90 KB of compressed JavaScript on the homepage, LCP ≤ 1.8 s and CLS ≤ 0.05 at the 75th percentile on mobile. See [05-performance.md](05-performance.md). Baseline numbers must be measured before work starts; none are claimed here.
- **Distinct:** someone who sees one button, one tag or one diagram fragment can tell it is Xarmoured.
- **Clear:** a visitor can tell what is for sale, how it works and how to start, within one screen on mobile.
- **Accessible:** WCAG 2.2 AA in both themes, keyboard-complete, reduced motion respected.
- **Found:** one canonical host, no duplicate pages, every money page answering its buyer question directly, and valid structured data. See [08-seo-aeo.md](08-seo-aeo.md). Traffic and ranking results are measured in Search Console, not claimed.

## How these docs were produced

Written from a read-through of this repository (Next.js 16, React 19, Tailwind 4, Supabase) and the live homepage on 30 Nov 2026. The prototype was rendered in Chromium at 1440 px and 390 px in both themes with no console errors and no horizontal overflow. It is a design reference, not production code.

The SEO/AEO audit in 08 was added on 30 Nov 2026 from curl fetches of the live site and a review of `src/lib/seo.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`, `public/llms.txt` and the CMS seed data.
