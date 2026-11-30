import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  CareersIndexV2,
  EntriesIndexV2,
  EntryDetailV2,
  jobIsOpen,
  MethodologyV2,
  PartnersV2,
  SecurityV2,
  SolutionsV2,
} from '../src/components/v2/more-pages';

const record = (id: string, title: string, data: Record<string, unknown>, status = 'published') =>
  ({ id, slug: id, title, status, data, created_at: '2026-03-01T00:00:00Z' }) as any;
const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

describe('remaining v2 pages', () => {
  it('methodology lists the framework references with the no-endorsement note', () => {
    const out = html(h(MethodologyV2, { breadcrumbs: null }));
    expect(out.match(/<h1[ >]/g)).toHaveLength(1);
    expect(out).toContain('href="https://owasp.org/API-Security/"');
    expect(out).toContain('does not imply certification or endorsement');
  });

  it('security shows the reporting address when set, and never offers a bounty', () => {
    const withEmail = html(
      h(SecurityV2, { settings: { security_email: 'security@example.com' }, breadcrumbs: null })
    );
    expect(withEmail).toContain('href="mailto:security@example.com"');
    const without = html(h(SecurityV2, { settings: {}, breadcrumbs: null }));
    expect(without).toContain('has not been published yet');
    for (const out of [withEmail, without])
      expect(out).toContain('does not currently operate a paid bug bounty program');
  });

  it('partners says plainly there is no partner program', () => {
    const out = html(h(PartnersV2, { breadcrumbs: null }));
    expect(out).toContain('does not currently operate a formal partner program');
    expect(out).not.toMatch(/>[A-Z ]{8,}</); // no all-caps labels
  });

  it('solutions links an audience to its industry page only when it is published', () => {
    const out = html(
      h(SolutionsV2, { industries: [record('saas', 'SaaS', { summary: 'x' })], breadcrumbs: null })
    );
    expect(out).toContain('href="/industries/saas"');
    expect(out).toContain('href="/partners"');
  });

  it('resources rows carry filter data; empty state when nothing is published', () => {
    const out = html(
      h(EntriesIndexV2, {
        section: 'resources',
        records: [record('g', 'A guide', { category: 'Guide', summary: 'S' })],
        breadcrumbs: null,
      })
    );
    expect(out).toContain('data-category="Guide"');
    expect(out).toContain('data-year="2026"');
    expect(out).not.toContain('All severities');
    const empty = html(h(EntriesIndexV2, { section: 'resources', records: [], breadcrumbs: null }));
    expect(empty).toContain('appear here when they are published');
  });

  it('entry detail drops unsafe download links', () => {
    const out = html(
      h(EntryDetailV2, {
        section: 'resources',
        record: record('g', 'A guide', {
          content: '## Step\nText',
          download: 'javascript:alert(1)',
        }),
        relatedServices: [],
        breadcrumbs: null,
      })
    );
    expect(out).not.toContain('javascript:');
    expect(out).not.toContain('Download this resource');
  });

  it('careers shows each role with its status and the general application when enabled', () => {
    const out = html(
      h(CareersIndexV2, {
        jobs: [record('eng', 'Security engineer', { department: 'Testing' }, 'paused')],
        settings: { general_applications: true },
        breadcrumbs: null,
      })
    );
    expect(out).toContain('href="/careers/eng"');
    expect(out).toContain('Applications paused');
    expect(out).toContain('href="/careers/general"');
  });

  it('jobIsOpen respects status, the accept switch and the deadline', () => {
    const job = (status: string, data: Record<string, unknown> = {}) =>
      record('j', 'J', data, status);
    expect(jobIsOpen(job('open'), '2026-06-01')).toBe(true);
    expect(jobIsOpen(job('paused'), '2026-06-01')).toBe(false);
    expect(jobIsOpen(job('open', { accept_applications: false }), '2026-06-01')).toBe(false);
    expect(jobIsOpen(job('open', { deadline: '2026-05-31' }), '2026-06-01')).toBe(false);
    expect(jobIsOpen(job('open', { deadline: '2026-06-01' }), '2026-06-01')).toBe(true);
  });
});
