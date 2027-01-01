import { INDEXNOW_KEY } from './indexnow';
import { POLICY_SLUGS } from './policies';
/**
 * Public route validity, used by the proxy to return a real HTTP 404.
 *
 * Next.js streams dynamic responses, so a notFound() thrown while rendering is delivered as
 * HTTP 200 plus <meta name="robots" content="noindex"> (a "soft 404"). The documented fix is
 * to decide existence before rendering. This mirrors the routing rules of
 * src/app/(public)/[...path]/page.tsx and must be kept in step with them.
 *
 * It only ever returns 'missing' when the path cannot resolve; if in doubt it returns 'ok'
 * and the page itself decides.
 */
export type RouteIndex = {
  /** Slugs (and ids) of published CMS pages. */
  pages: string[];
  /** Published detail records per URL section, by slug and id. */
  details: Record<string, string[]>;
  /** `from` paths of published CMS redirects. */
  redirects: string[];
  /** Published CMS redirect rules, applied by the proxy (src/lib/redirects.ts). */
  rules?: { from: string; to: string; code?: string }[];
  /** Code-rendered sections switched off in site settings (see TOGGLEABLE_SECTIONS). */
  disabled?: string[];
};

/**
 * Code routes a site setting can switch off. The pages call notFound() when off, which streams as
 * a 200 soft 404, so the proxy must know: these sections always consult the index.
 */
export const TOGGLEABLE_SECTIONS = new Set(['labs', 'careers', 'research', 'sample-report']);

/** Which toggleable sections the settings switch off. Labs is opt-in; the rest are opt-out. */
export function disabledSections(settings: Record<string, unknown>): string[] {
  return [
    !settings.labs_enabled && 'labs',
    settings.careers_enabled === false && 'careers',
    settings.research_enabled === false && 'research',
    settings.sample_report_enabled === false && 'sample-report',
  ].filter((x): x is string => !!x);
}

export const DETAIL_SECTIONS = [
  'services',
  'research',
  'careers',
  'resources',
  'case-studies',
  'industries',
  'sample-report',
];

/** Top-level routes that the application renders itself, with or without CMS records. */
const CODE_ROUTES = new Set([
  'contact',
  'protocol',
  'partners',
  'assessment',
  'industries',
  'resources',
  'case-studies',
  'security',
  'services',
  'research',
  'careers',
  'methodology',
  'about',
  'sample-report',
  ...POLICY_SLUGS,
  'labs',
  'faq',
]);

const SKIP = ['/admin', '/api', '/auth', '/_next', '/.well-known'];

/** Files served from `public/`. tests/routing.test.ts keeps this list equal to the folder. */
export const PUBLIC_FILES = ['/logo.png', '/og-image.jpg', `/${INDEXNOW_KEY}.txt`];

/**
 * File-like routes rendered by src/app: route handlers and metadata files (icons). Exact, so a
 * removed icon 404s instead of rendering a page. tests/routing.test.ts keeps it equal to src/app.
 */
export const APP_FILE_ROUTES = [
  '/apple-icon.png',
  '/favicon.ico',
  '/icon.svg',
  '/llms.txt',
  '/robots.txt',
  '/sitemap.xml',
];

const FILES = new Set([...PUBLIC_FILES, ...APP_FILE_ROUTES]);

/** True for paths that name a real file the app serves. */
export function isKnownFile(path: string): boolean {
  return FILES.has(path);
}

export function classifyPath(
  pathname: string,
  index: RouteIndex,
  opts: { preview?: boolean } = {}
): 'ok' | 'missing' {
  if (opts.preview) return 'ok';
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return 'ok';
  if (SKIP.some((p) => path === p || path.startsWith(p + '/'))) return 'ok';
  const raw = path.split('/').filter(Boolean);
  if (index.redirects.includes(path)) return 'ok';
  let segments: string[];
  try {
    segments = raw.map(decodeURIComponent);
  } catch {
    return 'missing';
  }
  // Real files (public/, robots.txt, icons) are fine. Any other dotted path is not waved
  // through as "a file": it must resolve like a page, or it is a real 404 rather than a 200
  // page titled after the filename. CMS and detail slugs that contain a dot still resolve below.
  if (isKnownFile('/' + segments.join('/'))) return 'ok';
  if (raw.length > 2) return 'missing';
  const [section, slug] = segments;
  if (index.disabled?.includes(section)) return 'missing';
  if (segments.length === 1)
    return CODE_ROUTES.has(section) || index.pages.includes(section) ? 'ok' : 'missing';
  if (!DETAIL_SECTIONS.includes(section)) return 'missing';
  // Sample-report details are preview-only.
  if (section === 'sample-report') return 'missing';
  if (section === 'careers' && slug === 'general') return 'ok';
  return index.details[section]?.includes(slug) ? 'ok' : 'missing';
}
