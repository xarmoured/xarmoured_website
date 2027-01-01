import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { siteNav } from '../src/components/v2/site-header';
import { SiteFooter } from '../src/components/v2/site-footer';

const link = (title: string, destination: string, placement: string, order = 0) =>
  ({ id: title, slug: title, title, data: { destination, placement, order } }) as any;

describe('siteNav', () => {
  it('defaults to the v2 primary navigation', () => {
    expect(siteNav([], {}).map((n) => n.label)).toEqual([
      'Research',
      'Approach',
      'Products',
      'Company',
    ]);
    expect(siteNav([], { research_enabled: false }).map((n) => n.label)).not.toContain('Research');
  });

  it('lets CMS header links override, in order, without a plain Services link', () => {
    const nav = siteNav(
      [
        link('Two', '/two', 'header', 2),
        link('Services', '/services', 'header', 0),
        link('One', '/one', 'header', 1),
        link('Footer only', '/f', 'footer'),
      ],
      {}
    );
    expect(nav).toEqual([
      { label: 'One', href: '/one' },
      { label: 'Two', href: '/two' },
    ]);
  });
});

describe('SiteFooter', () => {
  const services = [{ id: 'api', slug: 'api', title: 'API security testing', data: {} }] as any;

  it('has the three columns, legal links and the theme switch', () => {
    const html = renderToStaticMarkup(
      h(SiteFooter, { settings: { country: 'India' }, links: [], services })
    );
    for (const title of ['Services', 'Explore', 'Company and contact'])
      expect(html).toContain(`>${title}</h2>`);
    for (const href of ['/services/api', '/faq', '/security', '/privacy', '/terms'])
      expect(html).toContain(`href="${href}"`);
    expect(html).toContain('Based in India.');
    expect(html).toContain('<legend>Theme</legend>');
    expect(html.match(/type="radio"/g)).toHaveLength(3);
  });

  it('shows all six social profiles as icons, in order', () => {
    const keys = ['linkedin', 'facebook', 'instagram', 'twitter', 'youtube', 'github'];
    const settings = Object.fromEntries(keys.map((k) => [k, `https://example.com/${k}`]));
    const html = renderToStaticMarkup(h(SiteFooter, { settings, links: [], services }));
    expect([...html.matchAll(/href="https:\/\/example\.com\/(\w+)"/g)].map((m) => m[1])).toEqual(
      keys
    );
  });

  it('respects settings and drops unsafe social links', () => {
    const html = renderToStaticMarkup(
      h(SiteFooter, {
        settings: {
          research_enabled: false,
          careers_enabled: false,
          github: 'https://github.com/example',
          linkedin: 'javascript:alert(1)',
        },
        links: [link('Status page', 'https://status.example', 'footer')],
        services,
      })
    );
    expect(html).not.toContain('href="/research"');
    expect(html).not.toContain('href="/careers"');
    expect(html).toContain('href="https://github.com/example"');
    // Social links are icons with the network's name as the accessible name, not visible text.
    expect(html).toMatch(/aria-label="GitHub"[^>]*><svg/);
    expect(html).not.toContain('>GitHub</a>');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('Status page');
  });
});
