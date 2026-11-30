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

/** Protocol's four components. Statuses are deliberately conservative. */
export const protocolComponents: {
  name: string;
  role: string;
  text: string;
  maturity: Maturity;
}[] = [
  {
    name: 'Protocol Core',
    role: 'The shared foundation',
    text: 'Being designed to provide organization and tenant boundaries, role-based access, shared assets, evidence storage, audit logs, APIs, integrations and notifications. None of these is offered to external users.',
    maturity: 'development',
  },
  {
    name: 'Protocol Attack',
    role: 'Evidence-led offensive assessment',
    text: 'Being built around engagement and asset management, findings with CWE and CVSS mapping, evidence, reporting and retesting. Planned for later: controlled attack scenarios and adversary emulation, which are not being built yet.',
    maturity: 'development',
  },
  {
    name: 'Protocol Defend',
    role: 'Defensive validation and hunting',
    text: 'Intended to cover security telemetry, SIEM and EDR integrations, detection rule management, hunt libraries and investigation workflows, mapped to MITRE ATT&CK. Not a SIEM or EDR, and no integrations exist.',
    maturity: 'planned',
  },
  {
    name: 'Protocol Intelligence',
    role: 'Research and threat context',
    text: 'Intended to link CVE and advisory intelligence, attack techniques and threat research to attack scenarios and detections. Not started as a product.',
    maturity: 'planned',
  },
];

/** What each label means on this site. No Protocol capability is currently AVAILABLE NOW. */
export const maturityDefinitions: Record<Maturity, string> = {
  available: 'Usable today. No part of Protocol is listed here.',
  development: 'Being built. Not available to use.',
  planned: 'Intended direction. Not yet being built.',
};

/** Protocol's evidence lineage: the spine of the product idea. */
export const evidenceLifecycle: { step: string; text: string }[] = [
  { step: 'Evidence', text: 'What was tested, what was observed, and the proof that it happened.' },
  { step: 'Finding', text: 'A validated issue with scope, severity, impact and reproduction.' },
  {
    step: 'Remediation',
    text: 'The fix, tracked to the underlying cause rather than a closed ticket.',
  },
  { step: 'Retest', text: 'The original attack path repeated against the fix.' },
  {
    step: 'Measured improvement',
    text: 'A recorded result: resolved, partially resolved or still open.',
  },
];

/** The longer-term connected loop. Planned, not implemented. */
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
