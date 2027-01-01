// Public form validation, shared by the client forms and /api/submit. Kept apart from modules.ts
// so the assessment and application pages do not ship the admin module and role configuration.
import { z } from 'zod';
import { CONSENT_ERROR } from './consent';

export function safeUrl(value: string, internal = true) {
  if (internal && /^\/(?!\/)[^\\\s]*$/.test(value)) return true;
  try {
    const u = new URL(value);
    return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password;
  } catch {
    return false;
  }
}

/** An unticked box sends nothing (FormData) or false (the browser form). */
const consent = z.preprocess(
  (v) => v === 'yes' || v === true,
  z.literal(true, { error: CONSENT_ERROR })
);

/** Target types a lead may name: v2's checkboxes first, then v1's select values. */
export const TARGET_TYPES_V2 = ['Web app', 'API', 'Android', 'Retest'] as const;
export const TARGET_TYPES = [
  ...TARGET_TYPES_V2,
  'Web',
  'Mobile',
  'Cloud',
  'Network',
  'Code',
  'Multiple',
  'Unsure',
] as const;
export const leadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email(),
  // Optional (docs/v2/06-ux-accessibility.md): an individual or a team without a company can ask.
  company: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
    z.string().trim().min(2).max(180).optional()
  ),
  services: z.string().trim().min(2).max(500),
  // v2 asks with checkboxes, so this arrives as a list; v1's select sends one value. Both are stored
  // as one comma-separated string, so the lead record and the admin field are unchanged.
  target_type: z.preprocess(
    (v) =>
      Array.isArray(v) ? v.filter(Boolean).join(', ') : v === false || v == null ? undefined : v,
    z
      .string()
      .max(200)
      .refine(
        (v) => !v || v.split(', ').every((x) => (TARGET_TYPES as readonly string[]).includes(x)),
        'Choose from the listed targets.'
      )
      .optional()
  ),
  website: z
    .string()
    .max(500)
    .refine((v) => !v || safeUrl(v, false), 'Use an absolute web URL.')
    .optional(),
  timeline: z.string().max(200).optional(),
  message: z.string().max(5000).optional(),
  consent,
});
export const applicationSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    email: z.email(),
    job_id: z.string().max(100),
    linkedin: z.string().max(500).optional(),
    github: z.string().max(500).optional(),
    portfolio: z.string().max(500).optional(),
    introduction: z.string().trim().min(20).max(6000),
    consent,
  })
  .refine((v) => [v.linkedin, v.github, v.portfolio].every((x) => !x || safeUrl(x, false)), {
    message: 'Profile links must use https or http.',
  });
