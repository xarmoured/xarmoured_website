// v2 versions of the remaining code-rendered pages: methodology (Approach), responsible disclosure,
// partners, solutions (industries), resources / case studies / industry details, and careers.
// The wording is v1's, which was written to claim only what is true; layouts follow the v2 specs
// (docs/v2/02-components.md, 03-pages.md). Rendered from the catch-all route when the flag is on.
import type { ReactNode } from 'react';
import { Markdown } from '@/components/markdown';
import { SubmissionForm } from '@/components/submission-form';
import { audiences, collaborators } from '@/components/company-pages';
import type { RecordData } from '@/lib/modules';
import { CtaBand } from './cta-band';
import { FilterBar } from './filter-bar';
import { IndexList, type IndexItem } from './index-list';
import { Panel } from './panel';
import { ProcessRail } from './process-rail';
import { formatDate, publishedOn } from './research';
import { SectionHead } from './section-head';
import { TextLink } from './text-link';

type Fields = Record<string, any>;
const has = (v: unknown) => v != null && String(v).trim() !== '';
const oneLine = (v: unknown) =>
  String(v || '')
    .replace(/\s*\n\s*/g, ' ')
    .trim();
const sentence = (v: string) => v.charAt(0) + v.slice(1).toLowerCase();
const webLink = (v: unknown) => (/^(https?:\/\/|\/)/.test(String(v || '')) ? String(v) : '');

