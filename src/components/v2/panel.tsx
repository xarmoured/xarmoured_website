// v2 Panel (docs/v2/02-components.md): top-right corner cut at --cut-lg, a 1 px --rule border
// and a --raised fill, both painted on pseudo-elements so focusable content is never clipped.
// For the finding card, the Protocol band and forms; not for chopping lists into cards.
import type { ReactNode } from 'react';

export function Panel({
  as: Element = 'div',
  children,
  className,
  labelledBy,
}: {
  as?: 'div' | 'section' | 'article' | 'aside';
  children: ReactNode;
  className?: string;
  /** id of the panel's heading, for section/aside landmarks. */
  labelledBy?: string;
}) {
  return (
    <Element
      className={className ? `v2-panel ${className}` : 'v2-panel'}
      aria-labelledby={labelledBy}
    >
      {children}
    </Element>
  );
}
