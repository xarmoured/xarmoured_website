import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { NOT_OFFERED, ServiceDetailV2, ServicesIndexV2 } from '../src/components/v2/services';

const record = (slug: string, title: string, data: Record<string, unknown>) =>
  ({ id: slug, slug, title, data }) as any;

describe('ServicesIndexV2', () => {
  it('has one h1, the services as index rows, and says what is not offered', () => {
    const html = renderToStaticMarkup(
      h(ServicesIndexV2, {
        services: [
          record('api', 'API security testing', { summary: 'Object-level authorization.' }),
        ],
        settings: {},
        breadcrumbs: null,
      })
    );
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toContain('href="/services/api"');
    expect(html).toContain(`Not offered:</strong> ${NOT_OFFERED}.`);
    expect(html).toContain('href="/sample-report"');
  });

  it('falls back to the built-in services when the CMS has none', () => {
    const html = renderToStaticMarkup(
      h(ServicesIndexV2, {
        services: [],
        settings: { sample_report_enabled: false },
        breadcrumbs: null,
      })
    );
    expect(html).toContain('API Security Testing');
    expect(html).not.toContain('/sample-report');
  });
});

describe('ServiceDetailV2', () => {
  const base = {
    faqs: [],
    relatedResearch: [],
    relatedServices: [],
    settings: {},
    breadcrumbs: null,
  };

  it('renders only populated CMS fields, plus the defaults v1 always showed', () => {
    const html = renderToStaticMarkup(
      h(ServiceDetailV2, {
        ...base,
        record: record('web', 'Web application testing', {
          summary: 'Business logic and access control.',
          testing_areas: 'Authorization\nSession handling\n',
        }),
      })
    );
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toContain('<li>Authorization</li><li>Session handling</li>');
    for (const absent of [
      'id="problem"',
      'id="audience"',
      'id="example-scope"',
      'id="questions"',
      'Typical timeline',
    ])
      expect(html).not.toContain(absent);
    for (const present of ['id="how-it-runs"', 'id="what-you-get"', 'id="retesting"'])
      expect(html).toContain(present);
    expect(html).toContain('Illustrative finding, sample report format');
  });

  it('shows questions, related research and related services when given', () => {
    const html = renderToStaticMarkup(
      h(ServiceDetailV2, {
        ...base,
        record: record('web', 'Web application testing', { timeline: 'Two weeks' }),
        faqs: [record('f1', 'Do you test production?', { answer: 'Only with written approval.' })],
        relatedResearch: [
          record('r1', 'Authorization bypass', { cve: 'CVE-2026-1', severity: 'High' }),
        ],
        relatedServices: [record('api', 'API security testing', {})],
      })
    );
    expect(html).toContain('<summary>Do you test production?</summary>');
    expect(html).toContain('Only with written approval.');
    expect(html).toContain('<span class="v2-index-lead">CVE-2026-1</span>');
    expect(html).toContain('data-value="high"');
    expect(html).toContain('href="/services/api"');
    expect(html).toContain('Two weeks');
  });
});