function PageTop({
  id,
  breadcrumbs,
  title,
  lead,
  children,
}: {
  id: string;
  breadcrumbs: ReactNode;
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="v2-block v2-page-top" aria-labelledby={id}>
      <div className="v2-wrap">
        {breadcrumbs}
        <h1 id={id} className="v2-page-title">
          {oneLine(title)}
        </h1>
        {lead && <p className="v2-lead-page">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

function Block({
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

/* ---------- Methodology (Approach) ---------- */

const NOTES: [string, string][] = [
  [
    'Severity needs context.',
    'Use a documented CVSS vector alongside exploit preconditions, asset sensitivity and demonstrated impact. A technical score supports prioritization; it does not replace the engineering and business context.',
  ],
  [
    'Capture only what is needed.',
    'Agree on evidence storage, transfer and retention before testing. Minimize sensitive data in reproduction artifacts, redact secrets and explain coverage limitations in the final report.',
  ],
  [
    'Follow relationships.',
    'Where authorized, investigate how smaller weaknesses combine into a meaningful attack path. Stop at the agreed proof point, communicate urgent risk and preserve reproducibility.',
  ],
  [
    'A retest is a result.',
    'Record the tested version, original test, observed behavior and residual limitations. Distinguish resolved findings from partial fixes and items not retested.',
  ],
];

const FRAMEWORKS: [string, string][] = [
  ['OWASP WSTG', 'https://owasp.org/www-project-web-security-testing-guide/'],
  ['OWASP API Security', 'https://owasp.org/API-Security/'],
  ['OWASP MASVS and MASTG', 'https://mas.owasp.org/'],
  ['CWE', 'https://cwe.mitre.org/'],
  ['CVSS', 'https://www.first.org/cvss/'],
  ['NIST SP 800-115', 'https://csrc.nist.gov/pubs/sp/800/115/final'],
];

export function MethodologyV2({
  page,
  home,
  salesEmail,
  breadcrumbs,
}: {
  page?: RecordData;
  home?: RecordData;
  salesEmail?: string;
  breadcrumbs: ReactNode;
}) {
  return (
    <div className="v2-page">
      <PageTop
        id="method-title"
        breadcrumbs={breadcrumbs}
        title={page?.data.headline || 'Follow the evidence. Verify the boundary.'}
        lead={
          page?.data.summary ||
          'An assessment should explain how a system fails, what the failure permits and how to verify the fix. Every stage has a purpose. Every conclusion needs evidence.'
        }
      />
      <Block
        id="lifecycle-title"
        title="Seven steps, in order."
        lead="Every engagement follows the same sequence, from agreeing the boundary to verifying the fix."
      >
        <ProcessRail
          copy={['scope', 'map', 'test', 'validate', 'report', 'remediate', 'retest'].map(
            (k) => home?.data[`lifecycle_${k}`]
          )}
        />
      </Block>
      <Block
        id="authorization-title"
        title="Authorization first. Evidence throughout."
        lead="Before testing, agree on ownership, permitted techniques, exclusions, access, environments, windows and emergency contacts. Testing stays within those rules. Automated tools assist exploration; manual investigation establishes the context and validates exploitability."
      >
        {page?.data.content && (
          <div className="v2-prose">
            <Markdown>{page.data.content}</Markdown>
          </div>
        )}
        <dl className="v2-pairs">
          {NOTES.map(([t, p]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{p}</dd>
            </div>
          ))}
        </dl>
      </Block>
      <Block
        id="frameworks-title"
        title="Framework references."
        lead="Selected to fit the scope. Referencing a framework does not imply certification or endorsement."
      >
        <ul className="v2-link-list">
          {FRAMEWORKS.map(([label, url]) => (
            <li key={label}>
              <a className="v2-link" href={url} rel="noopener noreferrer">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </Block>
      <CtaBand salesEmail={salesEmail} />
    </div>
  );
}

/* ---------- Responsible disclosure ---------- */

export function SecurityV2({
  settings,
  policy,
  previewNotice,
  breadcrumbs,
}: {
  settings: Fields;
  policy?: RecordData;
  /** Shown to a signed-in previewer while the reviewed policy is not yet switched on. */
  previewNotice?: boolean;
  breadcrumbs: ReactNode;
}) {
  return (
    <div className="v2-page">
      <PageTop
        id="security-title"
        breadcrumbs={breadcrumbs}
        title="Found a security issue?"
        lead="This page concerns suspected vulnerabilities in systems owned and operated by Xarmoured."
      >
        {previewNotice && (
          <p className="v2-notice" role="note">
            Preview: visitors will not see the policy below until “Publish reviewed disclosure
            policy” is enabled in Settings and the page is published.
          </p>
        )}
        <div className="v2-prose v2-page-body">
          <h2>Report it privately.</h2>
          {settings.security_email ? (
            <>
              <p>
                Send a concise description of the affected system, the behavior you observed and
                minimal reproduction steps. Please redact personal data and credentials.
              </p>
              <p>
                <a className="v2-link" href={`mailto:${settings.security_email}`}>
                  {settings.security_email}
                </a>
              </p>
            </>
          ) : (
            <p>
              A dedicated security reporting contact has not been published yet. Use the{' '}
              <a href="/contact">contact route</a> to request a private reporting channel. Do not
              send sensitive evidence through the assessment form.
            </p>
          )}
          <h2>Respect the boundary.</h2>
          <p>
            This page does not authorize testing. Avoid accessing other people’s data, service
            disruption, social engineering or testing third-party systems. Do not include secrets in
            an initial message.
          </p>
          {policy?.data.content && <Markdown>{policy.data.content}</Markdown>}
          <p>
            Xarmoured does not currently operate a paid bug bounty program. This page does not offer
            rewards, guaranteed response or remediation deadlines, or authorization to test systems.
          </p>
        </div>
      </PageTop>
    </div>
  );
}

/* ---------- Partners ---------- */

export function PartnersV2({ breadcrumbs }: { breadcrumbs: ReactNode }) {
  return (
    <div className="v2-page">
      <PageTop
        id="partners-title"
        breadcrumbs={breadcrumbs}
        title="Work with Xarmoured."
        lead="Xarmoured is an independent, founder-led cybersecurity engineering company. We are open to collaboration with security consultancies, MSSPs and MDRs, technology vendors and independent researchers."
      >
        <p className="v2-notice" role="note">
          Xarmoured does not currently operate a formal partner program. There are no partner tiers,
          certifications, referral terms or revenue-share arrangements. Collaboration is discussed
          case by case.
        </p>
      </PageTop>
      <Block id="kinds-title" title="Four kinds of collaboration.">
        <dl className="v2-pairs">
          {collaborators.map(([t, p, status]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>
                <span className="v2-status-text">{sentence(status)}.</span> {p}
              </dd>
            </div>
          ))}
        </dl>
      </Block>
      <Block
        id="start-title"
        title="Tell us what you would like to explore."
        lead="Tell us who you are, what you do and what you have in mind. We will reply to say whether it looks like a fit."
      >
        <p className="v2-link-row">
          <TextLink href="/assessment?topic=partnership" standalone>
            Start a conversation
          </TextLink>
          <TextLink href="/protocol" standalone>
            Where Protocol stands
          </TextLink>
        </p>
      </Block>
    </div>
  );
}

/* ---------- Solutions (industries index) ---------- */

export function SolutionsV2({
  industries,
  salesEmail,
  breadcrumbs,
}: {
  industries: RecordData[];
  salesEmail?: string;
  breadcrumbs: ReactNode;
}) {
  return (
    <div className="v2-page">
      <PageTop
        id="solutions-title"
        breadcrumbs={breadcrumbs}
        title="Who we work with."
        lead="And what we deliver for them today: web application, API and Android security testing, with retesting to verify the fix."
      />
      <section className="v2-block v2-tight" aria-label="Audiences">
        <div className="v2-wrap">
          <ul className="v2-audiences">
            {audiences.map((a) => {
              const record = industries.find((r) => r.slug === a.slug);
              const href = record ? `/industries/${record.slug}` : a.href;
              return (
                <li key={a.title}>
                  <div>
                    <h2>{a.title}</h2>
                    <p>{a.text}</p>
                    {href && (
                      <p>
                        <TextLink href={href} standalone>
                          {a.cta || `More on ${a.title.toLowerCase()}`}
                        </TextLink>
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="v2-panel-label">What we can deliver</p>
                    <ul>
                      {a.delivers.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      {industries.length > 0 && (
        <Block id="contexts-title" title="Where this applies.">
          <IndexList
            label="Application contexts"
            items={industries.map((r) => ({
              href: `/industries/${r.slug}`,
              title: r.title,
              description: String(r.data.summary || ''),
              action: 'Read more',
            }))}
          />
        </Block>
      )}
      <CtaBand salesEmail={salesEmail} />
    </div>
  );
}

/* ---------- Resources and case studies: index ---------- */

export function EntriesIndexV2({
  section,
  records,
  breadcrumbs,
}: {
  section: 'resources' | 'case-studies';
  records: RecordData[];
  breadcrumbs: ReactNode;
}) {
  const resources = section === 'resources';
  const items: IndexItem[] = records.map((r) => {
    const date = publishedOn(r);
    const category = String(r.data.category || (resources ? 'Guide' : 'Case study'));
    return {
      href: `/${section}/${r.slug}`,
      title: r.title,
      description: String(r.data.summary || ''),
      meta: [category, formatDate(date)].filter(Boolean).join(' · '),
      attrs: {
        'data-category': category,
        'data-severity': '',
        'data-year': date.slice(0, 4),
        'data-date': date,
        'data-title': r.title,
        'data-search': [r.title, r.data.summary, r.data.tags, category]
          .filter(Boolean)
          .join(' ')
          .toLowerCase(),
      },
    };
  });
  const categories = [...new Set(items.map((x) => x.attrs!['data-category']))].sort();
  const years = [...new Set(items.map((x) => x.attrs!['data-year']).filter(Boolean))]
    .sort()
    .reverse();
  return (
    <div className="v2-page">
      <PageTop
        id="entries-title"
        breadcrumbs={breadcrumbs}
        title={resources ? 'Resources' : 'Case studies'}
        lead={
          resources
            ? 'Technical articles, guides and resources, published when there is something useful to share.'
            : 'Real contexts, clear scope and documented outcomes.'
        }
      >
        {items.length ? (
          <div className="v2-entries">
            <FilterBar
              listId="entries-list"
              categories={categories}
              severities={[]}
              years={years}
              searchLabel={resources ? 'Search resources' : 'Search case studies'}
              placeholder="Title, topic or tag"
            />
            <IndexList id="entries-list" items={items} label="Published entries" headingLevel={2} />
          </div>
        ) : (
          <div className="v2-empty">
            <p>Guides and technical articles appear here when they are published.</p>
            <TextLink href="/research" standalone>
              Read the published research
            </TextLink>
          </div>
        )}
      </PageTop>
    </div>
  );
}

/* ---------- Resource, case study and industry: detail ---------- */

const CASE_SECTIONS: [string, string][] = [
  ['problem', 'The problem'],
  ['scope', 'Scope'],
  ['approach', 'Approach'],
  ['findings_summary', 'Findings'],
  ['business_outcome', 'Outcome'],
  ['testimonial', 'In their words'],
];

export function EntryDetailV2({
  section,
  record: r,
  relatedServices,
  breadcrumbs,
  schema,
  salesEmail,
}: {
  section: 'resources' | 'case-studies' | 'industries';
  record: RecordData;
  relatedServices: RecordData[];
  breadcrumbs: ReactNode;
  schema?: ReactNode;
  salesEmail?: string;
}) {
  const d = r.data;
  const published = formatDate(publishedOn(r));
  const updated = formatDate(String(r.updated_at || ''));
  const download = webLink(d.download);
  return (
    <article className="v2-page">
      {schema}
      <header className="v2-block v2-page-top v2-detail-head">
        <div className="v2-wrap">
          {breadcrumbs}
          {has(d.category) && <p className="v2-ids">{d.category}</p>}
          <h1 className="v2-research-title">{r.title}</h1>
          {has(d.summary) && <p className="v2-lead-page">{d.summary}</p>}
          {section !== 'industries' && (published || updated) && (
            <p className="v2-dates">
              {published && <>Published {published}. </>}
              {updated && updated !== published && <>Updated {updated}.</>}
            </p>
          )}
          {section === 'case-studies' && (
            <p className="v2-dates">
              {[d.customer, d.industry, d.anonymized ? 'Anonymized' : ''].filter(has).join(' · ')}
            </p>
          )}
        </div>
      </header>
      <div className="v2-wrap v2-detail-body v2-journal">
        {section === 'case-studies' ? (
          CASE_SECTIONS.filter(([k]) => has(d[k])).map(([k, label]) => (
            <section key={k} aria-labelledby={`case-${k}`} className="v2-journal-section">
              <h2 id={`case-${k}`}>{label}</h2>
              <div className="v2-prose">
                <Markdown>{d[k]}</Markdown>
              </div>
            </section>
          ))
        ) : has(d.content) ? (
          <div className="v2-prose v2-journal-body">
            <Markdown>{d.content}</Markdown>
          </div>
        ) : null}
        {download && (
          <p>
            <a className="v2-link v2-link-standalone" href={download} rel="noopener noreferrer">
              Download this resource
            </a>
          </p>
        )}
        {relatedServices.length > 0 && (
          <section aria-labelledby="related-services" className="v2-journal-section">
            <h2 id="related-services">Related services</h2>
            <IndexList
              label="Related services"
              items={relatedServices.map((x) => ({
                href: `/services/${x.slug}`,
                title: x.title,
                description: String(x.data.summary || ''),
                action: 'View scope',
              }))}
            />
          </section>
        )}
      </div>
      {section === 'industries' && <CtaBand salesEmail={salesEmail} />}
    </article>
  );
}

/* ---------- Careers ---------- */

export function jobIsOpen(r: RecordData, today = new Date().toISOString().slice(0, 10)) {
  return (
    r.status === 'open' &&
    r.data.accept_applications !== false &&
    (!r.data.deadline || r.data.deadline >= today)
  );
}

const STATUS_TEXT: Record<string, string> = {
  open: 'Open',
  paused: 'Applications paused',
  closed: 'Closed',
};

export function CareersIndexV2({
  jobs,
  settings,
  breadcrumbs,
}: {
  jobs: RecordData[];
  settings: Fields;
  breadcrumbs: ReactNode;
}) {
  return (
    <div className="v2-page">
      <PageTop
        id="careers-title"
        breadcrumbs={breadcrumbs}
        title="Careers"
        lead="An early-stage security company for practitioners who care about the details. No inflated titles, just meaningful work."
      >
        {jobs.length ? (
          <IndexList
            label="Open positions"
            headingLevel={2}
            items={jobs.map((r) => ({
              href: `/careers/${r.slug}`,
              title: r.title,
              description: String(r.data.summary || ''),
              meta: [r.data.department, r.data.location, r.data.employment].filter(has).join(' · '),
              action: STATUS_TEXT[r.status] || undefined,
            }))}
          />
        ) : (
          <div className="v2-empty">
            <p>We don’t have an open role right now. Future roles will appear here.</p>
          </div>
        )}
        {settings.general_applications && (
          <div className="v2-general-application">
            <h2>Don’t see the right role?</h2>
            <p>
              If your work is in offensive security, security engineering or vulnerability research,
              we would still like to hear from you.
            </p>
            <TextLink href="/careers/general" standalone>
              Send a general application
            </TextLink>
          </div>
        )}
      </PageTop>
    </div>
  );
}

const JOB_SECTIONS: [string, string][] = [
  ['description', 'The role'],
  ['responsibilities', 'What you’ll do'],
  ['requirements', 'What you bring'],
  ['nice_to_have', 'Nice to have'],
  ['hiring_process', 'Hiring process'],
];

export function JobDetailV2({
  job: r,
  demo,
  nonce,
  breadcrumbs,
  schema,
}: {
  job: RecordData;
  demo: boolean;
  nonce?: string;
  breadcrumbs: ReactNode;
  schema?: ReactNode;
}) {
  const d = r.data;
  const open = jobIsOpen(r);
  const facts = [d.employment, d.remote, d.experience, d.location].filter(has);
  return (
    <article className="v2-page">
      {schema}
      <header className="v2-block v2-page-top v2-detail-head">
        <div className="v2-wrap">
          {breadcrumbs}
          {has(d.department) && <p className="v2-ids">{d.department}</p>}
          <h1 className="v2-research-title">{r.title}</h1>
          {has(d.summary) && <p className="v2-lead-page">{d.summary}</p>}
          {facts.length > 0 && <p className="v2-dates">{facts.join(' · ')}</p>}
        </div>
      </header>
      <div className="v2-wrap v2-detail-body v2-journal">
        {JOB_SECTIONS.filter(([k]) => has(d[k])).map(([k, label]) => (
          <section key={k} aria-labelledby={`job-${k}`} className="v2-journal-section">
            <h2 id={`job-${k}`}>{label}</h2>
            <div className="v2-prose">
              <Markdown>{d[k]}</Markdown>
            </div>
          </section>
        ))}
        {has(d.salary) && (
          <p>
            <strong>Salary:</strong> {d.salary}
          </p>
        )}
        <section aria-labelledby="apply-title" className="v2-journal-section" id="apply">
          <h2 id="apply-title">{open ? `Apply for ${r.title}` : 'Applications are closed.'}</h2>
          {open ? (
            <Panel className="v2-form-panel">
              <SubmissionForm
                type="application"
                design="v2"
                jobId={r.id}
                role={r.title}
                demo={demo}
                nonce={nonce}
              />
            </Panel>
          ) : (
            <p>
              {r.status === 'paused'
                ? 'Applications for this role are paused at the moment.'
                : 'Applications for this role are now closed.'}{' '}
              <a className="v2-link" href="/careers">
                See other roles
              </a>
              .
            </p>
          )}
        </section>
      </div>
    </article>
  );
}

export function GeneralApplicationV2({
  demo,
  nonce,
  breadcrumbs,
}: {
  demo: boolean;
  nonce?: string;
  breadcrumbs: ReactNode;
}) {
  return (
    <div className="v2-page">
      <PageTop
        id="general-title"
        breadcrumbs={breadcrumbs}
        title="General application"
        lead="Show us how you think. We are interested in offensive security, security engineering and vulnerability research."
      >
        <div className="v2-journal">
          <Panel className="v2-form-panel">
            <SubmissionForm
              type="application"
              design="v2"
              jobId="general"
              demo={demo}
              nonce={nonce}
            />
          </Panel>
        </div>
      </PageTop>
    </div>
  );
}
