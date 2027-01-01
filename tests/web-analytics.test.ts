import { describe, expect, it } from 'vitest';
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
