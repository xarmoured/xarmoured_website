import { readFile } from 'node:fs/promises';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Records every query the anonymous client builds.
const calls: { method: string; args: unknown[] }[] = [];
let result: { data: unknown; error: unknown } = { data: [], error: null };
const query: Record<string, unknown> = {};
for (const method of ['from', 'select', 'eq', 'is', 'in', 'order', 'limit'])
  query[method] = (...args: unknown[]) => (calls.push({ method, args }), query);
query.then = (resolve: (v: unknown) => void) => resolve(result);
const rpc = vi.fn(async () => result);
const createClient = vi.fn((..._args: unknown[]) => ({ from: query.from, rpc }));
const cached: { key: string[]; options: { tags: string[]; revalidate: number } }[] = [];
const revalidateTag = vi.fn();

vi.mock('server-only', () => ({}));
vi.mock('@supabase/supabase-js', () => ({ createClient }));
vi.mock('next/cache', () => ({
  revalidateTag,
  unstable_cache: (fn: () => unknown, key: string[], options: never) => {
    cached.push({ key, options });
    return fn;
  },
}));

process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key-must-not-be-used';
const data = await import('../src/lib/public-data');

beforeEach(() => {
  calls.length = 0;
  result = { data: [], error: null };
  createClient.mockClear();
  revalidateTag.mockClear();
});

describe('public data layer', () => {
  it('reads with the anonymous key only, without a session', async () => {
    await data.cachedPublicRecords('services');
    expect(createClient).toHaveBeenCalledWith('https://example.supabase.co', 'anon-key', {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    expect(JSON.stringify(createClient.mock.calls)).not.toContain('service-key');
  });
  it('asks only for published, non-deleted records of one module', async () => {
    await data.cachedPublicRecords('research');
    expect(calls).toContainEqual({ method: 'from', args: ['records'] });
    expect(calls).toContainEqual({ method: 'eq', args: ['module', 'research'] });
    expect(calls).toContainEqual({ method: 'is', args: ['deleted_at', null] });
    expect(calls).toContainEqual({ method: 'in', args: ['status', ['published']] });
  });
  it('uses job statuses for jobs', async () => {
    await data.cachedPublicRecords('jobs');
    expect(calls).toContainEqual({ method: 'in', args: ['status', ['open', 'paused', 'closed']] });
  });
  it('tags each module so writes can invalidate it', async () => {
    await data.cachedPublicRecords('pages');
    const entry = cached.find((c) => c.key.join() === 'public-records,pages');
    expect(entry?.options.tags).toEqual(['records:pages']);
    expect(entry?.options.revalidate).toBeGreaterThan(0);
    expect(cached.find((c) => c.key[0] === 'public-site-settings')?.options.tags).toEqual([
      'records:settings',
    ]);
  });
  it('throws on database errors so failures are never cached', async () => {
    result = { data: null, error: { message: 'boom' } };
    await expect(data.cachedPublicRecords('faqs')).rejects.toThrow('Unable to load records');
  });
  it('invalidates each module once, without serving stale data', () => {
    data.revalidatePublic('services', 'redirects', 'services');
    expect(revalidateTag.mock.calls).toEqual([
      ['records:services', { expire: 0 }],
      ['records:redirects', { expire: 0 }],
    ]);
  });
  it('never reads cookies or headers inside the cached layer', async () => {
    const source = await readFile('src/lib/public-data.ts', 'utf8');
    const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(code).not.toMatch(/cookies\(|headers\(|next\/headers|SERVICE_ROLE/);
  });
});
