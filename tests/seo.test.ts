import { describe, expect, it } from 'vitest';
import {
  buildLlmsTxt,
  canonicalPathFor,
  isCanonicalElsewhere,
  normalizePath,
  pageTitle,
} from '../src/lib/canonical';

describe('canonical paths', () => {
  it('normalizes trailing and repeated slashes', () => {
    expect(normalizePath('/faq/')).toBe('/faq');
    expect(normalizePath('')).toBe('/');
    expect(normalizePath('/')).toBe('/');
    expect(normalizePath('//resources//guide/')).toBe('/resources/guide');
  });
  it('uses a safe canonical_path from the record', () => {
    expect(
      canonicalPathFor('/prepare-for-penetration-test', {
        canonical_path: '/resources/prepare-for-penetration-test/',
      })
    ).toBe('/resources/prepare-for-penetration-test');
    expect(canonicalPathFor('/faq', { canonical_path: '/faq/' })).toBe('/faq');
  });
  it('ignores unsafe or missing canonical_path values', () => {
    for (const canonical_path of [
      'https://evil.example/x',
      '//evil.example/x',
      'resources/x',
      '/x?y=1',
      '/x#y',
      '/a b',
      '',
      42,
    ])
      expect(canonicalPathFor('/faq', { canonical_path }), String(canonical_path)).toBe('/faq');
    expect(canonicalPathFor('/faq/')).toBe('/faq');
  });
  it('detects duplicate copies only when the canonical is elsewhere', () => {
    expect(
      isCanonicalElsewhere('/saas-security-testing', { canonical_path: '/industries/saas/' })
    ).toBe(true);
    expect(isCanonicalElsewhere('/pricing', { canonical_path: '/pricing/' })).toBe(false);
    expect(isCanonicalElsewhere('/pricing', {})).toBe(false);
  });
});

describe('page titles', () => {
  it('appends one brand suffix in a single format', () => {
    expect(pageTitle('Services')).toBe('Services | Xarmoured');
    expect(pageTitle('Services', '%s — Xarmoured')).toBe('Services — Xarmoured');
    expect(pageTitle('Services', 'no placeholder')).toBe('Services | Xarmoured');
  });
  it('leaves already branded titles alone', () => {
    expect(pageTitle('Penetration Testing FAQs | Xarmoured')).toBe(
      'Penetration Testing FAQs | Xarmoured'
    );
    expect(pageTitle('About Xarmoured')).toBe('About Xarmoured');
  });
});

describe('llms.txt', () => {
  const text = buildLlmsTxt({
    origin: 'https://xarmoured.tech',
    company: 'Xarmoured',
    description: 'An India-based\n penetration testing company.',
    services: [
      { title: 'API Security Testing', path: '/services/api-security-testing/', summary: 'BOLA' },
    ],
    company_pages: [{ title: 'FAQ', path: '/faq' }],
    industries: [],
    resources: [{ title: 'Guide [draft]', path: '/resources/guide' }],
    research: [],
  });
  it('links the canonical origin without trailing slashes', () => {
    expect(text).toContain(
      '- [API Security Testing](https://xarmoured.tech/services/api-security-testing): BOLA'
    );
    expect(text).not.toMatch(/www\.|\/\)/);
  });
  it('omits empty sections and keeps the summary on one line', () => {
    expect(text).not.toContain('## Industries');
    expect(text).not.toContain('## Security research');
    expect(text).toContain('> An India-based penetration testing company.');
    expect(text).toContain('- [Guide draft](https://xarmoured.tech/resources/guide)');
  });
});
