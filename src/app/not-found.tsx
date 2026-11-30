import Link from 'next/link';
/**
 * Fallback only. Public and admin 404s are rendered by (public)/not-found.tsx and
 * admin/not-found.tsx inside their own layouts, and unknown URLs get a real 404 from the proxy
 * (src/lib/not-found-html.ts). No stylesheet is imported here on purpose: CSS imported by the
 * root not-found is preloaded on every route.
 */
export default function NotFound() {
  return (
    <main
      id="main"
      style={{ padding: '15vh 24px', fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}
    >
      <h1>This page isn’t here.</h1>
      <p>It may have moved, been archived, or isn’t published yet.</p>
      <Link href="/">Back to Xarmoured</Link>
    </main>
  );
}
