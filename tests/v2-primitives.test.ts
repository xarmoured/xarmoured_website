import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Button, IndexList, Panel, SectionHead, Tag, TextLink } from '../src/components/v2';
import { maturityTagLabel } from '../src/lib/capabilities';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

describe('v2 primitives', () => {
  it('Button renders a link or a real button, with no arrow icon', () => {
    const link = html(
      h(Button, { href: '/assessment', event: 'booking_click', children: 'Request an assessment' })
    );
    expect(link).toMatch(/^<a [^>]*href="\/assessment"/);
    expect(link).toContain('class="v2-button"');
    expect(link).toContain('data-event="booking_click"');
    expect(link).not.toContain('<svg');
    const button = html(h(Button, { type: 'submit', children: 'Send request' }));
    expect(button).toMatch(/^<button type="submit" class="v2-button"/);
    expect(html(h(Button, { children: 'Open' }))).toContain('type="button"');
  });

  it('TextLink is standalone only when asked', () => {
    expect(html(h(TextLink, { href: '/methodology', children: 'How we work' }))).toContain(
      'class="v2-link"'
    );
    expect(
      html(h(TextLink, { href: '/methodology', standalone: true, children: 'How we work' }))
    ).toContain('v2-link-standalone');
  });

  it('Tag text comes from capabilities.ts in sentence case and states the meaning', () => {
    for (const m of ['available', 'development', 'planned'] as const) {
      const tag = html(h(Tag, { maturity: m }));
      expect(tag).toContain(maturityTagLabel[m]);
      expect(tag).toContain('<i aria-hidden="true"></i>');
      expect(maturityTagLabel[m]).toMatch(/^[A-Z][^A-Z]*$/);
    }
    expect(html(h(Tag, { severity: 'high' }))).toContain('data-value="high"');
    expect(html(h(Tag, { severity: 'high' }))).toContain('>High</span>');
  });

  it('Panel and SectionHead render the right elements', () => {
    expect(html(h(Panel, { as: 'section', labelledBy: 'f', children: 'x' }))).toBe(
      '<section class="v2-panel" aria-labelledby="f">x</section>'
    );
    expect(html(h(SectionHead, { title: 'Services', id: 's', children: 'One sentence.' }))).toBe(
      '<div class="v2-section-head"><h2 id="s">Services</h2><p>One sentence.</p></div>'
    );
    expect(html(h(SectionHead, { title: 'Only a title', level: 3 }))).not.toContain('<p>');
  });

  it('IndexList makes each row one link with a heading inside', () => {
    const list = html(
      h(IndexList, {
        label: 'Research',
        items: [
          {
            href: '/research/unopim-rce',
            lead: 'CVE-2025-0000',
            title: 'Remote code execution in UnoPim',
            description: 'Fixed in 0.2.1.',
            tag: h(Tag, { severity: 'critical' }),
            action: 'Read the write-up',
          },
          { href: '/services/api', title: 'API security testing' },
        ],
      })
    );
    expect(list).toContain('<ul class="v2-index" aria-label="Research">');
    expect(list.match(/<a /g)).toHaveLength(2);
    expect(list).toMatch(/<a [^>]*href="\/research\/unopim-rce"[^>]*>.*<h3>Remote code execution/);
    expect(list).toContain('<span class="v2-index-lead">CVE-2025-0000</span>');
    // A row with neither tag nor action has no empty end column.
    expect(list.split('</li>')[1]).not.toContain('v2-index-end');
  });
});
