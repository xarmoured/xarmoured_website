// v2 Protocol page (docs/v2/03-pages.md, Protocol). Protocol is available (checked against its
// repository, v2.1.45), so the first screen leads with the "Available now" tag; every claim carries a
// maturity label from src/lib/capabilities.ts, and every screenshot is the real product on labelled demo data.
// "Get access to Protocol" is a link, not a button: "Request an assessment" is the only name for
// the primary action.
import { Markdown } from '@/components/markdown';
import {
  designGoals,
  evidenceLifecycle,
  exerciseFlow,
  protocolBuilt,
  protocolComponents,
  validationLoop,
  validationQuestions,
} from '@/lib/capabilities';
import { youtubeId } from '@/lib/youtube';
import type { ReactNode } from 'react';
import { CtaBand } from './cta-band';
import { overviewShot, SHOT_CAPTION } from './protocol-shots';
import { ProtocolTour } from './protocol-tour';
import { SectionHead } from './section-head';
import { Shot } from './shot';
import { Tag } from './tag';
import { TextLink } from './text-link';
import { Video } from './video';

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
  'Not a SIEM or an EDR. It records and validates detections; it reads alerts from those tools and never replaces them.',
  'Not a vulnerability scanner. People test and people carry out the attack steps; Protocol keeps the record.',
  'Not an AI that decides. AI only drafts from a finding’s own records, cites its sources, and a person approves.',
  'Not a managed service or a monitoring operation.',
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
  videoUrl,
  salesEmail,
  breadcrumbs,
}: {
  /** Optional CMS Markdown from the `protocol` page record. */
  extra?: string;
  /** Optional YouTube link from the same record. Anything else shows no video. */
  videoUrl?: string;
  salesEmail?: string;
  breadcrumbs: ReactNode;
}) {
  const video = youtubeId(videoUrl);
  return (
    <div className="v2-page v2-protocol-page">
      <section className="v2-block v2-page-top" aria-labelledby="protocol-title">
        <div className="v2-wrap">
          {breadcrumbs}
          <Tag maturity="available" />
          <h1 id="protocol-title">
            From finding vulnerabilities to proving security improvements.
          </h1>
          <p className="v2-lead-page">
            Protocol is Xarmoured’s security engineering platform. It connects offensive
            assessments, defensive validation and security intelligence on one provable record. A
            vulnerability is not fixed because a ticket was closed; it is fixed when a retest proves
            it.
          </p>
          <p className="v2-notice" role="note">
            Protocol is available now. Access is set up with each team: tell us about yours and we
            will get you started.
          </p>
          <p className="v2-link-row">
            <TextLink href="/assessment?topic=protocol" standalone>
              Get access to Protocol
            </TextLink>
            <TextLink href="/methodology" standalone>
              See how we work today
            </TextLink>
          </p>
          <Shot image={overviewShot} caption={SHOT_CAPTION} className="v2-shot-spaced" eager />
        </div>
      </section>

      {video && (
        <Section
          id="video-title"
          title="Watch Protocol."
          lead="The platform in use. The video plays from YouTube."
        >
          <Video id={video} title="Protocol by Xarmoured" />
        </Section>
      )}

      <Section
        id="tour-title"
        title="See it work."
        lead="One engagement, from the first route mapped to a fix that was tested again. Select a screen to enlarge it."
      >
        <ProtocolTour />
      </Section>

      <Section
        id="lineage-title"
        title="Evidence, finding, remediation, retest, measured improvement."
        lead="The lifecycle Protocol is built around, and the way every Xarmoured engagement is already structured. Every step is recorded in Protocol today."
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
        lead="What the platform does, checked against the product itself. All of it is available now."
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
        id="exercise-title"
        title="Rehearse a real attacker, with your defenders."
        lead="An exercise turns “would we catch this?” into a recorded answer. Your team carries out the steps, and gaps become a draft detection rule or a finding."
      >
        <dl className="v2-pairs">
          {exerciseFlow.map(([t, p]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{p}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section
        id="problem-title"
        title="A finding is not an improvement."
        lead="Findings end up scattered across reports, spreadsheets and tickets. It becomes hard to show what was tested, what changed and whether the fix held, so the same weakness is found, patched and forgotten without anyone measuring the result."
      />

      <Section
        id="goals-title"
        title="One record, from first evidence to verified fix."
        lead="The design principles behind every feature in the platform."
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
        lead="All four components are built on one shared record, so a finding, the detection that should catch it and the threat behind it stay linked. All four are available today."
      >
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
        lead="The same evidence carries across the boundary between attack and defense: an attack step becomes a detection validation, and a fixed finding is checked again later to prove it stayed fixed. The whole loop is available in Protocol."
      >
        <div className="v2-loop">
          <Tag maturity="available" />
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
        lead="Penetration testing teams and consultancies, product security teams, and security providers that want evidence to outlast a single report. Tell us about your team and we will set up access."
      >
        <p className="v2-link-row">
          <TextLink href="/assessment?topic=protocol" standalone>
            Get access to Protocol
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
