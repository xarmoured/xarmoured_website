import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { changedPaths, INDEXNOW_KEY, notifyIndexNow, shouldNotify } from '../src/lib/indexnow';

const row = (slug: string, data = {}) => ({ slug, data });
const live = { NODE_ENV: 'production', VERCEL_ENV: 'production' };

describe('IndexNow', () => {
  it('serves the key file engines use to verify the site', () => {
    expect(readFileSync(`public/${INDEXNOW_KEY}.txt`, 'utf8').trim()).toBe(INDEXNOW_KEY);
  });
  it('maps records to their public paths', () => {
    expect(changedPaths('services', undefined, row('api'))).toEqual(['/services/api']);
    expect(changedPaths('jobs', undefined, row('intern'))).toEqual(['/careers/intern']);
    expect(changedPaths('case_studies', undefined, row('x'))).toEqual(['/case-studies/x']);
    expect(changedPaths('pages', undefined, row('home'))).toEqual(['/']);
    expect(changedPaths('pages', undefined, row('pricing'))).toEqual(['/pricing']);
    expect(changedPaths('faqs', undefined, row('any'))).toEqual(['/faq']);
  });
  it('sends the canonical URL of a duplicate page', () => {
    expect(
      changedPaths('pages', undefined, row('guide', { canonical_path: '/resources/guide/' }))
    ).toEqual(['/resources/guide']);
  });
  it('covers edits, renames and removals once each', () => {
    expect(changedPaths('research', row('a'), row('a'))).toEqual(['/research/a']);
    expect(changedPaths('research', row('old'), row('new'))).toEqual([
      '/research/old',
      '/research/new',
    ]);
    expect(changedPaths('research', row('a'), undefined)).toEqual(['/research/a']);
  });
  it('sends nothing for hidden records or modules without public pages', () => {
    expect(changedPaths('research', undefined, undefined)).toEqual([]);
    for (const m of ['leads', 'applications', 'settings', 'media', 'redirects'])
      expect(changedPaths(m, undefined, row('secret')), m).toEqual([]);
  });
  it('runs only on the live HTTPS site', () => {
    expect(shouldNotify('https://xarmoured.tech', live)).toBe(true);
    expect(shouldNotify('http://localhost:3000', live)).toBe(false);
    expect(shouldNotify('https://xarmoured.tech', { ...live, VERCEL_ENV: 'preview' })).toBe(false);
    expect(shouldNotify('https://xarmoured.tech', { ...live, XARMOURED_DEMO: 'true' })).toBe(false);
    expect(shouldNotify('https://xarmoured.tech', { NODE_ENV: 'development' })).toBe(false);
  });
  describe('request', () => {
    afterEach(() => {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    });
    it('sends absolute URLs with the key, and swallows failures', async () => {
      vi.stubEnv('NODE_ENV', 'production');
      vi.stubEnv('VERCEL_ENV', 'production');
      vi.stubEnv('XARMOURED_DEMO', 'false');
      const send = vi.fn().mockResolvedValue({ ok: true });
      vi.stubGlobal('fetch', send);
      await notifyIndexNow('https://xarmoured.tech', ['/services/api']);
      const body = JSON.parse(send.mock.calls[0][1].body);
      expect(body).toMatchObject({
        host: 'xarmoured.tech',
        key: INDEXNOW_KEY,
        urlList: ['https://xarmoured.tech/services/api'],
      });
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      send.mockRejectedValue(new Error('offline'));
      await expect(notifyIndexNow('https://xarmoured.tech', ['/'])).resolves.toBeUndefined();
    });
  });
});
