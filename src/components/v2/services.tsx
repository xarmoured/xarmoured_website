// v2 services index and service detail (docs/v2/03-pages.md). Rendered from the public catch-all
// route when the design flag is on. Only populated CMS fields render, as in v1. Breadcrumbs and
// the Service JSON-LD come from src/lib/seo.tsx and are passed in by the route.
import type { ReactNode } from 'react';
import { Markdown } from '@/components/markdown';
import { currentServices } from '@/lib/capabilities';
import type { RecordData } from '@/lib/modules';
import { Button } from './button';
import { CtaBand } from './cta-band';
import { FindingCard } from './finding-card';
import { IndexList, type IndexItem } from './index-list';
import { ProcessRail } from './process-rail';
import { SectionHead } from './section-head';
import { ServiceArt } from './service-art';
import { SEVERITIES, Tag, type Severity } from './tag';
import { TextLink } from './text-link';

type Fields = Record<string, any>;

/** Plain statement of what is not sold (06-ux-accessibility, 08-seo-aeo): keeps bad-fit leads away. */
export const NOT_OFFERED = 'SOC, MDR, 24/7 monitoring, red teaming, infrastructure testing';

const lines = (value: unknown) =>
  String(value || '')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);

const has = (value: unknown) => value != null && String(value).trim() !== '';

export function ServicesIndexV2({
  services,
  settings,
  breadcrumbs,
}: {
  services: RecordData[];
  settings: Fields;
  breadcrumbs: ReactNode;
}) {
  const items: IndexItem[] = services.length
    ? services.map((s) => ({
        href: `/services/${s.slug}`,
        art: <ServiceArt name={s.title} />,
        title: s.title,
        description: String(s.data.summary || ''),
        action: 'View scope',
      }))
    : currentServices.map((s) => ({
        href: '/assessment',
        art: <ServiceArt name={s.title} />,
        title: s.title,
        description: s.text,
        action: 'Request an assessment',
      }));
  return (
    <div className="v2-page">
      <section className="v2-block v2-page-top" aria-labelledby="services-title">
        <div className="v2-wrap">
          {breadcrumbs}
          <SectionHead
            id="services-title"
            level={1}
            title="Services"
            tag={<Tag maturity="available" />}
          >
            Manual testing for the paths an attacker could take through your system, with evidence
            for every finding and a retest of every fix.
          </SectionHead>
          <IndexList items={items} label="Services" headingLevel={2} />
          <p className="v2-not-offered">
            <strong>Not offered:</strong> {NOT_OFFERED}.
          </p>
          <p className="v2-link-row">
            <TextLink href="/pricing" standalone>
              How we price and scope
            </TextLink>
            {settings.sample_report_enabled !== false && (
              <TextLink href="/sample-report" standalone>
                Sample report
              </TextLink>
            )}
          </p>
        </div>
      </section>
      <CtaBand salesEmail={settings.sales_email} />
    </div>
  );
}

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="v2-detail-block" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

function severityOf(value: unknown): Severity | undefined {
  const v = String(value || '').toLowerCase();
  return (SEVERITIES as readonly string[]).includes(v) ? (v as Severity) : undefined;
}

