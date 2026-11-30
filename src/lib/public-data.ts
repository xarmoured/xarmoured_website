import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { revalidateTag, unstable_cache } from 'next/cache';
import { cache } from 'react';
import type { RecordData } from './modules';

/**
 * Cached reads of published content for the public site (docs/v2/05-performance.md, F1).
 *
 * Safety rules:
 * - Only the anonymous client is used here, never a cookie-bound one, so a cached result is
 *   exactly what any visitor may see. RLS (`public_content` policy) limits anonymous reads to
 *   published records; drafts cannot enter this cache.
 * - Never call cookies() or headers() inside these functions.
 *
 * Invalidation: every admin write calls revalidatePublic(module). REVALIDATE_SECONDS is only a
 * safety net for writes made outside the app (SQL patches, scripts/initialize.mjs).
 *
 * This uses unstable_cache because 'use cache' needs Cache Components enabled app-wide, which
 * is decided together with the CSP approach (05, F2). Moving to 'use cache' + cacheTag only
 * changes this file.
 */
const REVALIDATE_SECONDS = 300;
const COLUMNS = 'id,module,title,slug,status,data,created_at,updated_at,published_at,deleted_at';

export const publicTag = (module: string) => `records:${module}`;

function anonymous() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

const readers = new Map<string, () => Promise<RecordData[]>>();
function reader(module: string) {
  let read = readers.get(module);
  if (!read) {
    read = unstable_cache(
      async () => {
        const { data, error } = await anonymous()
          .from('records')
          .select(COLUMNS)
          .eq('module', module)
          .is('deleted_at', null)
          .in('status', module === 'jobs' ? ['open', 'paused', 'closed'] : ['published'])
          .order('created_at', { ascending: false })
          .limit(1000);
        // Throwing keeps failures out of the cache.
        if (error) throw new Error('Unable to load records. Check database setup.');
        return (data || []) as RecordData[];
      },
      ['public-records', module],
      { tags: [publicTag(module)], revalidate: REVALIDATE_SECONDS }
    );
    readers.set(module, read);
  }
  return read;
}

/** Published records of one module, cached across requests and de-duplicated per request. */
export const cachedPublicRecords = cache(async (module: string): Promise<RecordData[]> =>
  reader(module)()
);

const settingsReader = unstable_cache(
  async () => {
    const { data, error } = await anonymous().rpc('public_site_settings');
    if (error) throw new Error('Unable to load company settings. Apply the database migrations.');
    return (data || {}) as Record<string, any>;
  },
  ['public-site-settings'],
  { tags: [publicTag('settings')], revalidate: REVALIDATE_SECONDS }
);

/** The public projection of site settings (RPC public_site_settings), cached. */
export const cachedPublicSettings = cache(async () => settingsReader());

/**
 * Call after a successful write to any of these modules. `expire: 0` makes the next request
 * fetch fresh data instead of being served stale, so an unpublished record disappears at once.
 */
export function revalidatePublic(...modules: string[]) {
  for (const m of new Set(modules)) revalidateTag(publicTag(m), { expire: 0 });
}
