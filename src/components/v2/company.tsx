// v2 About, generic CMS page and 404 (docs/v2/03-pages.md). Rendered from the public catch-all
// route and the public not-found page when the design flag is on.
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Markdown } from '@/components/markdown';
import { direction } from '@/lib/capabilities';
import type { RecordData } from '@/lib/modules';
import { BrandMarkSymbol } from './brand-mark';
import { CtaBand } from './cta-band';
import { overviewShot, SHOT_CAPTION } from './protocol-shots';
import { SectionHead } from './section-head';
import { Shot } from './shot';
import { Tag } from './tag';
import { TextLink } from './text-link';

type Fields = Record<string, any>;

const oneLine = (text: unknown) =>
  String(text || '')
    .replace(/\s*\n\s*/g, ' ')
    .trim();
const webLink = (v: unknown) => (/^https?:\/\//.test(String(v || '')) ? String(v) : '');

const PRINCIPLES: [string, string][] = [
  ['Investigate honestly.', 'State what was tested, what was observed and what remains uncertain.'],
  [
    'Make the work reproducible.',
    'Clear evidence is useful to both the engineer fixing a flaw and the reviewer assessing risk.',
  ],
  [
    'Share responsibly.',
    'Coordinate disclosure, respect confidentiality and publish only what is ready to be shared.',
  ],
  [
    'Finish the loop.',
    'Help teams understand the cause and verify remediation against the original failure.',
  ],
];

/**
 * About: a founder-led story told plainly. Who, why, what is available and what is in development,
 * labelled from capabilities.ts. People appear only when real team records are published.
 */
export function AboutV2({
  page,
  team,
  settings,
  breadcrumbs,
}: {
  page?: RecordData;
  team: RecordData[];
  settings: Fields;
  breadcrumbs: ReactNode;
}) {
  const title =
    oneLine(page?.data.headline || page?.title) ||
    'An independent, founder-led cybersecurity engineering company.';
  const summary =
    page?.data.summary ||
    settings.description ||
    'Xarmoured tests web applications, APIs and Android apps by hand, publishes the research it reports to vendors, and builds Protocol, its own security engineering platform.';
  return (
    <div className="v2-page">
      <section className="v2-block v2-page-top" aria-labelledby="about-title">
        <div className="v2-wrap">
          {breadcrumbs}
          <h1 id="about-title">{title}</h1>
          <p className="v2-lead-page">{summary}</p>
          {page?.data.content && (
            <div className="v2-prose v2-about-story">
              <Markdown>{page.data.content}</Markdown>
            </div>
          )}
        </div>
      </section>

      <section className="v2-block v2-tight" aria-labelledby="principles-title">
        <div className="v2-wrap">
          <SectionHead id="principles-title" title="Evidence first. Engineering throughout.">
            We care about the work behind the report: understanding a system, challenging its
            assumptions, and turning a finding into something an engineer can fix.
          </SectionHead>
          <dl className="v2-pairs">
            {PRINCIPLES.map(([t, p]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{p}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="v2-block v2-tight" aria-labelledby="direction-title">
        <div className="v2-wrap">
          <SectionHead id="direction-title" title="Honest about what exists today.">
            Offensive security is what we deliver today. Everything else is labelled by how far
            along it is.
          </SectionHead>
          <ul className="v2-direction">
            {direction.map((d) => (
              <li key={d.title}>
                <Tag maturity={d.maturity} />
                <h3>{d.href ? <Link href={d.href}>{d.title}</Link> : d.title}</h3>
                <p>{d.text}</p>
              </li>
            ))}
          </ul>
          <Shot image={overviewShot} caption={SHOT_CAPTION} className="v2-shot-spaced" />
        </div>
      </section>

      {team.length > 0 && (
        <section className="v2-block v2-tight" aria-labelledby="team-title">
          <div className="v2-wrap">
            <SectionHead id="team-title" title="The people doing the work." />
            <ul className="v2-team">
              {team.map((r) => {
                const links = (['linkedin', 'github', 'website'] as const)
                  .map((k) => [k, webLink(r.data[k])] as const)
                  .filter(([, href]) => href);
                return (
                  <li key={r.id}>
                    {webLink(r.data.photo) && (
                      // Team photos are CMS URLs on other hosts; next/image needs each host configured.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={webLink(r.data.photo)}
                        alt={`Photo of ${r.title}`}
                        width="96"
                        height="96"
                      />
                    )}
                    <h3>{r.title}</h3>
                    {r.data.role && <p className="v2-team-role">{r.data.role}</p>}
                    {r.data.bio && (
                      <div className="v2-prose">
                        <Markdown>{r.data.bio}</Markdown>
                      </div>
                    )}
                    {links.length > 0 && (
                      <p className="v2-link-row">
                        {links.map(([k, href]) => (
                          <a key={k} className="v2-link" href={href} rel="noopener noreferrer">
                            {k === 'linkedin' ? 'LinkedIn' : k === 'github' ? 'GitHub' : 'Website'}
                            <span className="sr-only">: {r.title}</span>
                          </a>
                        ))}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
      <CtaBand salesEmail={settings.sales_email} />
    </div>
  );
}

/**
 * Any page whose body is CMS Markdown: FAQ, pricing, how we work, deliverables, privacy, terms.
 * FAQ answers are written as "## Question" + answer in the CMS (08-seo-aeo, answer blocks), so the
 * questions become real h2s. Legal pages leave out the sales band.
 */
export function CmsPageV2({
  title,
  summary,
  content,
  fallback,
  salesEmail,
  cta = true,
  breadcrumbs,
}: {
  title: string;
  summary?: string;
  content?: string;
  /** Plain text shown when the CMS has no record yet. */
  fallback?: string;
  salesEmail?: string;
  cta?: boolean;
  breadcrumbs: ReactNode;
}) {
  return (
    <div className="v2-page">
      <article className="v2-block v2-page-top" aria-labelledby="page-title">
        <div className="v2-wrap">
          {breadcrumbs}
          <h1 id="page-title" className="v2-page-title">
            {oneLine(title)}
          </h1>
          {summary && <p className="v2-lead-page">{summary}</p>}
          <div className="v2-prose v2-page-body">
            {content ? <Markdown>{content}</Markdown> : fallback ? <p>{fallback}</p> : null}
          </div>
        </div>
      </article>
      {cta && <CtaBand salesEmail={salesEmail} />}
    </div>
  );
}

/** Group published FAQ records by category, keeping CMS order within and across groups. */
export function groupFaqs(faqs: RecordData[]) {
  const groups = new Map<string, RecordData[]>();
  for (const f of faqs) {
    const key = oneLine(f.data.category) || 'General';
    groups.set(key, [...(groups.get(key) || []), f]);
  }
  return [...groups.entries()];
}

/**
 * FAQ: the CMS page supplies the title and intro; the answers come from the FAQs module, grouped
 * by category. Each question is a native <details>, so it works without JavaScript.
 */
export function FaqPageV2({
  title,
  summary,
  content,
  faqs,
  salesEmail,
  breadcrumbs,
}: {
  title: string;
  summary?: string;
  content?: string;
  faqs: RecordData[];
  salesEmail?: string;
  breadcrumbs: ReactNode;
}) {
  const groups = groupFaqs(faqs);
  return (
    <div className="v2-page">
      <article className="v2-block v2-page-top" aria-labelledby="page-title">
        <div className="v2-wrap">
          {breadcrumbs}
          <h1 id="page-title" className="v2-page-title">
            {oneLine(title)}
          </h1>
          {summary && <p className="v2-lead-page">{summary}</p>}
          {content && (
            <div className="v2-prose v2-page-body">
              <Markdown>{content}</Markdown>
            </div>
          )}
          {groups.length ? (
            groups.map(([category, items]) => (
              <section className="v2-faq-group" key={category} aria-label={category}>
                {groups.length > 1 && <h2 className="v2-faq-heading">{category}</h2>}
                <div className="v2-faqs">
                  {items.map((f) => (
                    <details key={f.id} id={f.slug || undefined}>
                      <summary>{f.title}</summary>
                      <div className="v2-prose">
                        <Markdown>{f.data.answer || ''}</Markdown>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))
          ) : (
            <p className="v2-page-body">
              No questions are published yet.{' '}
              <TextLink href="/assessment">Ask us directly</TextLink>.
            </p>
          )}
        </div>
      </article>
      <CtaBand salesEmail={salesEmail} />
    </div>
  );
}

/** 404 on the black ground: the octagon, one sentence, three ways on. */
export function NotFoundV2() {
  return (
    <div className="v2-page">
      <section className="v2-notfound band-ground" aria-labelledby="notfound-title">
        <div className="v2-wrap">
          <BrandMarkSymbol className="v2-notfound-mark" />
          <h1 id="notfound-title">This page doesn’t exist.</h1>
          <p>It may have moved, been archived, or not be published yet.</p>
          <nav aria-label="Ways on" className="v2-link-row">
            <TextLink href="/services" standalone>
              Services
            </TextLink>
            <TextLink href="/research" standalone>
              Research
            </TextLink>
            <TextLink href="/assessment" standalone>
              Request an assessment
            </TextLink>
          </nav>
        </div>
      </section>
    </div>
  );
}
