import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  APP_FILE_ROUTES,
  PUBLIC_FILES,
  TOGGLEABLE_SECTIONS,
  classifyPath,
  disabledSections,
  type RouteIndex,
} from '../src/lib/route-index';

const index: RouteIndex = {
  pages: ['pricing', 'faq', 'how-we-work', 'home', 'id-1', 'release-2.0'],
  details: {
    services: ['web-application-penetration-testing', 's-id'],
    research: ['unopim-rce', 'cve-2025.1234'],
    careers: ['security-engineer'],
    industries: ['saas', 'startups', 'ecommerce'],
    resources: [],
    'case-studies': [],
  },
  redirects: ['/old-page'],
};
const c = (p: string, preview = false) => classifyPath(p, index, { preview });

describe('classifyPath (real 404 decisions)', () => {
  it('accepts every code-rendered and CMS page route', () => {
    for (const p of [
      '/',
      '/services',
      '/industries',
      '/protocol',
      '/partners',
      '/about',
      '/methodology',
      '/security',
      '/assessment',
      '/research',
      '/pricing',
      '/faq',
      '/how-we-work',
      '/contact',
      '/privacy/',
      '/sample-report',
    ])
      expect(c(p), p).toBe('ok');
  });
  it('serves /faq from the FAQs module even without a CMS page record', () => {
    const empty = { pages: [], details: {}, redirects: [] };
    expect(classifyPath('/faq', empty)).toBe('ok');
    expect(classifyPath('/pricing', empty)).toBe('missing');
  });
  it('accepts published detail records and the general application', () => {
    expect(c('/services/web-application-penetration-testing')).toBe('ok');
    expect(c('/industries/ecommerce')).toBe('ok');
    expect(c('/research/unopim-rce')).toBe('ok');
    expect(c('/careers/security-engineer')).toBe('ok');
    expect(c('/careers/general')).toBe('ok');
  });
  it('never blocks admin, api, auth, well-known, static files or previews', () => {
    for (const p of [
      '/admin/login',
      '/api/submit',
      '/auth/callback',
      '/.well-known/security.txt',
      '/robots.txt',
      '/sitemap.xml',
      '/llms.txt',
      '/logo.png',
      '/og-image.jpg',
      '/icon.svg',
      '/apple-icon.png',
      '/favicon.ico',
    ])
      expect(c(p), p).toBe('ok');
    expect(c('/unpublished-draft', true)).toBe('ok');
  });
  it('honors published CMS redirects', () => {
    expect(c('/old-page')).toBe('ok');
  });
  it('returns missing for routes that cannot resolve', () => {
    for (const p of [
      '/nonexistent',
      '/services/does-not-exist',
      '/protocol/attack',
      '/about/team',
      '/a/b/c',
      '/industries/nope',
      '/sample-report/anything',
      '/%E0%A4%A',
    ])
      expect(c(p), p).toBe('missing');
  });
  it('returns missing for file-like paths that are not real files (no soft 404)', () => {
    for (const p of [
      '/definitely-not-here.png',
      // Removed in 2.3; must 404 rather than render a page.
      '/Bold%20Orange%20X%20Octagon%20Logo.png',
      // Replaced by icon.svg in 2.3.
      '/icon.png',
      '/wp-login.php',
      '/.env',
      '/old-logo.png',
      '/services/brochure.pdf',
      '/research/unopim-rce.html',
      '/assets/app.js',
    ])
      expect(c(p), p).toBe('missing');
  });
  it('still resolves CMS and detail slugs that contain a dot', () => {
    expect(c('/release-2.0')).toBe('ok');
    expect(c('/research/cve-2025.1234')).toBe('ok');
  });
});

describe('known file lists match what the app serves', () => {
  it('PUBLIC_FILES equals the files in public/', () => {
    const files = readdirSync('public', { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => '/' + relative('public', join(f.parentPath, f.name)).split(sep).join('/'));
    expect([...PUBLIC_FILES].sort()).toEqual(files.sort());
  });
  it('APP_FILE_ROUTES equals the file-like routes at the top of src/app', () => {
    const routes = readdirSync('src/app')
      .filter((name) => !name.startsWith('.') && !/\.(tsx|css)$/.test(name))
      .map((name) =>
        name === 'robots.ts' ? 'robots.txt' : name === 'sitemap.ts' ? 'sitemap.xml' : name
      )
      .filter((name) => name.includes('.'))
      .map((name) => `/${name}`);
    expect([...APP_FILE_ROUTES].sort()).toEqual(routes.sort());
    for (const r of routes) expect(c(r), r).toBe('ok');
  });
});

describe('sections switched off in settings', () => {
  it('labs is opt-in; careers, research and the sample report are opt-out', () => {
    expect(disabledSections({})).toEqual(['labs']);
    expect(disabledSections({ labs_enabled: true })).toEqual([]);
    expect(
      disabledSections({
        labs_enabled: true,
        careers_enabled: false,
        research_enabled: false,
        sample_report_enabled: false,
      })
    ).toEqual(['careers', 'research', 'sample-report']);
    for (const s of disabledSections({ careers_enabled: false, research_enabled: false }))
      expect(TOGGLEABLE_SECTIONS.has(s)).toBe(true);
  });

  it('a disabled section and its detail pages are a real 404, not a soft one', () => {
    const off = { ...index, disabled: ['labs', 'careers'] };
    expect(classifyPath('/labs', off)).toBe('missing');
    expect(classifyPath('/careers', off)).toBe('missing');
    expect(classifyPath('/careers/security-engineer', off)).toBe('missing');
    expect(classifyPath('/careers/general', off)).toBe('missing');
    // Other sections are unaffected, and previews still pass.
    expect(classifyPath('/research', off)).toBe('ok');
    expect(classifyPath('/labs', off, { preview: true })).toBe('ok');
    // With labs switched on it resolves as before.
    expect(classifyPath('/labs', { ...index, disabled: [] })).toBe('ok');
  });
});
