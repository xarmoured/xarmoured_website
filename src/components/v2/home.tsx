// v2 homepage (docs/v2/03-pages.md, Homepage). Answers four questions in order: what do you do,
// how, what do I get, and how do I start. Rendered by src/app/(public)/page.tsx when the design
// flag is on. The CMS homepage fields keep working; `eyebrow` is no longer shown. Defaults are the
// prototype's copy.
import { currentServices, researchAttribution } from '@/lib/capabilities';
import type { RecordData } from '@/lib/modules';
import { AttackPath } from './attack-path';
import { Button } from './button';
import { Markdown } from '@/components/markdown';
import { ClientQuotes } from './client-quotes';
import { CtaBand } from './cta-band';
import { FindingCard } from './finding-card';
import { IndexList, type IndexItem } from './index-list';
import { ProcessRail } from './process-rail';
import { overviewShot, SHOT_CAPTION } from './protocol-shots';
import { ReportFan } from './report-fan';
import { SectionHead } from './section-head';
import { ServiceArt } from './service-art';
import { Shot } from './shot';
import { SEVERITIES, Tag, type Severity } from './tag';
import { TextLink } from './text-link';

type Fields = Record<string, any>;

/** CMS headings use "\n" for line breaks; v2 headings break on width instead. */
const oneLine = (text: unknown, fallback: string) =>
  String(text || fallback)
    .replace(/\s*\n\s*/g, ' ')
    .trim();

/**
 * Two-tone headline (01-design-direction): the first sentence in ink, the second in steel, because
 * the two sentences are the two halves of the work. Split only between sentences, never inside one,
 * so a one-sentence CMS headline with a "\n" line break stays one colour.
 */
export function splitHeadline(text: string): [string, string] {
  const match = oneLine(text, '').match(/^(.+?[.!?])\s+(.+)$/);
  return match ? [match[1], match[2]] : [oneLine(text, ''), ''];
}

function severityOf(value: unknown): Severity | undefined {
  const v = String(value || '').toLowerCase();
  return (SEVERITIES as readonly string[]).includes(v) ? (v as Severity) : undefined;
}

