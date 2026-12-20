// v2 closing call to action (docs/v2/03-pages.md): a ground band with one button. "Request an
// assessment" is the only name for the primary action. The sales address shows when configured.
// No reply-time promise until one is confirmed (07-rollout, Phase 4 content review).
import { Button } from './button';
import { TextLink } from './text-link';

export function CtaBand({
  title = 'Have an application that needs testing?',
  salesEmail,
  bookingUrl,
  id = 'cta-title',
}: {
  title?: string;
  salesEmail?: string;
  /** Calendar link from site settings; shown as a second way to start when set. */
  bookingUrl?: string;
  id?: string;
}) {
  return (
    <section className="v2-cta band-ground" aria-labelledby={id}>
      <div className="v2-wrap">
        <div>
          <h2 id={id} className="v2-h2">
            {title}
          </h2>
          <p>Tell us what it does and who uses it, and we reply with a proposed scope.</p>
          {salesEmail && (
            <p>
              <a className="v2-link" href={`mailto:${salesEmail}`}>
                {salesEmail}
              </a>
            </p>
          )}
        </div>
        <div className="v2-cta-actions">
          <Button href="/assessment">Request an assessment</Button>
          {bookingUrl && /^https?:\/\//.test(bookingUrl) && (
            <TextLink href={bookingUrl} standalone>
              Book a scoping call
            </TextLink>
          )}
        </div>
      </div>
    </section>
  );
}
