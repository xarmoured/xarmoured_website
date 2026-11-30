// The sections of a Xarmoured report, in order. Shared by the v1 ReportPreview and the v2 sample
// report page, so both describe the same deliverable.
export const reportSections = [
  [
    'Executive summary',
    'A decision, backed by evidence.',
    'The assessment scope, the most consequential risks and the decisions that need attention. Written for the people accountable for the system.',
    ['Scope and limitations', 'Risk themes', 'Prioritized actions'],
  ],
  [
    'Attack surface',
    'Know what was covered.',
    'Assets, identities, environments and testing boundaries. Coverage and exclusions stay visible alongside the findings.',
    ['Tested assets', 'Roles and access', 'Coverage limitations'],
  ],
  [
    'Findings & CVSS',
    'Severity with context.',
    'Each finding connects an observed weakness to a demonstrated impact. CVSS supports the rating; the business context explains its priority.',
    ['Finding identifier', 'CVSS vector and rationale', 'Affected components'],
  ],
  [
    'Evidence & reproduction',
    'Make the behavior reproducible.',
    'A clear sequence of requests, prerequisites and observations. Sensitive values are redacted without removing the information engineers need.',
    ['Prerequisites', 'Reproduction steps', 'Redacted evidence'],
  ],
  [
    'Impact & remediation',
    'Fix the underlying weakness.',
    'Explain what the attack path permits and where the control fails. Recommend actionable changes and distinguish containment from a durable fix.',
    ['Demonstrated impact', 'Root cause', 'Engineering guidance'],
  ],
  [
    'Retest',
    'Close the loop.',
    'Record the tested version, the original reproduction attempt and the result. Partial fixes and remaining limitations are stated explicitly.',
    ['Version and date', 'Verification evidence', 'Resolved / partial / open'],
  ],
] as const;
