/**
 * Capability and maturity registry.
 *
 * Every maturity label shown on the public site comes from here so pages cannot
 * drift apart. A capability may only be marked 'available' when it is genuinely
 * delivered today. Protocol items stay 'development' or 'planned' until the
 * Protocol repository itself has been inspected and the feature verified.
 */
export type Maturity = 'available' | 'development' | 'planned';

export const maturityLabel: Record<Maturity, string> = {
  available: 'AVAILABLE NOW',
  development: 'IN DEVELOPMENT',
  planned: 'PLANNED',
};

/** v2 tag text: sentence case, and explicit that development work is not for sale yet. */
export const maturityTagLabel: Record<Maturity, string> = {
  available: 'Available now',
  development: 'In development, not yet available',
  planned: 'Planned',
};

/** What Xarmoured delivers as a service today. */
export const offensiveServices: Maturity = 'available';

/** The four commercial services available now. Used as a fallback when the CMS has none published. */
export const currentServices: { title: string; text: string }[] = [
  {
    title: 'Web Application Penetration Testing',
    text: 'Manual testing of authentication, authorization and business logic, with exploitability proven by evidence.',
  },
  {
    title: 'API Security Testing',
    text: 'Authorization, tenant isolation and workflow abuse tested across your API surface.',
  },
  {
    title: 'Android Mobile Security Testing',
    text: 'Analysis of the app, its local data storage and its communication with the backend.',
  },
  {
    title: 'Retesting and Remediation Validation',
    text: 'The original attack path repeated against your fix, with a recorded result.',
  },
];

/** Company direction, shown on About and the Services index. */
export const direction: { title: string; text: string; maturity: Maturity; href?: string }[] = [
  {
    title: 'Offensive security',
    text: 'Manual web application, API and Android testing, with retesting to verify fixes.',
    maturity: 'available',
    href: '/services',
  },
  {
    title: 'Defensive engineering',
    text: 'Detection validation and threat hunting, built on what offensive work reveals.',
    maturity: 'development',
  },
  {
    title: 'Protocol',
    text: 'Our security engineering platform for evidence, findings lifecycle and retest verification.',
    maturity: 'development',
    href: '/protocol',
  },
  {
    title: 'Continuous validation',
    text: 'Recurring validation of security improvements over time.',
    maturity: 'planned',
  },
];

/**
 * Protocol's four components. Statuses checked against the Protocol repository (v1.167, Dec 2026):
 * all four are built and in use internally, but Protocol has no public release, so none is
 * 'available'. Move a component to 'available' only when customers can actually use it.
 */
export const protocolComponents: {
  name: string;
  role: string;
  text: string;
  maturity: Maturity;
}[] = [
  {
    name: 'Protocol Core',
    role: 'The shared foundation',
    text: 'Organizations and tenant boundaries, role-based access, two-factor sign-in, shared assets, evidence storage with SHA-256 fingerprints, audit logs, notifications, GitHub and Jira ticketing, and a read-only API with scoped keys.',
    maturity: 'development',
  },
  {
    name: 'Protocol Attack',
    role: 'Evidence-led offensive assessment',
    text: 'Engagements, scope and attack surface (OpenAPI, Postman and HAR import), methodology coverage, findings with CWE and CVSS, evidence, attack paths and finding chains, retests and executive, technical and management reports.',
    maturity: 'development',
  },
  {
    name: 'Protocol Defend',
    role: 'Defensive validation and hunting',
    text: 'A detection rule library with Sigma import and versioned rules, validations recorded against real attack steps, MITRE ATT&CK coverage, hunts and investigations. It works alongside a SIEM or EDR, never replacing one.',
    maturity: 'development',
  },
  {
    name: 'Protocol Intelligence',
    role: 'Research and threat context',
    text: 'The MITRE ATT&CK catalog, CVE and CISA KEV intelligence linked to findings, and research notes on techniques, vulnerabilities and detection rules.',
    maturity: 'development',
  },
];

