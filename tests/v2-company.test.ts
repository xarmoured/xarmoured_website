import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AboutV2, CmsPageV2, FaqPageV2, NotFoundV2, groupFaqs } from '../src/components/v2/company';
import { notFoundHtmlV2 } from '../src/lib/not-found-html';
import { BRAND_MARK_PATHS } from '../src/design/brand-mark-paths';
import { direction, maturityTagLabel } from '../src/lib/capabilities';

const record = (id: string, title: string, data: Record<string, unknown>) =>
  ({ id, slug: id, title, data }) as any;

describe('AboutV2', () => {
  it('labels every direction item and shows no team section without people', () => {
    const html = renderToStaticMarkup(h(AboutV2, { team: [], settings: {}, breadcrumbs: null }));
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    for (const d of direction) {
      expect(html).toContain(d.title);
      expect(html).toContain(maturityTagLabel[d.maturity]);
    }
    expect(html).not.toContain('team-title');
  });

  it('shows real team records with safe links only', () => {
    const html = renderToStaticMarkup(
      h(AboutV2, {
        team: [
          record('p', 'A. Person', {
            role: 'Founder',
            github: 'https://github.com/example',
            linkedin: 'javascript:alert(1)',
            photo: 'data:image/png;base64,xx',
          }),
        ],
        settings: {},
        breadcrumbs: null,
      })
    );
    expect(html).toContain('The people doing the work.');
    expect(html).toContain('href="https://github.com/example"');
    expect(html).not.toContain('javascript:');
    // The unsafe photo is dropped. Other sections may have images.
    expect(html.split('id="team-title"')[1]).not.toContain('<img');
  });
});

describe('CmsPageV2', () => {
  it('turns CMS "## Question" headings into h2s, with the CTA band unless turned off', () => {
    const html = renderToStaticMarkup(
      h(CmsPageV2, {
        title: 'Frequently\nasked questions',
        content: '## Do you test production?\nOnly with written approval.',
        breadcrumbs: null,
      })
    );
    expect(html).toContain(
      '<h1 id="page-title" class="v2-page-title">Frequently asked questions</h1>'
    );
    expect(html).toMatch(/<h2[^>]*>Do you test production\?/);
    expect(html).toContain('v2-cta');
    const legal = renderToStaticMarkup(
      h(CmsPageV2, {
        title: 'Privacy',
        fallback: 'Plain policy text.',
        cta: false,
        breadcrumbs: null,
      })
    );
    expect(legal).toContain('<p>Plain policy text.</p>');
    expect(legal).not.toContain('v2-cta');
  });
});

describe('404', () => {
  it('page and proxy document say the same thing and offer the same three links', () => {
    const page = renderToStaticMarkup(h(NotFoundV2));
    const doc = notFoundHtmlV2();
    for (const html of [page, doc]) {
      expect(html).toContain('This page doesn’t exist.');
      for (const href of ['/services', '/research', '/assessment'])
        expect(html).toContain(`href="${href}"`);
    }
    expect(doc).toContain('<meta name="robots" content="noindex">');
    expect(doc).not.toContain('<script');
    for (const p of BRAND_MARK_PATHS) expect(doc).toContain(p.d);
  });
});

describe('FaqPageV2', () => {
  const faqs = [
    record('a', 'What does an assessment include?', {
      answer: 'Scope **and** testing.',
      category: 'General',
    }),
    record('b', 'Do you test APIs?', { answer: 'Yes.', category: 'API Security' }),
    record('c', 'Can you retest?', { answer: 'Yes.', category: 'General' }),
  ];

  it('groups by category in CMS order', () => {
    expect(groupFaqs(faqs).map(([k, v]) => [k, v.map((f) => f.id)])).toEqual([
      ['General', ['a', 'c']],
      ['API Security', ['b']],
    ]);
  });

  it('renders every question as a details element with its answer', () => {
    const html = renderToStaticMarkup(h(FaqPageV2, { title: 'FAQs', faqs, breadcrumbs: null }));
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html.match(/<details/g)).toHaveLength(3);
    expect(html).toContain('<strong>and</strong>');
    expect(html).toContain('>API Security</h2>');
  });

  it('shows a way to ask when nothing is published', () => {
    const html = renderToStaticMarkup(h(FaqPageV2, { title: 'FAQs', faqs: [], breadcrumbs: null }));
    expect(html).not.toContain('<details');
    expect(html).toContain('href="/assessment"');
  });
});
