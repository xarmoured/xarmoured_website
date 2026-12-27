/**
 * Capability and maturity registry.
 *
 * Every maturity label shown on the public site comes from here so pages cannot
 * drift apart. A capability may only be marked 'available' when it is genuinely
 * delivered today. Protocol was checked against its repository (v2.1.45) and is
 * available as of December 2026.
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
    maturity: 'available',
    href: '/protocol',
  },
  {
    title: 'Continuous validation',
    text: 'Recurring validation of security improvements over time.',
    maturity: 'planned',
  },
];

/**
 * Protocol's four components. Checked against the Protocol repository (v2.1.45, Dec 2026): all
 * four are built and available to customers. Left out on purpose, because Protocol's own changelog
 * marks them unverified or switched off: the attack simulator, Microsoft Sentinel and Defender,
 * Splunk Enterprise Security, Security Onion, Slack and Teams.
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
    text: 'Organizations and tenant boundaries, role-based access, two-factor sign-in, single sign-on through OpenID Connect, shared assets, evidence storage with SHA-256 fingerprints, a full activity log, automation rules, GitHub and Jira ticketing, and an API with scoped keys.',
    maturity: 'available',
  },
  {
    name: 'Protocol Attack',
    role: 'Evidence-led offensive assessment',
    text: 'Engagements, scope and attack surface, methodology coverage, findings with CWE and CVSS, evidence, attack paths and finding chains, retests and reports. Emulation plans and live exercises let your team act like a known attacker.',
    maturity: 'available',
  },
  {
    name: 'Protocol Defend',
    role: 'Defensive validation and hunting',
    text: 'A detection rule library with Sigma import and versioned rules, alerts read from Elastic Security and Wazuh, validations recorded against real attack steps, MITRE ATT&CK coverage, hunts and investigations. It works alongside a SIEM or EDR, never replacing one.',
    maturity: 'available',
  },
  {
    name: 'Protocol Intelligence',
    role: 'Research and threat context',
    text: 'The MITRE ATT&CK catalog, the threat actors it tracks and how your own validations hold up against their techniques, CVE and CISA KEV intelligence linked to findings, and research notes on techniques, vulnerabilities and detection rules.',
    maturity: 'available',
  },
];

/** What Protocol does today, grouped by the stage of the loop it serves. */
export const protocolBuilt: { group: string; items: string[] }[] = [
  {
    group: 'Assess',
    items: [
      'Engagements with scope, team, test plan and status in one place',
      'Attack surface from one box: URLs, curl commands, nmap output, OpenAPI, Postman, HAR and Burp files',
      'Checklists for OWASP WSTG, API Top 10 and MASVS, networks, Active Directory, cloud and code review, with visible gaps',
      'Structured findings with CWE, CVSS v3.1, owners and due dates',
    ],
  },
  {
    group: 'Prove',
    items: [
      'Evidence linked to each finding and fingerprinted with SHA-256',
      'An evidence lineage on every finding, from capture to retest proof',
      'Attack paths, finding chains and exposure of critical assets',
      'Reports for executives, engineers and management, as PDF or Word, built from the same records',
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
    group: 'Exercise',
    items: [
      'Threat actors from MITRE ATT&CK, with the techniques they are reported to use',
      'Emulation plans imported from MITRE, drafted from a threat actor or written by your team',
      'Live exercises where attack and defense share one timeline, blind if you choose',
      'Steps limited to assets in scope and to the agreed time window',
    ],
  },
  {
    group: 'Defend',
    items: [
      'Alerts read from Elastic Security and Wazuh, suggested against each attack step',
      'Detection rules validated against the attacks that were actually run',
      'ATT&CK coverage computed from validations, not from rules on paper',
      'Hunts and investigations kept beside the rules they lead to',
    ],
  },
  {
    group: 'Improve',
    items: [
      'Scheduled revalidation and drift when a fixed issue comes back',
      'Improvement metrics: verified-fix rate, time to verified fix, regressions',
      'Automation rules that notify, assign or open a ticket, and never change a result',
    ],
  },
];

/** How a Protocol exercise runs, from choosing an attacker to a recorded result. */
export const exerciseFlow: [string, string][] = [
  [
    'Choose who to act like',
    'Start from a threat actor in MITRE ATT&CK, import one of MITRE’s published plans, or write your own steps.',
  ],
  [
    'Run it together',
    'Attack and defense work on one live timeline. In a blind exercise, defenders see the steps only when they are revealed.',
  ],
  [
    'Match the alerts',
    'Protocol suggests which alerts belong to which step, and why. A person confirms each match, which gives the time to detect.',
  ],
  [
    'Record an honest result',
    'Detected, prevented or missed. When the evidence cannot settle it, the answer is “can’t tell”, never a guess.',
  ],
];

/** What each label means on this site. */
export const maturityDefinitions: Record<Maturity, string> = {
  available: 'Usable today.',
  development: 'Being built. Not available to use.',
  planned: 'Intended direction. Not yet being built.',
};

/**
 * Protocol's evidence lineage: the spine of the product idea. `maturity` is the step's status as a
 * Protocol capability (not as engagement practice, which every engagement already follows): the
 * all five are available in Protocol (the last as its Improvement metrics).
 */
export const evidenceLifecycle: { step: string; text: string; maturity: Maturity }[] = [
  {
    step: 'Evidence',
    text: 'What was tested, what was observed, and the proof that it happened.',
    maturity: 'available',
  },
  {
    step: 'Finding',
    text: 'A validated issue with scope, severity, impact and reproduction.',
    maturity: 'available',
  },
  {
    step: 'Remediation',
    text: 'The fix, tracked to the underlying cause rather than a closed ticket.',
    maturity: 'available',
  },
  {
    step: 'Retest',
    text: 'The original attack path repeated against the fix.',
    maturity: 'available',
  },
  {
    step: 'Measured improvement',
    text: 'A recorded result: resolved, partially resolved or still open, rolled up into improvement over time.',
    maturity: 'available',
  },
];

/** The connected loop, available in Protocol. */
export const validationLoop = ['Intelligence', 'Attack', 'Defend', 'Validate', 'Improve'];

export const validationQuestions = [
  'Which threats and techniques matter?',
  'Can our systems be tested against them?',
  'Can our controls detect them?',
  'Did the improvement actually work?',
];

/** Enquiry topics added to the existing assessment form. */
export const enquiryTopics = {
  protocol: 'Get access to Protocol',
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
