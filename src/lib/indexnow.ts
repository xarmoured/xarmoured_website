/**
 * IndexNow (https://www.indexnow.org): tells Bing and other participating engines which public
 * URLs changed, so they recrawl soon after an admin publishes (docs/v2/08-seo-aeo.md). Google does
 * not take part. No server imports, so the URL rules are unit-tested directly.
 */
import { canonicalPathFor, normalizePath } from './canonical';
import type { RecordData } from './modules';

/** Public by design: engines fetch /<key>.txt from the site to confirm who sent the request. */
export const INDEXNOW_KEY = 'c3a3c75eab5ebd29c2369b001d225014';
const ENDPOINT = 'https://api.indexnow.org/indexnow';

/** URL section of each module that has public detail pages, as in src/app/sitemap.ts. */
const SECTIONS: Record<string, string> = {
  services: '/services',
  research: '/research',
  jobs: '/careers',
  resources: '/resources',
  case_studies: '/case-studies',
  industries: '/industries',
  pages: '',
};

type Row = Pick<RecordData, 'slug' | 'data'>;

function pathFor(module: string, row: Row): string | undefined {
  if (module === 'faqs') return '/faq';
  if (!(module in SECTIONS)) return undefined;
  if (module === 'pages' && row.slug === 'home') return '/';
  const path = normalizePath(`${SECTIONS[module]}/${row.slug}`);
  return module === 'pages' ? canonicalPathFor(path, row.data) : path;
}

/**
 * Paths a save changed for the public. Pass a version only if visitors can (or could) see it:
 * the old one so removals and old slugs are recrawled, the new one so the page is. A draft or
 * private record therefore yields nothing, and its URL is never sent.
 */
export function changedPaths(module: string, before?: Row, after?: Row): string[] {
  const paths = [before, after].map((row) => row && pathFor(module, row));
  return [...new Set(paths.filter((p): p is string => !!p))];
}

/** Only the live HTTPS site announces changes: never demo, local or preview deployments. */
export function shouldNotify(origin: string, env: Record<string, string | undefined>) {
  return (
    env.NODE_ENV === 'production' &&
    env.XARMOURED_DEMO !== 'true' &&
    (!env.VERCEL_ENV || env.VERCEL_ENV === 'production') &&
    origin.startsWith('https://')
  );
}

/** Best effort: a failure is logged and never affects the save that caused it. */
export async function notifyIndexNow(origin: string, paths: string[]) {
  if (!paths.length || !shouldNotify(origin, process.env)) return;
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: new URL(origin).host,
        key: INDEXNOW_KEY,
        keyLocation: `${origin}/${INDEXNOW_KEY}.txt`,
        urlList: paths.map((p) => new URL(p, origin).toString()),
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.warn(`IndexNow answered ${res.status} for ${paths.join(', ')}`);
  } catch (e) {
    console.warn('IndexNow request failed:', e instanceof Error ? e.message : e);
  }
}
