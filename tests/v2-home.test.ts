import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HomeV2, splitHeadline } from '../src/components/v2/home';

const record = (slug: string, title: string, data: Record<string, unknown>) =>
  ({ id: slug, slug, title, data }) as any;

const render = (
  fields: Record<string, unknown> = {},
  extra: Record<string, unknown> = {},
  props: Record<string, unknown> = {}
) =>
  renderToStaticMarkup(
    h(HomeV2, {
      fields,
      settings: { research_enabled: true, ...extra },
      services: [record('api', 'API security testing', { summary: 'Object-level authorization.' })],
      research: [
        record('r1', 'Invoice Ninja: authorization bypass', {
          cve: 'CVE-2026-83743',
          severity: 'Medium',
          fixed_version: '5.13.27',
        }),
        record('r2', 'Unrated advisory', { severity: 'unknown' }),
      ],
      ...props,
    })
  );

describe('two-tone headline', () => {
  it('splits between sentences only', () => {
    expect(splitHeadline('We find the path in.\nThen we prove it’s closed.')).toEqual([
      'We find the path in.',
      'Then we prove it’s closed.',
    ]);
    expect(splitHeadline('Engineering security\nfrom both sides of the attack.')).toEqual([
      'Engineering security from both sides of the attack.',
      '',
    ]);
  });
});

describe('HomeV2 client quotes and questions', () => {
  it('shows nothing until a case study with a testimonial is published', () => {
    expect(render()).not.toContain('clients-title');
    const html = render({}, {}, { caseStudies: [record('c0', 'No quote', { customer: 'Acme' })] });
    expect(html).not.toContain('clients-title');
  });

  it('quotes published case studies, featured first, and links to them', () => {
    const html = render(
      {},
      {},
      {
        caseStudies: [
          record('one', 'First', { testimonial: 'Quote one.', customer: 'Client One' }),
          record('two', 'Second', { testimonial: 'Quote two.', featured: true }),
        ],
      }
    );
    expect(html.indexOf('Quote two.')).toBeLessThan(html.indexOf('Quote one.'));
    expect(html).toContain('Client name withheld');
    expect(html).toContain('href="/case-studies/one"');
  });

  it('answers at most five FAQs in the HTML', () => {
    const faqs = [1, 2, 3, 4, 5, 6].map((n) => record(`f${n}`, `Q${n}?`, { answer: `A${n}.` }));
    const html = render({}, {}, { faqs });
    expect(html).toContain('A5.');
    expect(html).not.toContain('A6.');
  });
});

describe('Homepage Protocol section', () => {
  it('shows the product, with its demo-data caption and no maturity tag', () => {
    const section = render().split('id="protocol-title"')[1].split('id="cta-title"')[0];
    expect(section).toContain('<img');
    expect(section).toContain('demo data');
    expect(render()).not.toMatch(/in development/i);
  });
});

describe('HomeV2', () => {
  it('renders one h1 and the sections in the spec order', () => {
    const html = render();
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    const order = [
      'hero-title',
      'services-title',
      'process-title',
      'evidence-title',
      'research-title',
      'protocol-title',
      'cta-title',
    ].map((id) => html.indexOf(`id="${id}"`));
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(html).toContain('Illustrative example. Not live data.');
    expect(html).toContain('Illustrative finding, sample report format');
  });

  it('shows research with the CVE lead, fixed version and a severity tag only when known', () => {
    const html = render();
    expect(html).toContain('<span class="v2-index-lead">CVE-2026-83743</span>');
    expect(html).toContain('Fixed in 5.13.27.');
    expect(html).toContain('data-value="medium"');
    expect(html.split('Unrated advisory')[1].split('</li>')[0]).not.toContain('v2-tag');
  });

  it('honours the CMS show_* switches and settings', () => {
    const html = render(
      { show_services: false, show_lifecycle: false, show_protocol: false },
      { research_enabled: false, sample_report_enabled: false, sales_email: 'sales@example.com' }
    );
    for (const id of ['services-title', 'process-title', 'research-title', 'protocol-title'])
      expect(html).not.toContain(`id="${id}"`);
    expect(html).not.toContain('/sample-report');
    expect(html).toContain('href="mailto:sales@example.com"');
  });

  it('uses CMS copy when set and never renders the eyebrow', () => {
    const html = render({
      headline: 'Custom headline.',
      eyebrow: 'OLD EYEBROW',
      primary_label: 'Start',
    });
    expect(html).toContain('Custom headline.');
    expect(html).not.toContain('OLD EYEBROW');
    expect(html).toContain('>Start</a>');
  });
});
