// v2 FindingCard (docs/v2/02-components.md): one complete illustrative finding in the sample
// report's format, labelled as such. It shows the deliverable instead of claiming rigour. Every
// scenario here is a well-documented class, not a real client finding.
import type { ReactNode } from 'react';
import { Panel } from './panel';
import { Tag, type Severity } from './tag';

export type Finding = {
  title: string;
  severity: Severity;
  affected: string;
  conditions: ReactNode;
  reproduce: string[];
  fix: ReactNode;
  retest: string;
};

/** Cross-tenant object access (broken object-level authorization, OWASP API1:2023). */
export const INVOICE_IDOR: Finding = {
  title: 'Invoice records readable across tenants by changing the ID',
  severity: 'medium',
  affected: 'GET /api/v1/invoices/{id}',
  conditions: 'Any authenticated user in any tenant.',
  reproduce: [
    'Sign in as a user in tenant A.',
    'Request an invoice ID that belongs to tenant B.',
    'The full record is returned.',
  ],
  fix: 'Check the invoice’s tenant against the session on the server, for every related operation.',
  retest: 'Original request now returns 404. Closed.',
};

/** Reusable password reset token (OWASP ASVS V2.5, credential recovery). */
export const RESET_TOKEN_REUSE: Finding = {
  title: 'Password reset link still works after it has been used',
  severity: 'high',
  affected: 'POST /api/v1/auth/reset',
  conditions:
    'Anyone holding a reset link that was already used, for example from a forwarded email.',
  reproduce: [
    'Request a password reset and complete it.',
    'Open the same reset link again.',
    'Set a new password. The request succeeds and the account changes hands.',
  ],
  fix: 'Invalidate the token on first use, expire it after a short window, and end existing sessions when the password changes.',
  retest: 'The used link now returns 410 Gone. Closed.',
};

export function FindingCard({
  id = 'finding',
  finding = INVOICE_IDOR,
}: {
  id?: string;
  finding?: Finding;
}) {
  const f = finding;
  return (
    <Panel as="article" className="v2-finding" labelledBy={`${id}-title`}>
      <div className="v2-finding-top">
        <span>Illustrative finding, sample report format</span>
        <Tag severity={f.severity} />
      </div>
      <h3 id={`${id}-title`}>{f.title}</h3>
      <dl>
        <dt>Affected</dt>
        <dd>
          <code>{f.affected}</code>
        </dd>
        <dt>Conditions</dt>
        <dd>{f.conditions}</dd>
        <dt>Reproduce</dt>
        <dd>
          <ol>
            {f.reproduce.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </dd>
        <dt>Fix</dt>
        <dd>{f.fix}</dd>
        <dt>Retest</dt>
        <dd className="v2-finding-result">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.25" />
          </svg>
          {f.retest}
        </dd>
      </dl>
    </Panel>
  );
}
