/**
 * Pure SEO helpers: canonical paths, page titles and llms.txt. No server imports, so they
 * can be unit-tested directly (tests/seo.test.ts).
 */

/** `/a/b/` → `/a/b`, `` → `/`. Collapses repeated slashes. */
export function normalizePath(path: string) {
  const p = ('/' + path).replace(/\/{2,}/g, '/').replace(/\/+$/, '');
  return p || '/';
}

/**
 * The canonical path for a page. A record's `canonical_path` wins when it is a safe
 * same-site path (starts with one `/`, no scheme, no query). Otherwise the current path.
 * Seed data writes canonical paths with a trailing slash; the site serves without one.
 */
export function canonicalPathFor(path: string, data?: Record<string, unknown>) {
  const raw = typeof data?.canonical_path === 'string' ? data.canonical_path.trim() : '';
  if (raw && /^\/(?!\/)[^?#\s\\]*$/.test(raw)) return normalizePath(raw);
  return normalizePath(path);
}

/** True when the record says its content lives at another URL (a duplicate copy). */
export function isCanonicalElsewhere(path: string, data?: Record<string, unknown>) {
  return canonicalPathFor(path, data) !== normalizePath(path);
}

const BRAND = 'Xarmoured';
/** Already branded titles such as "Pricing | Xarmoured" or "Xarmoured — About" stay as they are. */
export function pageTitle(title: string, template?: string) {
  const t = title.trim();
  if (t.includes(BRAND)) return t;
  const tpl = template && template.includes('%s') ? template : `%s | ${BRAND}`;
  return tpl.replace('%s', t);
}

export type LlmsEntry = { title: string; path: string; summary?: string };
export type LlmsInput = {
  origin: string;
  company: string;
  description: string;
  services: LlmsEntry[];
  company_pages: LlmsEntry[];
  industries: LlmsEntry[];
  case_studies?: LlmsEntry[];
  resources: LlmsEntry[];
  research: LlmsEntry[];
};

function line(origin: string, e: LlmsEntry) {
  const summary = e.summary?.replace(/\s+/g, ' ').trim();
  return `- [${e.title.replace(/[[\]]/g, '')}](${origin}${normalizePath(e.path)})${summary ? `: ${summary}` : ''}`;
}

/** Builds /llms.txt (https://llmstxt.org) from published records, so links never drift. */
export function buildLlmsTxt(x: LlmsInput) {
  const out = [`# ${x.company}`, '', `> ${x.description.replace(/\s+/g, ' ').trim()}`, ''];
  out.push(
    `${x.company} does not publish invented clients, certifications, testimonials or results. It does not offer SOC, MDR, 24/7 monitoring, red teaming or infrastructure testing, and it does not operate a formal partner program. To request a scoped assessment, use ${x.origin}/assessment.`
  );
  const section = (heading: string, entries: LlmsEntry[]) => {
    if (!entries.length) return;
    out.push('', `## ${heading}`, ...entries.map((e) => line(x.origin, e)));
  };
  section('Services', x.services);
  section('Company and process', x.company_pages);
  section('Industries', x.industries);
  section('Case studies', x.case_studies ?? []);
  section('Guides and resources', x.resources);
  section(
    'Security research (public CVE disclosures; each entry shows researcher attribution where verified and links the public advisory)',
    x.research
  );
  out.push(
    '',
    '## Optional',
    line(x.origin, { title: 'Research index', path: '/research' }),
    line(x.origin, { title: 'Resources index', path: '/resources' }),
    line(x.origin, { title: 'Sitemap', path: '/sitemap.xml' }),
    ''
  );
  return out.join('\n');
}
