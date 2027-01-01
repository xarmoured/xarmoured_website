# Privacy and legal duties

A working note for the team, not legal advice. Have a lawyer check the policies.

| Duty | How it is handled |
|---|---|
| Policies | `/privacy`, `/cookies`, `/terms`, `/refunds` come from `src/lib/policies.ts`, because they describe what the code does. The old CMS pages "privacy" and "terms" are no longer shown. Change the date when the text changes. |
| Business details | Admin > Settings: registered name, registration number, address, phone, privacy contact. Empty ones are left out, never invented. |
| Consent on forms | Both forms have an unticked box. The server refuses a form without it and saves the wording, version and time. Staff edits cannot change that record. |
| Only needed data | Phone, role, experience and the technical scope questions were removed. Ask those on the scoping call. |
| Statistics | Our own page counter, plus Google Analytics and Microsoft Clarity when `NEXT_PUBLIC_GA_ID` / `NEXT_PUBLIC_CLARITY_ID` are set. The banner and policies then name them, and visitors are asked again. Nothing is sent before Accept, and the server checks the choice again. Reject looks the same as Accept. |
| Third parties | Vercel, Supabase, Resend, Cloudflare Turnstile (form pages only, for security) YouTube (only after play, with a notice), and Google Analytics and Microsoft Clarity (only when switched on, and only after Accept). Anything else is blocked by the content security policy. Add a new one to the privacy policy first. |
| Keeping data | Leads and applications are erased after 12 months, except won and hired. It runs after a form is sent and when the dashboard opens. |
| Erasure requests | Open the lead or application, then "Erase personal data". It removes the record, notes, email log and resume. Answer within 30 days. Backups and the mailbox need a manual check. |
| Claims | No invented clients, reviews, certificates or numbers. Quotes need the client's written permission. |

If personal data leaks: tell the affected people and the Data Protection Board without delay, and send the Board a detailed report within 72 hours. Also check CERT-In's 6-hour reporting rule.

The main duties of the Digital Personal Data Protection Act, 2023 and its 2025 Rules start on 13 May 2027.

Release order: run `supabase/migrations/009_privacy.sql` before deploying the code.