export function ServiceDetailV2({
  record: r,
  faqs,
  relatedResearch,
  relatedServices,
  settings,
  breadcrumbs,
  schema,
}: {
  record: RecordData;
  faqs: RecordData[];
  relatedResearch: RecordData[];
  relatedServices: RecordData[];
  settings: Fields;
  breadcrumbs: ReactNode;
  schema?: ReactNode;
}) {
  const d = r.data;
  const areas = lines(d.testing_areas);
  return (
    <article className="v2-page">
      {schema}
      <header className="v2-block v2-page-top v2-detail-head">
        <div className="v2-wrap">
          {breadcrumbs}
          <div className="v2-detail-intro">
            <div>
              <Tag maturity="available" />
              <h1>{r.title}</h1>
              {has(d.summary) && <p className="v2-lead-page">{d.summary}</p>}
            </div>
            <div className="v2-detail-aside">
              <ServiceArt name={r.title} className="v2-art-large" />
              <Button href="/assessment">Request an assessment</Button>
              {has(d.timeline) && (
                <p>
                  <strong>Typical timeline:</strong> {d.timeline}
                </p>
              )}
              <p>
                <strong>Retest:</strong> the original findings, against your fix
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="v2-wrap v2-detail-body">
        {has(d.description) && (
          <div className="v2-prose v2-detail-lede">
            <Markdown>{d.description}</Markdown>
          </div>
        )}
        {has(d.problem) && (
          <Block id="problem" title="The problem">
            <div className="v2-prose">
              <Markdown>{d.problem}</Markdown>
            </div>
          </Block>
        )}
        {has(d.audience) && (
          <Block id="audience" title="Who it is for">
            <div className="v2-prose">
              <Markdown>{d.audience}</Markdown>
            </div>
          </Block>
        )}
        {(areas.length > 0 || has(d.attack_paths)) && (
          <Block id="what-we-test" title="What we test">
            {areas.length > 0 && (
              <ul className="v2-checklist">
                {areas.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            )}
            {has(d.attack_paths) && (
              <div className="v2-prose">
                <Markdown>{d.attack_paths}</Markdown>
              </div>
            )}
          </Block>
        )}
        <Block id="how-it-runs" title="How it runs">
          {has(d.methodology) && (
            <div className="v2-prose">
              <Markdown>{d.methodology}</Markdown>
            </div>
          )}
          <ProcessRail compact />
          {has(d.process) && (
            <div className="v2-prose">
              <Markdown>{d.process}</Markdown>
            </div>
          )}
        </Block>
        <Block id="what-you-get" title="What you get">
          <div className="v2-prose">
            <Markdown>
              {d.deliverables ||
                'A scoped report with validated findings, reproduction steps, demonstrated impact and remediation guidance. Deliverables are agreed before testing.'}
            </Markdown>
          </div>
          <FindingCard id="service-finding" />
          {settings.sample_report_enabled !== false && (
            <p>
              <TextLink href="/sample-report" standalone>
                See the full sample report
              </TextLink>
            </p>
          )}
        </Block>
        <Block id="retesting" title="Retesting">
          <div className="v2-prose">
            <Markdown>
              {d.retesting ||
                'Agree on the retest scope and window during scoping. We repeat the original reproduction against the remediated version and document resolved, partially resolved or remaining findings.'}
            </Markdown>
          </div>
        </Block>
        {has(d.example_scope) && (
          <Block id="example-scope" title="Example scope">
            <div className="v2-prose">
              <Markdown>{d.example_scope}</Markdown>
            </div>
          </Block>
        )}
        {relatedResearch.length > 0 && (
          <Block id="related-research" title="Related research">
            <IndexList
              label="Related research"
              items={relatedResearch.map((x) => {
                const severity = severityOf(x.data.severity);
                return {
                  href: `/research/${x.slug}`,
                  lead: x.data.cve || undefined,
                  title: x.title,
                  description: String(x.data.summary || ''),
                  tag: severity ? <Tag severity={severity} /> : undefined,
                };
              })}
            />
          </Block>
        )}
        {faqs.length > 0 && (
          <Block id="questions" title="Questions">
            <div className="v2-faqs">
              {faqs.map((f) => (
                <details key={f.id}>
                  <summary>{f.title}</summary>
                  <div className="v2-prose">
                    <Markdown>{f.data.answer || ''}</Markdown>
                  </div>
                </details>
              ))}
            </div>
          </Block>
        )}
        {relatedServices.length > 0 && (
          <Block id="related-services" title="Related services">
            <IndexList
              label="Related services"
              items={relatedServices.map((x) => ({
                href: `/services/${x.slug}`,
                title: x.title,
                description: String(x.data.summary || ''),
                action: 'View scope',
              }))}
            />
          </Block>
        )}
      </div>
      <CtaBand salesEmail={settings.sales_email} />
    </article>
  );
}
