// v2 research index and detail (docs/v2/03-pages.md, Research). Rendered from the public catch-all
// route when the design flag is on. Research is credited to its researcher, never to the company
// (researchAttribution); identifiers and links show only when the record has them.
import type { ReactNode } from 'react';
import { Markdown } from '@/components/markdown';
import { researchAttribution } from '@/lib/capabilities';
import type { RecordData } from '@/lib/modules';
import { FilterBar } from './filter-bar';
import { IndexList, type IndexItem } from './index-list';
import { SectionHead } from './section-head';
import { SEVERITIES, Tag, type Severity } from './tag';
import { TextLink } from './text-link';

const DEFAULT_CATEGORY = 'Vulnerability Research';
const SEVERITY_LABEL: Record<Severity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  informational: 'Informational',
};

const has = (v: unknown) => v != null && String(v).trim() !== '';

export function severityOf(value: unknown): Severity | undefined {
  const v = String(value || '').toLowerCase();
  return (SEVERITIES as readonly string[]).includes(v) ? (v as Severity) : undefined;
}

/** Publication date: the CMS field, else when it was published, else when it was created. */
export function publishedOn(r: RecordData): string {
  return String(r.data.publication_date || r.published_at || r.created_at || '');
}

export function formatDate(value: string): string {
  const t = Date.parse(value);
  return Number.isNaN(t)
    ? ''
    : new Date(t).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      });
}

export function ResearchIndexV2({
  records,
  breadcrumbs,
}: {
  records: RecordData[];
  breadcrumbs: ReactNode;
}) {
  const items: IndexItem[] = records.map((r) => {
    const severity = severityOf(r.data.severity);
    const date = publishedOn(r);
    const category = String(r.data.category || DEFAULT_CATEGORY);
    const credit = researchAttribution(r.data);
    return {
      href: `/research/${r.slug}`,
      lead: r.data.cve || r.data.advisory || undefined,
      title: r.title,
      description: String(r.data.summary || ''),
      meta: [formatDate(date), credit].filter(Boolean).join('. ') || undefined,
      tag: severity ? <Tag severity={severity} /> : undefined,
      attrs: {
        'data-category': category,
        'data-severity': severity || '',
        'data-year': date.slice(0, 4),
        'data-date': date,
        'data-title': r.title,
        'data-search': [r.title, r.data.summary, r.data.cve, r.data.product, r.data.tags]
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
  const severities = SEVERITIES.filter((s) =>
    items.some((x) => x.attrs!['data-severity'] === s)
  ).map((s) => ({ value: s, label: SEVERITY_LABEL[s] }));

  return (
    <div className="v2-page">
      <section className="v2-block v2-page-top" aria-labelledby="research-title">
        <div className="v2-wrap">
          {breadcrumbs}
          <SectionHead id="research-title" level={1} title="Research">
            Vulnerabilities reported to vendors. Each advisory says whether a fix exists and names
            its researcher.
          </SectionHead>
          {items.length ? (
            <>
              <FilterBar
                listId="research-list"
                categories={categories}
                severities={severities}
                years={years}
              />
              <IndexList
                id="research-list"
                items={items}
                label="Published research"
                headingLevel={2}
              />
            </>
          ) : (
            <div className="v2-empty">
              <p>Research appears here after the vendor has released a fix.</p>
              <TextLink href="/methodology" standalone>
                Read how we approach testing
              </TextLink>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export function ResearchDetailV2({
  record: r,
  relatedServices,
  breadcrumbs,
  schema,
}: {
  record: RecordData;
  relatedServices: RecordData[];
  breadcrumbs: ReactNode;
  schema?: ReactNode;
}) {
  const d = r.data;
  const severity = severityOf(d.severity);
  const credit = researchAttribution(d);
  const ids = [d.cve, d.cwe, has(d.cvss) ? `CVSS ${d.cvss}` : ''].filter(has).join(' · ');
  const updated = formatDate(String(r.updated_at || publishedOn(r)));
  const published = formatDate(publishedOn(r));
  const facts: [string, ReactNode][] = (
    [
      ['Vendor', d.vendor],
      ['Product', d.product],
      ['Affected', d.affected_version],
      ['Fixed in', d.fixed_version],
      [
        'Disclosed',
        has(d.disclosed_at) ? formatDate(String(d.disclosed_at)) || d.disclosed_at : '',
      ],
      ['Category', d.category],
    ] as [string, unknown][]
  )
    .filter(([, v]) => has(v))
    .map(([k, v]) => [k, String(v)]);
  const advisories = [
    has(d.cve) && /^CVE-\d{4}-\d+$/i.test(String(d.cve).trim())
      ? {
          label: 'NVD entry',
          href: `https://nvd.nist.gov/vuln/detail/${String(d.cve).trim().toUpperCase()}`,
        }
      : null,
    has(d.github_advisory) ? { label: 'GitHub advisory', href: String(d.github_advisory) } : null,
    has(d.advisory_url) ? { label: 'Vendor advisory', href: String(d.advisory_url) } : null,
  ].filter((x): x is { label: string; href: string } => !!x && /^https?:\/\//.test(x.href));
  const references = String(d.references || '')
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter((x) => /^https?:\/\//.test(x));

  return (
    <article className="v2-page">
      {schema}
      <header className="v2-block v2-page-top v2-detail-head">
        <div className="v2-wrap">
          {breadcrumbs}
          {ids && <p className="v2-ids">{ids}</p>}
          <h1 className="v2-research-title">{r.title}</h1>
          <div className="v2-research-byline">
            {credit && <p>{credit}</p>}
            {severity && <Tag severity={severity} />}
          </div>
          <p className="v2-dates">
            {published && <>Published {published}. </>}
            {updated && updated !== published && <>Updated {updated}.</>}
          </p>
        </div>
      </header>
      <div className="v2-wrap v2-detail-body v2-journal">
        {has(d.summary) && <p className="v2-lead-page">{d.summary}</p>}
        {(facts.length > 0 || advisories.length > 0) && (
          <dl className="v2-facts">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            {advisories.length > 0 && (
              <div>
                <dt>Advisories</dt>
                <dd>
                  {advisories.map((a) => (
                    <a key={a.label} className="v2-link" href={a.href} rel="noopener noreferrer">
                      {a.label}
                    </a>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        )}
        {has(d.disclosure_timeline) && (
          <section aria-labelledby="timeline" className="v2-journal-section">
            <h2 id="timeline">Disclosure timeline</h2>
            <div className="v2-prose">
              <Markdown>{d.disclosure_timeline}</Markdown>
            </div>
          </section>
        )}
        {has(d.content) && (
          <div className="v2-prose v2-journal-body">
            <Markdown copyableCode>{d.content}</Markdown>
          </div>
        )}
        {references.length > 0 && (
          <section aria-labelledby="references" className="v2-journal-section">
            <h2 id="references">References</h2>
            <ul className="v2-references">
              {references.map((url) => (
                <li key={url}>
                  <a className="v2-link" href={url} rel="noopener noreferrer">
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        {has(d.tags) && <p className="v2-tags">{String(d.tags)}</p>}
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
        <p>
          <TextLink href="/research" standalone>
            All research
          </TextLink>
        </p>
      </div>
    </article>
  );
}
