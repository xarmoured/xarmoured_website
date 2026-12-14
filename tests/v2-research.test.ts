import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { formatDate, ResearchDetailV2, ResearchIndexV2 } from '../src/components/v2/research';

const record = (
  slug: string,
  title: string,
  data: Record<string, unknown>,
  date = '2026-02-12T00:00:00Z'
) =>
  ({ id: slug, slug, title, data, created_at: date, updated_at: date, published_at: date }) as any;

describe('ResearchIndexV2', () => {
  it('server-renders every row with the data the filter island reads', () => {
    const html = renderToStaticMarkup(
      h(ResearchIndexV2, {
        breadcrumbs: null,
        records: [
          record('a', 'Authorization bypass', {
            cve: 'CVE-2026-1',
            severity: 'Medium',
            product: 'Invoicer',
          }),
          record('b', 'Notes on uploads', { category: 'Techniques' }, '2025-09-01T00:00:00Z'),
        ],
      })
    );
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toContain('id="research-list"');
    expect(html).toContain('data-severity="medium"');
    expect(html).toContain('data-category="Vulnerability Research"');
    expect(html).toContain('data-year="2025"');
    expect(html).toContain('data-search="authorization bypass cve-2026-1 invoicer"');
    expect(html.match(/<li /g)).toHaveLength(2);
    // Only severities that occur are offered as filters.
    expect(html).toContain('<option value="medium">Medium</option>');
    expect(html).not.toContain('<option value="critical">');
  });

  it('shows the disclosure-policy empty state when nothing is published', () => {
    const html = renderToStaticMarkup(h(ResearchIndexV2, { breadcrumbs: null, records: [] }));
    expect(html).toContain('Research appears here after the vendor has released a fix.');
    expect(html).not.toContain('v2-filters');
  });
});

describe('ResearchDetailV2', () => {
  it('shows identifiers, facts and advisory links only when present, NVD from a valid CVE', () => {
    const html = renderToStaticMarkup(
      h(ResearchDetailV2, {
        breadcrumbs: null,
        relatedServices: [],
        record: record('a', 'Authorization bypass', {
          cve: 'CVE-2026-00001',
          cwe: 'CWE-639',
          cvss: '6.5',
          severity: 'medium',
          fixed_version: '5.13.27',
          advisory_url: 'javascript:alert(1)',
          github_advisory: 'https://github.com/advisories/GHSA-xxxx',
          content: '## Root cause\nNo tenant check.',
        }),
      })
    );
    expect(html).toContain('CVE-2026-00001 · CWE-639 · CVSS 6.5');
    expect(html).toContain('<dt>Fixed in</dt><dd>5.13.27</dd>');
    expect(html).not.toContain('<dt>Vendor</dt>');
    expect(html).toContain('href="https://nvd.nist.gov/vuln/detail/CVE-2026-00001"');
    expect(html).toContain('href="https://github.com/advisories/GHSA-xxxx"');
    // Unsafe links are dropped, not rendered.
    expect(html).not.toContain('javascript:');
    expect(html).toContain('Published 12 Feb 2026.');
    expect(html).toContain('Root cause');
  });

  it('formats dates in UTC so server and client agree', () => {
    expect(formatDate('2026-02-12T23:30:00Z')).toBe('12 Feb 2026');
    expect(formatDate('not a date')).toBe('');
  });
});

describe('Research code blocks', () => {
  it('wraps fenced code with a copy button that starts hidden', () => {
    const html = renderToStaticMarkup(
      h(ResearchDetailV2, {
        breadcrumbs: null,
        record: record('c', 'Code sample', { content: 'Intro\n\n```\nGET /api/orders/2\n```\n' }),
        relatedServices: [],
      })
    );
    expect(html).toContain('class="v2-code-block"');
    expect(html).toMatch(/<button type="button" class="v2-code-copy" hidden="">/);
    expect(html).toContain('Copy<span class="sr-only"> code</span>');
  });
});
