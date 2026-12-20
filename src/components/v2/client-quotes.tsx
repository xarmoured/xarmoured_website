// v2 ClientQuotes: what clients said, in their words. Quotes come only from published, public case
// studies (Admin > Case studies > testimonial), which are reviewed for permission before they go
// live. With none published the section does not render: there is no placeholder and no sample quote.
import { Markdown } from '@/components/markdown';
import type { RecordData } from '@/lib/modules';
import { SectionHead } from './section-head';
import { TextLink } from './text-link';

const text = (value: unknown) => String(value ?? '').trim();

export function clientQuotes(caseStudies: RecordData[]) {
  return caseStudies
    .filter((r) => text(r.data.testimonial))
    .sort(
      (a, b) =>
        Number(!!b.data.featured) - Number(!!a.data.featured) ||
        (Number(a.data.order) || 0) - (Number(b.data.order) || 0)
    )
    .slice(0, 3);
}

export function ClientQuotes({ caseStudies }: { caseStudies: RecordData[] }) {
  const quotes = clientQuotes(caseStudies);
  if (!quotes.length) return null;
  return (
    <section className="v2-block v2-tight" aria-labelledby="clients-title">
      <div className="v2-wrap">
        <SectionHead id="clients-title" title="From the teams we work with.">
          Published with permission. Each quote links to the work behind it.
        </SectionHead>
        <div className="v2-quotes">
          {quotes.map((r) => (
            <figure key={r.id}>
              <blockquote>
                <Markdown>{text(r.data.testimonial)}</Markdown>
              </blockquote>
              <figcaption>
                <strong>{text(r.data.customer) || 'Client name withheld'}</strong>
                {text(r.data.industry) && <span>{text(r.data.industry)}</span>}
                <TextLink href={`/case-studies/${r.slug}`} standalone>
                  Read the case study<span className="sr-only">: {r.title}</span>
                </TextLink>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
