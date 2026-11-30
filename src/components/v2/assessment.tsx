// v2 assessment page (docs/v2/03-pages.md, Assessment). The form keeps v1's logic exactly
// (honeypot, Turnstile, Zod schema, server checks); only its presentation changes, through the
// form's `design="v2"` option and the scoped form styles in v2-pages.css. "What happens next" is a
// real sequence, so it is numbered. No reply-time promise until the team confirms one.
import type { ReactNode } from 'react';
import { SubmissionForm } from '@/components/submission-form';
import { Panel } from './panel';

type Fields = Record<string, any>;

export function AssessmentV2({
  settings,
  services,
  defaultService,
  demo,
  nonce,
  breadcrumbs,
}: {
  settings: Fields;
  services: string[];
  /** Pre-selected topic from ?topic= (Protocol or partnership enquiries). */
  defaultService: string;
  demo: boolean;
  nonce?: string;
  breadcrumbs: ReactNode;
}) {
  const general = !!defaultService;
  return (
    <div className="v2-page">
      <section className="v2-block v2-page-top" aria-labelledby="assessment-title">
        <div className="v2-wrap">
          {breadcrumbs}
          <h1 id="assessment-title">
            {general ? 'Tell us what you have in mind.' : 'Request an assessment'}
          </h1>
          <p className="v2-lead-page">
            {general
              ? 'Share who you are and what you would like to explore. A practitioner replies personally.'
              : 'Tell us about the system. We reply with a proposed scope.'}
          </p>
          <div className="v2-assessment">
            {settings.assessment_enabled === false ? (
              <Panel>
                <p>
                  Assessment requests are paused at the moment. Write to{' '}
                  {settings.sales_email ? (
                    <a className="v2-link" href={`mailto:${settings.sales_email}`}>
                      {settings.sales_email}
                    </a>
                  ) : (
                    'our team'
                  )}{' '}
                  instead.
                </p>
              </Panel>
            ) : (
              <Panel className="v2-form-panel">
                <SubmissionForm
                  type="assessment"
                  design="v2"
                  demo={demo}
                  nonce={nonce}
                  services={services}
                  defaultService={defaultService}
                />
              </Panel>
            )}
            <aside className="v2-next" aria-labelledby="next-title">
              <h2 id="next-title">What happens next</h2>
              <ol>
                <li>We read your request and reply with questions or a proposed scope.</li>
                <li>A short scoping call about the system, its users and the test window.</li>
                <li>A written proposal with scope, dates and price.</li>
              </ol>
              <p>Your request stays private. No automated sales pitch.</p>
              {settings.sales_email && (
                <p>
                  Prefer email?{' '}
                  <a className="v2-link" href={`mailto:${settings.sales_email}`}>
                    {settings.sales_email}
                  </a>
                </p>
              )}
              {settings.booking_url && (
                <p>
                  <a
                    className="v2-link v2-link-standalone"
                    href={settings.booking_url}
                    data-event="booking_click"
                    rel="noopener noreferrer"
                  >
                    Book a scoping call
                  </a>
                </p>
              )}
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
