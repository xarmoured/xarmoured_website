// v2 Protocol page (docs/v2/03-pages.md, Protocol). Protocol is not for sale, so the first screen
// leads with its "In development, not yet available" tag, every claim carries a maturity label from
// src/lib/capabilities.ts, and there are no screenshots or mock dashboards. "Discuss Protocol" is a
// link, not a button: "Request an assessment" is the only name for the primary action.
import { Markdown } from '@/components/markdown';
import {
  designGoals,
  evidenceLifecycle,
  maturityDefinitions,
  protocolBuilt,
  protocolComponents,
  validationLoop,
  validationQuestions,
  type Maturity,
} from '@/lib/capabilities';
import type { ReactNode } from 'react';
import { CtaBand } from './cta-band';
import { SectionHead } from './section-head';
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
  'Not a SIEM or an EDR. It records and validates detections; it works with those tools, never replacing them.',
  'Not a vulnerability scanner. People test; Protocol keeps the record.',
  'Not an AI that decides. AI only drafts from a finding’s own records, cites its sources, and a person approves.',
  'Not a managed service or a monitoring operation.',
  'Not publicly available yet, with no public pricing, release date or early-access program.',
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
            Protocol is the security engineering platform Xarmoured is building to connect offensive
            assessments, defensive validation and security intelligence on one provable record. A
            vulnerability is not fixed because a ticket was closed; it is fixed when a retest proves
            it.
          </p>
          <p className="v2-notice" role="note">
            Protocol is built and used inside Xarmoured, but it is not available to other teams yet.
            It has no public release, pricing or launch date, and Xarmoured is not accepting users
            or early-access requests.
          </p>
          <p className="v2-link-row">
            <TextLink href="/assessment?topic=protocol" standalone>
              Discuss Protocol
            </TextLink>
            <TextLink href="/methodology" standalone>
              See how we work today
            </TextLink>
          </p>
        </div>
      </section>

      <Section
        id="lineage-title"
        title="Evidence, finding, remediation, retest, measured improvement."
        lead="The lifecycle Protocol is built around, and the way every Xarmoured engagement is already structured. Labels show each step's status as part of Protocol."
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
        id="built-title"
        title="Inside Protocol today."
        lead="What the platform already does, checked against the product itself. Built and in use internally; not yet available to other teams."
      >
        <div className="v2-built">
          {protocolBuilt.map((g) => (
            <div key={g.group}>
              <h3>{g.group}</h3>
              <ul>
                {g.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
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
        lead="All four components are built on one shared record, so a finding, the detection that should catch it and the threat behind it stay linked. Nothing on this page is available to use yet."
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
        lead="The same evidence carries across the boundary between attack and defense: an attack step becomes a detection validation, and a fixed finding is checked again later to prove it stayed fixed. The loop is built in Protocol, not yet available."
      >
        <div className="v2-loop">
          <Tag maturity="development" />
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
