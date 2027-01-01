// Google Analytics 4 and Microsoft Clarity settings, shared by the loader
// (src/components/web-analytics.tsx) and the CSP (src/proxy.ts). Each tool stays off, and its
// hosts stay out of the CSP, until its ID is set. NEXT_PUBLIC_ values are fixed at build time.
const validId = (value: string | undefined, pattern: RegExp) => {
  const id = value?.trim() || '';
  return pattern.test(id) ? id : '';
};
/** GA4 measurement ID, like G-AB12CD34EF. */
export const gaId = validId(process.env.NEXT_PUBLIC_GA_ID, /^G-[A-Z0-9]+$/);
/** Clarity project ID, the short code at the end of the tag URL. */
export const clarityId = validId(process.env.NEXT_PUBLIC_CLARITY_ID, /^[a-z0-9]+$/);

/** Names of the switched-on tools, for the cookie banner and the policies. */
export const analyticsTools = [gaId && 'Google Analytics', clarityId && 'Microsoft Clarity'].filter(
  Boolean
) as string[];

/** Extra CSP sources for a path. The workspace never loads third-party analytics. */
export function analyticsCsp(pathname: string, ids = { gaId, clarityId }) {
  const script: string[] = [];
  const connect: string[] = [];
  if (!/^\/(admin|api|auth)(\/|$)/.test(pathname)) {
    if (ids.gaId) {
      script.push('https://www.googletagmanager.com');
      connect.push(
        'https://www.googletagmanager.com',
        'https://*.google-analytics.com',
        'https://*.analytics.google.com'
      );
    }
    if (ids.clarityId) {
      script.push('https://*.clarity.ms');
      connect.push('https://*.clarity.ms', 'https://c.bing.com');
    }
  }
  const sources = (list: string[]) => list.map((s) => ' ' + s).join('');
  return { script: sources(script), connect: sources(connect) };
}
