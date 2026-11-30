// v2 SectionHead (docs/v2/01-design-direction.md, Space and layout): the heading on the left and
// the one sentence that matters on the right; stacked under 1040 px.
import type { ReactNode } from 'react';

export function SectionHead({
  title,
  children,
  level = 2,
  id,
  tag,
}: {
  title: ReactNode;
  /** A Tag shown above the sentence, such as the services' maturity. */
  tag?: ReactNode;
  /** The one sentence that matters. */
  children?: ReactNode;
  level?: 2 | 3;
  id?: string;
}) {
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <div className="v2-section-head">
      <Heading id={id}>{title}</Heading>
      {tag ? (
        <div>
          {tag}
          {children && <p>{children}</p>}
        </div>
      ) : (
        children && <p>{children}</p>
      )}
    </div>
  );
}
