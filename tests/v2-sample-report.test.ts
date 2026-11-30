import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SampleReportV2, sizeLabel } from '../src/components/v2/sample-report';
import { reportSections } from '../src/lib/report-sections';

const report = (file: string) =>
  ({
    id: 'r',
    slug: 'r',
    title: 'Sample penetration test report',
    data: { file, version: '1.2', description: 'A redacted report.' },
    updated_at: '2026-03-01T00:00:00Z',
  }) as any;

describe('sizeLabel', () => {
  it('formats bytes for the download label', () => {
    expect(sizeLabel(95792)).toBe('94 KB');
    expect(sizeLabel(300)).toBe('1 KB');
    expect(sizeLabel(2.5 * 1024 * 1024)).toBe('2.5 MB');
    expect(sizeLabel(null)).toBe('');
    expect(sizeLabel(0)).toBe('');
  });
});

describe('SampleReportV2', () => {
  it('lists every report section in order and shows two labelled findings', () => {
    const html = renderToStaticMarkup(h(SampleReportV2, { breadcrumbs: null }));
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    const positions = reportSections.map(([name]) =>
      html.indexOf(`<h3>${name.replace('&', '&amp;')}</h3>`)
    );
    expect(positions.every((p) => p > 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    expect(html.match(/Illustrative finding, sample report format/g)).toHaveLength(2);
  });

  it('offers the download with its size when a report is published', () => {
    const html = renderToStaticMarkup(
      h(SampleReportV2, {
        breadcrumbs: null,
        report: report('https://files.example/sample.pdf'),
        bytes: 10162,
      })
    );
    expect(html).toContain('href="https://files.example/sample.pdf"');
    expect(html).toContain('Download the sample report (PDF, 10 KB)');
    expect(html).toContain('Version 1.2, updated 1 Mar 2026');
  });

  it('falls back to a request link when there is no usable file', () => {
    for (const r of [undefined, report('javascript:alert(1)')]) {
      const html = renderToStaticMarkup(h(SampleReportV2, { breadcrumbs: null, report: r }));
      expect(html).toContain('The full sample is not published yet.');
      expect(html).not.toContain('javascript:');
    }
  });
});
