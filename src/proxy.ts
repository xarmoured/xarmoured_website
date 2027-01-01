import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { findRedirect } from './lib/redirects';
import { classifyPath, TOGGLEABLE_SECTIONS, type RouteIndex } from './lib/route-index';
import { notFoundHtml } from './lib/not-found-html';
import { analyticsCsp } from './lib/web-analytics';
let routeIndex: { at: number; value: RouteIndex } | null = null;
let inflight: Promise<RouteIndex | null> | null = null;
/** Fetch the index; concurrent callers share one request. Returns null on any failure. */
function loadRouteIndex(origin: string): Promise<RouteIndex | null> {
  inflight ??= (async () => {
    try {
      const res = await fetch(new URL('/api/route-index', origin), {
        cache: 'no-store',
        signal: AbortSignal.timeout(1500),
      });
      if (!res.ok) return null;
      const value = (await res.json()) as RouteIndex;
      routeIndex = { at: Date.now(), value };
      return value;
    } catch {
      return null;
    }
  })().finally(() => {
    inflight = null;
  });
  return inflight;
}
/**
 * 'missing' only when the path certainly cannot resolve. Any lookup problem fails open, so an
 * index outage can never take pages down; the page then decides (and serves a soft 404).
 */
/** The index if it is under 10 s old, otherwise a fresh one; the last good copy on failure. */
async function currentIndex(origin: string) {
  if (routeIndex && Date.now() - routeIndex.at < 10_000) return routeIndex.value;
  return (await loadRouteIndex(origin)) ?? routeIndex?.value ?? null;
}
async function routeVerdict(request: NextRequest): Promise<'ok' | 'missing'> {
  const origin = request.nextUrl.origin;
  const pathname = request.nextUrl.pathname;
  const opts = { preview: request.nextUrl.searchParams.get('preview') === 'true' };
  // Paths that are certainly fine (home, api, static files, code-rendered routes) never need the
  // index. This also prevents the index request itself from recursing through the proxy.
  // Sections a setting can switch off are never "certainly fine": they need the index.
  const section = pathname.split('/').filter(Boolean)[0] || '';
  if (
    !TOGGLEABLE_SECTIONS.has(section) &&
    classifyPath(pathname, { pages: [], details: {}, redirects: [] }, opts) === 'ok'
  )
    return 'ok';
  const index = await currentIndex(origin);
  if (!index) return 'ok';
  const verdict = classifyPath(pathname, index, opts);
  // A just-published page must not 404. If the index is more than a second old, check once more
  // against a fresh copy. At most one index request per second per instance, however many
  // unknown URLs are requested.
  if (verdict === 'missing' && routeIndex && Date.now() - routeIndex.at >= 1000) {
    const latest = await loadRouteIndex(origin);
    if (latest) return classifyPath(pathname, latest, opts);
  }
  return verdict;
}
export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const analytics = analyticsCsp(request.nextUrl.pathname);
  const csp =
    "default-src 'self'; script-src 'self' 'nonce-" +
    nonce +
    "' https://challenges.cloudflare.com" +
    analytics.script +
    (process.env.NODE_ENV !== 'production' ? " 'unsafe-eval'" : '') +
    "; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https://*.supabase.co https://challenges.cloudflare.com" +
    analytics.connect +
    "; frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);
  let response = NextResponse.next({ request: { headers: requestHeaders } });
  const secure = (result: NextResponse) => {
    result.headers.set('X-Content-Type-Options', 'nosniff');
    result.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    result.headers.set('X-Frame-Options', 'DENY');
    result.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    result.headers.set('Content-Security-Policy', csp);
    if (
      request.nextUrl.pathname.startsWith('/admin') ||
      request.nextUrl.pathname.startsWith('/api/admin') ||
      request.nextUrl.searchParams.get('preview') === 'true'
    ) {
      result.headers.set('Cache-Control', 'private, no-store');
      result.headers.set('X-Robots-Tag', 'noindex, nofollow');
    }
    return result;
  };
  const configured =
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const demo = process.env.NODE_ENV !== 'production' && process.env.XARMOURED_DEMO === 'true';
  const pathname = request.nextUrl.pathname;
  // Sessions only matter where a signed-in user is involved: the workspace, its APIs, the auth
  // callback and private previews. Public pages read through the anonymous cached data layer,
  // so visitors' requests do no Supabase auth work (docs/v2/05-performance.md, F3).
  const needsSession =
    ['/admin', '/api/admin', '/auth'].some((p) => pathname === p || pathname.startsWith(p + '/')) ||
    request.nextUrl.searchParams.get('preview') === 'true';
  if (configured && !demo && needsSession) {
    const db = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll: (cs) => {
            cs.forEach(({ name, value }) => request.cookies.set(name, value));
            requestHeaders.set('cookie', request.headers.get('cookie') || '');
            response = NextResponse.next({ request: { headers: requestHeaders } });
            cs.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, {
                ...options,
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
              })
            );
          },
        },
      }
    );
    const { data, error } = await db.auth.getClaims();
    if (
      request.nextUrl.pathname.startsWith('/admin') &&
      !['/admin/login', '/admin/reset'].includes(request.nextUrl.pathname) &&
      (!data?.claims || error)
    )
      return secure(NextResponse.redirect(new URL('/admin/login', request.url)));
  }
  if (
    request.method === 'GET' &&
    !['/admin', '/api', '/_next', '/.well-known'].some(
      (p) => pathname === p || pathname.startsWith(p + '/')
    )
  ) {
    // CMS redirects come from the route index (served from the cached data layer and
    // invalidated on publish) instead of a direct Supabase request every few seconds.
    const rules = (await currentIndex(request.nextUrl.origin))?.rules;
    const target = rules?.length
      ? findRedirect(
          pathname,
          rules.map((data) => ({ data }))
        )
      : null;
    if (target) return secure(NextResponse.redirect(new URL(target.to, request.url), target.code));
  }
  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    (await routeVerdict(request)) === 'missing'
  )
    return secure(
      new NextResponse(notFoundHtml(), {
        status: 404,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Robots-Tag': 'noindex',
          'Cache-Control': 'no-store',
        },
      })
    );
  return secure(response);
}
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