/** What is built inside Protocol today, grouped by the stage of the loop it serves. */
export const protocolBuilt: { group: string; items: string[] }[] = [
  {
    group: 'Assess',
    items: [
      'Engagements with scope, team, test plan and status in one place',
      'Attack surface from OpenAPI, Postman and HAR imports',
      'Methodology coverage for OWASP WSTG, API Top 10 and MASVS, with visible gaps',
      'Structured findings with CWE, CVSS v3.1, owners and due dates',
    ],
  },
  {
    group: 'Prove',
    items: [
      'Evidence linked to each finding and fingerprinted with SHA-256',
      'An evidence lineage on every finding, from capture to retest proof',
      'Attack paths, finding chains and exposure of critical assets',
      'Reports for executives, engineers and management, built from the same records',
    ],
  },
  {
    group: 'Fix and retest',
    items: [
      'Remediation plans tracked to the root cause',
      'Developer and client portals with access kept to what each should see',
      'GitHub and Jira tickets; a closed ticket queues a retest, never a "verified"',
      'Retests that record resolved, partially resolved or still open',
    ],
  },
  {
    group: 'Defend and improve',
    items: [
      'Detection rules validated against the attacks that were actually run',
      'ATT&CK coverage computed from validations, not from rules on paper',
      'Scheduled revalidation and drift when a fixed issue comes back',
      'Improvement metrics: verified-fix rate, time to verified fix, regressions',
    ],
  },
];

/** What each label means on this site. No Protocol capability is currently AVAILABLE NOW. */
export const maturityDefinitions: Record<Maturity, string> = {
  available: 'Usable today. No part of Protocol is listed here.',
  development: 'Built or being built. Not yet available to use.',
  planned: 'Intended direction. Not yet being built.',
};

/**
 * Protocol's evidence lineage: the spine of the product idea. `maturity` is the step's status as a
 * Protocol capability (not as engagement practice, which every engagement already follows): the
 * all five are built in Protocol (the last as its Improvement metrics) but not yet released.
 */
export const evidenceLifecycle: { step: string; text: string; maturity: Maturity }[] = [
  {
    step: 'Evidence',
    text: 'What was tested, what was observed, and the proof that it happened.',
    maturity: 'development',
  },
  {
    step: 'Finding',
    text: 'A validated issue with scope, severity, impact and reproduction.',
    maturity: 'development',
  },
  {
    step: 'Remediation',
    text: 'The fix, tracked to the underlying cause rather than a closed ticket.',
    maturity: 'development',
  },
  {
    step: 'Retest',
    text: 'The original attack path repeated against the fix.',
    maturity: 'development',
  },
  {
    step: 'Measured improvement',
    text: 'A recorded result: resolved, partially resolved or still open, rolled up into improvement over time.',
    maturity: 'development',
  },
];

/** The connected loop. Built inside Protocol; not yet available to external users. */
export const validationLoop = ['Intelligence', 'Attack', 'Defend', 'Validate', 'Improve'];

export const validationQuestions = [
  'Which threats and techniques matter?',
  'Can our systems be tested against them?',
  'Can our controls detect them?',
  'Did the improvement actually work?',
];

/** Enquiry topics added to the existing assessment form. */
export const enquiryTopics = {
  protocol: 'Discuss Protocol',
  partnership: 'Partnership or research collaboration',
} as const;

export const RESEARCH_PUBLISHER = 'published through Xarmoured';

/**
 * Attribution is shown only when a record has been explicitly verified against
 * the public advisory and names a researcher. Never infer it.
 */
export function researchAttribution(data: Record<string, any>): string | null {
  if (data?.attribution_verified !== true) return null;
  const researcher = String(data.researcher || '').trim();
  return researcher ? `Research by ${researcher}, ${RESEARCH_PUBLISHER}` : null;
}

/** Protocol's design principles, shown on the Protocol page. Principles, not features. */
export const designGoals: [string, string][] = [
  [
    'Evidence lineage',
    'Every finding traces back to the evidence behind it, and forward to its fix.',
  ],
  [
    'Assessment history',
    'What was tested, when and under what scope stays visible across engagements.',
  ],
  [
    'Findings lifecycle',
    'From discovery through validation, remediation and closure, with explicit states.',
  ],
  [
    'Remediation tracking',
    'Fixes tracked against the underlying cause, not just the status of a ticket.',
  ],
  [
    'Retest verification',
    'Each retest repeats the original path and records resolved, partially resolved or open.',
  ],
];
