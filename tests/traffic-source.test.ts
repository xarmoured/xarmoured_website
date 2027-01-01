import { describe, expect, it } from 'vitest';
import { isAiSource, isTrafficSource, trafficSource } from '../src/lib/traffic-source';

const from = (referrer: string, search = '') => trafficSource(referrer, 'xarmoured.tech', search);

describe('trafficSource', () => {
  it('recognises AI assistants', () => {
    expect(from('https://chatgpt.com/')).toBe('ai-chatgpt');
    expect(from('https://www.perplexity.ai/search/x')).toBe('ai-perplexity');
    expect(from('https://claude.ai/')).toBe('ai-claude');
    expect(from('https://copilot.microsoft.com/')).toBe('ai-copilot');
    expect(from('https://gemini.google.com/')).toBe('ai-gemini');
  });
  it('uses utm_source when the assistant hides the referrer', () => {
    expect(from('', '?utm_source=chatgpt.com')).toBe('ai-chatgpt');
    expect(from('', '?utm_source=newsletter')).toBe('direct');
  });
  it('groups search, social and other sites', () => {
    for (const u of ['https://www.google.com/', 'https://www.google.co.in/', 'https://google.de/'])
      expect(from(u), u).toBe('search');
    expect(from('https://www.bing.com/search')).toBe('search');
    expect(from('https://www.linkedin.com/feed')).toBe('social');
    expect(from('https://t.co/abc')).toBe('social');
    expect(from('https://nvd.nist.gov/vuln')).toBe('referral');
  });
  it('is not fooled by lookalike hosts', () => {
    expect(from('https://chatgpt.com.evil.example/')).toBe('referral');
    expect(from('https://notclaude.ai/')).toBe('referral');
    expect(from('https://docs.google.com/')).toBe('referral');
    expect(from('https://netflix.com/')).toBe('referral');
  });
  it('ignores navigation inside the site and handles a missing referrer', () => {
    expect(from('https://xarmoured.tech/pricing')).toBeUndefined();
    expect(from('')).toBe('direct');
    expect(from('not a url')).toBe('direct');
  });
  it('accepts only known categories from the browser', () => {
    expect(isTrafficSource('search')).toBe(true);
    for (const v of ['Website', 'toString', '<script>', 5, null, undefined])
      expect(isTrafficSource(v)).toBe(false);
    expect(isAiSource('ai-claude')).toBe(true);
    expect(isAiSource('search')).toBe(false);
  });
});
