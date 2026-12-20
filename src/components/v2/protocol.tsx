// v2 Protocol page (docs/v2/03-pages.md, Protocol). Protocol is not for sale, so the first screen
// leads with its "In development, not yet available" tag, every claim carries a maturity label from
// src/lib/capabilities.ts, and every screenshot is the real build on labelled demo data. "Discuss Protocol" is a
// link, not a button: "Request an assessment" is the only name for the primary action.
import { Markdown } from '@/components/markdown';
import {
  designGoals,
  evidenceLifecycle,
  maturityDefinitions,
  protocolComponents,
  validationLoop,
  validationQuestions,
  type Maturity,
} from '@/lib/capabilities';
import type { ReactNode } from 'react';
import { CtaBand } from './cta-band';
import { overviewShot, SHOT_CAPTION } from './protocol-shots';
import { ProtocolTour } from './protocol-tour';
import { SectionHead } from './section-head';
import { Shot } from './shot';
import { Tag } from './tag';
import { TextLink } from './text-link';

const MATURITIES: Maturity[] = ['available', 'development', 'planned'];

const RELATION: [string, string][] = [
  ['Services provide practice.', 'Real assessments show where security work actually breaks down.'],
  ['Research produces technique.', 'Published findings develop new knowledge and methods.'],
  [
    'Protocol productizes workflow.',
    'Repeatable steps become technology rather than spreadsheets.',
  ],
  [
    'Engagements validate the product.',
    'Customer work tests the platform, and the platform improves delivery.',
  ],
];

const NOT_PROTOCOL = [
  'Not a SIEM or an EDR. The intent is to work with existing tools, not replace them.',
  'Not a vulnerability scanner.',
  'Not a managed service or a monitoring operation.',
  'Not available, with no public pricing, release or early-access program.',
  'Not accepting users, and not ready for integrations: no APIs or integrations are published.',
];

function Section({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="v2-block v2-tight" aria-labelledby={id}>
      <div className="v2-wrap">
        <SectionHead id={id} title={title}>
          {lead}
        </SectionHead>
        {children}
      </div>
    </section>
  );
}

export function ProtocolV2({
  extra,
  salesEmail,
  breadcrumbs,
}: {
  /** Optional CMS Markdown from the `protocol` page record. */
  extra?: string;
  salesEmail?: string;
  breadcrumbs: ReactNode;
}) {
  return (
    <div className="v2-page v2-protocol-page">
      <section className="v2-block v2-page-top" aria-labelledby="protocol-title">
        <div className="v2-wrap">
          {breadcrumbs}
          <Tag maturity="development" />
          <h1 id="protocol-title">
            From finding vulnerabilities to proving security improvements.
          </h1>
          <p className="v2-lead-page">
            Protocol is the security engineering platform Xarmoured is developing to connect
            offensive assessments, defensive validation and security intelligence.
          </p>
          <p className="v2-notice" role="note">
            No Protocol capability is available today. It has no public release, pricing or launch
            date, and Xarmoured is not accepting users, early-access requests or integrations.
          </p>
          <p className="v2-link-row">
            <TextLink href="/assessment?topic=protocol" standalone>
              Discuss Protocol
            </TextLink>
            <TextLink href="/methodology" standalone>
              See how we work today
            </TextLink>
          </p>
          <Shot image={overviewShot} caption={SHOT_CAPTION} className="v2-shot-spaced" eager />
        </div>
      </section>

      <Section
        id="tour-title"
        title="Inside the build."
        lead="One engagement, from the first route mapped to a fix that was tested again. Select a screen to enlarge it."
      >
        <ProtocolTour />
      </Section>

      <Section
        id="lineage-title"
        title="Evidence, finding, remediation, retest, measured improvement."
        lead="The lifecycle Protocol is designed around, and the way every Xarmoured engagement is already structured. Labels show each step's status as part of Protocol."
      >
        <ol className="v2-lineage">
          {evidenceLifecycle.map((s, i) => (
            <li key={s.step} className={s.maturity === 'planned' ? 'is-planned' : undefined}>
              <span className="v2-lineage-node" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{s.step}</h3>
              <p>{s.text}</p>
              <Tag maturity={s.maturity} />
            </li>
          ))}
        </ol>
      </Section>

      <Section
        id="problem-title"
        title="A finding is not an improvement."
        lead="Findings end up scattered across reports, spreadsheets and tickets. It becomes hard to show what was tested, what changed and whether the fix held, so the same weakness is found, patched and forgotten without anyone measuring the result."
      />

      <Section
        id="goals-title"
        title="One record, from first evidence to verified fix."
        lead="The design principles of the platform, not a feature list. Feature status is in the architecture below."
      >
        <dl className="v2-pairs">
          {designGoals.map(([t, p]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{p}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section
        id="architecture-title"
        title="Four components, one shared foundation."
        lead="Labels show what we are prepared to claim today. Nothing on this page is available to use."
      >
        <dl className="v2-maturity-key">
          {MATURITIES.map((m) => (
            <div key={m}>
              <dt>
                <Tag maturity={m} />
              </dt>
              <dd>{maturityDefinitions[m]}</dd>
            </div>
          ))}
        </dl>
        <ul className="v2-components">
          {protocolComponents.map((c) => (
            <li key={c.name}>
              <Tag maturity={c.maturity} />
              <h3>{c.name}</h3>
              <p className="v2-component-role">{c.role}</p>
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="loop-title"
        title="Connecting offensive testing with defensive validation."
        lead="The longer ambition is to carry the same evidence across the boundary between attack and defense. This is a direction, not a feature: none of this loop is built or available."
      >
        <div className="v2-loop">
          <Tag maturity="planned" />
          <ol>
            {validationLoop.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <ul className="v2-questions">
            {validationQuestions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="relation-title" title="Xarmoured is the company. Protocol is its platform.">
        <dl className="v2-pairs">
          {RELATION.map(([t, p]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{p}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="not-title" title="What Protocol is not.">
        <ul className="v2-not-list">
          {NOT_PROTOCOL.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Section>

      <Section
        id="who-title"
        title="Teams that need a durable record of security work."
        lead="Over time: penetration testing teams and consultancies, product security teams, and security providers that want evidence to outlast a single report. If you work on this problem, we would like to talk. A conversation, not a sign-up: no early access or pre-orders."
      >
        <p className="v2-link-row">
          <TextLink href="/assessment?topic=protocol" standalone>
            Discuss Protocol
          </TextLink>
        </p>
        {extra && (
          <div className="v2-prose v2-protocol-extra">
            <Markdown>{extra}</Markdown>
          </div>
        )}
      </Section>
      <CtaBand salesEmail={salesEmail} />
    </div>
  );
}
