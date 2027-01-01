import { listRecords, siteSettings } from '@/lib/server';
import { seoSettings, siteOrigin } from '@/lib/seo';
import { POLICY_SLUGS } from '@/lib/policies';
import { buildLlmsTxt, isCanonicalElsewhere, type LlmsEntry } from '@/lib/canonical';
export const dynamic = 'force-dynamic';

const DEFAULT_DESCRIPTION =
  'Xarmoured is an independent, founder-led cybersecurity engineering company based in India and working remotely. Its available services are manual-first penetration testing for web applications, APIs and Android applications, with evidence-led reporting, remediation guidance and retesting. Its security engineering platform, Protocol, is available: it connects offensive assessments, defensive validation and security intelligence on one evidence record, from finding to verified fix. Defensive engineering services are in development.';

/** CMS page slugs that are rendered by code routes or are legal pages, not listed here. */
const SKIP_PAGES = new Set<string>([
  'home',
  'about',
  'methodology',
  'assessment',
  'contact',
  'resources',
  'industries',
  ...POLICY_SLUGS,
  'services',
  'research',
  'careers',
  'security',
  'sample-report',
  'protocol',
  'partners',
  'labs',
]);

export async function GET() {
  const [origin, settings, seo, services, pages, industries, resources, research, caseStudies] =
    await Promise.all([
      siteOrigin(),
      siteSettings(),
      seoSettings(),
      listRecords('services', true),
      listRecords('pages', true),
      listRecords('industries', true),
      listRecords('resources', true),
      listRecords('research', true),
      listRecords('case_studies', true),
    ]);
  const summary = (r: { data: Record<string, any> }) =>
    r.data.seo_description || r.data.summary || undefined;
  const companyPages: LlmsEntry[] = [
    {
      title: 'Protocol',
      path: '/protocol',
      summary:
        'the security engineering platform: evidence, findings, retests, attack exercises and detection validation on one record (available now)',
    },
    {
      title: 'Partners and collaboration',
      path: '/partners',
      summary: 'case-by-case collaboration; no formal partner program',
    },
    { title: `About ${settings.company || 'Xarmoured'}`, path: '/about' },
    {
      title: 'Methodology',
      path: '/methodology',
      summary: 'scope, map, test, validate, report, remediate, retest',
    },
    ...(settings.sample_report_enabled !== false
      ? [{ title: 'Sample report', path: '/sample-report' }]
      : []),
    ...pages
      .filter((r) => !SKIP_PAGES.has(r.slug) && !isCanonicalElsewhere(`/${r.slug}`, r.data))
      .map((r) => ({ title: r.title, path: `/${r.slug}`, summary: summary(r) })),
    { title: 'Request an assessment', path: '/assessment' },
  ];
  const text = buildLlmsTxt({
    origin,
    company: settings.company || 'Xarmoured',
    description: seo.organization || DEFAULT_DESCRIPTION,
    services: services.map((r) => ({
      title: r.title,
      path: `/services/${r.slug}`,
      summary: summary(r),
    })),
    company_pages: companyPages,
    industries: industries.map((r) => ({
      title: r.title,
      path: `/industries/${r.slug}`,
      summary: summary(r),
    })),
    case_studies: caseStudies.map((r) => ({
      title: r.title,
      path: `/case-studies/${r.slug}`,
      summary: summary(r),
    })),
    resources: resources.map((r) => ({
      title: r.title,
      path: `/resources/${r.slug}`,
      summary: summary(r),
    })),
    research:
      settings.research_enabled === false
        ? []
        : research.map((r) => ({ title: r.title, path: `/research/${r.slug}` })),
  });
  return new Response(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
