import { afterEach, describe, expect, it, vi } from 'vitest';
import { analyticsCsp } from '../src/lib/web-analytics';

const both = { gaId: 'G-TEST123', clarityId: 'abc123' };

describe('analyticsCsp', () => {
  it('adds nothing until an ID is configured', () => {
    expect(analyticsCsp('/', { gaId: '', clarityId: '' })).toEqual({ script: '', connect: '' });
  });
  it('allows only the configured tool', () => {
    const csp = analyticsCsp('/', { ...both, clarityId: '' });
    expect(csp.script).toBe(' https://www.googletagmanager.com');
    expect(csp.connect).not.toContain('clarity');
  });
  it('keeps analytics out of the workspace', () => {
    for (const path of ['/admin', '/admin/leads', '/api/submit', '/auth/callback'])
      expect(analyticsCsp(path, both)).toEqual({ script: '', connect: '' });
    expect(analyticsCsp('/assessment', both).script).toContain('https://*.clarity.ms');
  });
});

describe('consent and policies follow the configured tools', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });
  const load = async (ga: string, clarity: string) => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_GA_ID', ga);
    vi.stubEnv('NEXT_PUBLIC_CLARITY_ID', clarity);
    const { policyContent } = await import('../src/lib/policies');
    const { choiceFrom } = await import('../src/lib/consent');
    return { text: policyContent('privacy', {}) + policyContent('cookies', {}), choiceFrom };
  };
  it('names no outside tool while both are off', async () => {
    const { text } = await load('', '');
    expect(text).not.toMatch(/Google Analytics|Clarity/);
    expect(text).toContain('not an outside analytics company');
  });
  it('discloses both tools and asks again once they are on', async () => {
    const { text, choiceFrom } = await load('G-TEST123', 'abc123');
    expect(text).toContain('**Google Analytics**');
    expect(text).toContain('**Microsoft Clarity**');
    expect(text).not.toMatch(/not an outside analytics company|undefined/);
    expect(choiceFrom('xa-consent=yes')).toBe('');
    expect(choiceFrom('xa-consent-tools=yes')).toBe('yes');
  });
});
