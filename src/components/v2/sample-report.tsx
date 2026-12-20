// v2 sample report page (docs/v2/03-pages.md, Sample report): a page, not just a PDF link. The
// report's structure as a numbered contents list (it is a real order), two complete illustrative
// findings, then the PDF download with its file size when it can be read.
import type { ReactNode } from 'react';
import { reportSections } from '@/lib/report-sections';
import type { RecordData } from '@/lib/modules';
import { Button } from './button';
import { CtaBand } from './cta-band';
import { FindingCard, INVOICE_IDOR, RESET_TOKEN_REUSE } from './finding-card';
import { Panel } from './panel';
import { ReportFan } from './report-fan';
import { SectionHead } from './section-head';
import { TextLink } from './text-link';

/** "PDF, 10 KB" style label for a byte count; empty when unknown. */
export function sizeLabel(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function SampleReportV2({
  report,
  bytes,
  salesEmail,
  breadcrumbs,
  previewBanner,
}: {
  report?: RecordData;
  /** Size of the PDF, read by the route with a HEAD request; omitted when unknown. */
  bytes?: number | null;
  salesEmail?: string;
  breadcrumbs: ReactNode;
  previewBanner?: ReactNode;
}) {
  const size = sizeLabel(bytes);
  const file = String(report?.data.file || '');
  const updated = report?.updated_at
    ? new Date(report.updated_at).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : '';
  return (
    <div className="v2-page">
      {previewBanner}
      <section className="v2-block v2-page-top" aria-labelledby="report-title">
        <div className="v2-wrap">
          {breadcrumbs}
          <SectionHead id="report-title" level={1} title="Sample report">
            What you receive at the end of an engagement: its structure, two findings written the
            way every finding is written, and the full sample to download.
          </SectionHead>

          <ReportFan />

          <section className="v2-report-contents" aria-labelledby="contents-title">
            <h2 id="contents-title">What a report contains</h2>
            <ol>
              {reportSections.map(([name, line, text, items]) => (
                <li key={name}>
                  <h3>{name}</h3>
                  <p>
                    <strong>{line}</strong> {text}
                  </p>
                  <p className="v2-report-items">{items.join(' · ')}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </section>

      <section className="v2-block v2-tight" aria-labelledby="findings-title">
        <div className="v2-wrap">
          <SectionHead id="findings-title" title="Two findings in report format.">
            Each finding records the conditions, how to reproduce it, what it exposes, how to fix
            it, and what happened when we tested the fix. Both are illustrative.
          </SectionHead>
          <div className="v2-findings">
            <FindingCard id="finding-idor" finding={INVOICE_IDOR} />
            <FindingCard id="finding-reset" finding={RESET_TOKEN_REUSE} />
          </div>
        </div>
      </section>

      <section className="v2-block v2-tight" aria-labelledby="download-title">
        <div className="v2-wrap">
          <Panel className="v2-download">
            {report && /^(https?:\/\/|\/)/.test(file) ? (
              <>
                <div>
                  <h2 id="download-title">{report.title}</h2>
                  {report.data.description && <p>{report.data.description}</p>}
                  <p className="v2-download-meta">
                    {[
                      report.data.version && `Version ${report.data.version}`,
                      updated && `updated ${updated}`,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>
                <Button href={file}>
                  Download the sample report ({size ? `PDF, ${size}` : 'PDF'})
                </Button>
              </>
            ) : (
              <>
                <div>
                  <h2 id="download-title">The full sample is not published yet.</h2>
                  <p>Ask about the reporting format when you request an assessment.</p>
                </div>
                <TextLink href="/assessment" standalone>
                  Request an assessment
                </TextLink>
              </>
            )}
          </Panel>
        </div>
      </section>
      <CtaBand salesEmail={salesEmail} />
    </div>
  );
}