export function HomeV2({
  fields: h,
  settings,
  services,
  research,
  caseStudies = [],
  faqs = [],
}: {
  fields: Fields;
  settings: Fields;
  services: RecordData[];
  research: RecordData[];
  /** Published, public case studies; those with a testimonial are quoted. */
  caseStudies?: RecordData[];
  /** Published FAQs; the first five are answered here. */
  faqs?: RecordData[];
}) {
  const [first, second] = splitHeadline(
    String(h.headline || 'We find the path in.\nThen we prove it’s closed.')
  );
  const serviceItems: IndexItem[] = services.length
    ? services.map((s) => ({
        href: `/services/${s.slug}`,
        art: <ServiceArt name={s.title} />,
        title: s.title,
        description: String(s.data.summary || ''),
        action: 'View scope',
      }))
    : currentServices.map((s) => ({
        href: '/services',
        art: <ServiceArt name={s.title} />,
        title: s.title,
        description: s.text,
        action: 'View scope',
      }));
  const researchItems: IndexItem[] = research.slice(0, 3).map((r) => {
    const severity = severityOf(r.data.severity);
    const fixed = r.data.fixed_version ? `Fixed in ${r.data.fixed_version}.` : '';
    return {
      href: `/research/${r.slug}`,
      lead: r.data.cve || r.data.advisory || undefined,
      title: r.title,
      description: fixed || String(r.data.summary || ''),
      meta: researchAttribution(r.data) || undefined,
      tag: severity ? <Tag severity={severity} /> : undefined,
    };
  });
  const showResearch =
    h.show_research !== false && settings.research_enabled !== false && researchItems.length > 0;
  const showSample = settings.sample_report_enabled !== false;

  return (
    <div className="v2-page v2-home">
      <section className="v2-hero band-ground" aria-labelledby="hero-title">
        <div className="v2-wrap v2-hero-grid">
          <div>
            <h1 id="hero-title">
              {first}
              {second && <span className="v2-hero-second"> {second}</span>}
            </h1>
            <p className="v2-lead">
              {h.summary ||
                'Manual penetration testing for web applications, APIs and Android apps. Every finding comes with evidence your engineers can reproduce, and a retest that confirms the fix.'}
            </p>
            <div className="v2-actions">
              <Button href={h.primary_url || '/assessment'}>
                {h.primary_label || 'Request an assessment'}
              </Button>
              <TextLink href={h.secondary_url || '#evidence'} standalone>
                {h.secondary_label || 'See what a finding looks like'}
              </TextLink>
            </div>
            <p className="v2-scope">
              <strong>Available now:</strong> web, API and Android testing, plus retesting
            </p>
          </div>
          <AttackPath />
        </div>
      </section>

      {h.show_services !== false && (
        <section className="v2-block" aria-labelledby="services-title">
          <div className="v2-wrap">
            <SectionHead
              id="services-title"
              title={oneLine(h.services_heading, 'Four services, one standard of evidence.')}
              tag={<Tag maturity="available" />}
            >
              Scope follows your system. Testing follows the paths an attacker could take through
              it.
            </SectionHead>
            <IndexList items={serviceItems} label="Services" />
          </div>
        </section>
      )}

      {h.show_lifecycle !== false && (
        <section className="v2-block v2-process" aria-labelledby="process-title">
          <div className="v2-wrap">
            <SectionHead id="process-title" title="Find the path. Close the loop.">
              Scanners point at possible weaknesses. Knowing whether one can be exploited takes
              context: who has access, what the system trusts, and what happens when that trust
              fails.
            </SectionHead>
            <ProcessRail
              copy={['scope', 'map', 'test', 'validate', 'report', 'remediate', 'retest'].map(
                (k) => h[`lifecycle_${k}`]
              )}
            />
            <p className="v2-after">
              <TextLink href="/methodology" standalone>
                How we test, step by step
              </TextLink>
            </p>
          </div>
        </section>
      )}

      <section className="v2-block" id="evidence" aria-labelledby="evidence-title">
        <div className="v2-wrap v2-evidence">
          <div>
            <h2 id="evidence-title" className="v2-h2">
              What you get is evidence, not a scanner export.
            </h2>
            <p className="v2-muted">
              Each finding records the conditions, how to reproduce it, what it actually exposes,
              how to fix it, and what happened when we tested the fix.
            </p>
            {showSample && (
              <>
                <ReportFan />
                <p className="v2-after">
                  <TextLink href="/sample-report" standalone>
                    See the full sample report
                  </TextLink>
                </p>
              </>
            )}
          </div>
          <FindingCard />
        </div>
      </section>

      <ClientQuotes caseStudies={caseStudies} />

      {showResearch && (
        <section className="v2-block v2-tight" aria-labelledby="research-title">
          <div className="v2-wrap">
            <SectionHead
              id="research-title"
              title={oneLine(h.research_heading, 'Published research.')}
            >
              Vulnerabilities reported to vendors. Each advisory says whether a fix exists and names
              its researcher.
            </SectionHead>
            <IndexList items={researchItems} label="Recent research" />
            <p className="v2-after">
              <TextLink href="/research" standalone>
                All research
              </TextLink>
            </p>
          </div>
        </section>
      )}

      {h.show_protocol !== false && (
        <section className="v2-block v2-showcase band-ground" aria-labelledby="protocol-title">
          <div className="v2-wrap">
            <div className="v2-protocol">
              <div>
                <h2 id="protocol-title">
                  Protocol: evidence that follows the fix all the way through.
                </h2>
                <p>
                  Our security engineering platform, available now. It follows the lifecycle of
                  every engagement: evidence, finding, remediation, retest, measured improvement.
                </p>
              </div>
              <TextLink href="/protocol" standalone>
                Take the Protocol tour
              </TextLink>
            </div>
            <Shot image={overviewShot} caption={SHOT_CAPTION} />
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="v2-block" aria-labelledby="questions-title">
          <div className="v2-wrap">
            <SectionHead id="questions-title" title="Questions to ask before you book a test.">
              Short answers to what teams ask first.
            </SectionHead>
            <div className="v2-faqs">
              {faqs.slice(0, 5).map((f) => (
                <details key={f.id}>
                  <summary>{f.title}</summary>
                  <div className="v2-prose">
                    <Markdown>{f.data.answer || ''}</Markdown>
                  </div>
                </details>
              ))}
            </div>
            <p className="v2-after">
              <TextLink href="/faq" standalone>
                All questions and answers
              </TextLink>
            </p>
          </div>
        </section>
      )}

      <CtaBand
        title={oneLine(h.final_cta, 'Have an application that needs testing?')}
        salesEmail={settings.sales_email}
        bookingUrl={settings.booking_url}
      />
    </div>
  );
}
