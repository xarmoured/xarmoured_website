// Public form validation, shared by the client forms and /api/submit. Kept apart from modules.ts
// so the assessment and application pages do not ship the admin module and role configuration.
import { z } from 'zod';

export function safeUrl(value: string, internal = true) {
  if (internal && /^\/(?!\/)[^\\\s]*$/.test(value)) return true;
  try {
    const u = new URL(value);
    return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password;
  } catch {
    return false;
  }
}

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
  role: z.string().max(120).optional(),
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
  authenticated: z.enum(['', 'Yes', 'No', 'Unsure']).optional(),
  environment_type: z.enum(['', 'Production', 'Staging', 'Both', 'Unsure']).optional(),
  retest: z.enum(['', 'Yes', 'No', 'Discuss during scoping']).optional(),
  website: z
    .string()
    .max(500)
    .refine((v) => !v || safeUrl(v, false), 'Use an absolute web URL.')
    .optional(),
  environment: z.string().max(3000).optional(),
  timeline: z.string().max(200).optional(),
  compliance: z.string().max(500).optional(),
  application_count: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce.number().int().min(1).max(10000).optional()
  ),
  roles: z.string().max(1000).optional(),
  message: z.string().max(5000).optional(),
});
export const applicationSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    email: z.email(),
    phone: z.string().max(60).optional(),
    job_id: z.string().max(100),
    linkedin: z.string().max(500).optional(),
    github: z.string().max(500).optional(),
    portfolio: z.string().max(500).optional(),
    experience: z.string().max(200).optional(),
    introduction: z.string().trim().min(20).max(6000),
    why: z.string().max(4000).optional(),
    research: z.string().max(4000).optional(),
  })
  .refine((v) => [v.linkedin, v.github, v.portfolio].every((x) => !x || safeUrl(x, false)), {
    message: 'Profile links must use https or http.',
  });
