// v2 IndexList (docs/v2/02-components.md): hairline-separated rows, scannable like a table of
// contents. The whole row is one link; on hover and focus a 2 px orange line draws along its
// bottom edge. Used for services, research and resources. Research rows pass a `lead` (the CVE
// ID, shown in Plex Mono) and a `tag` (severity). Columns stack under 720 px.
import Link from 'next/link';
import type { ReactNode } from 'react';

export type IndexItem = {
  href: string;
  title: string;
  /** One line: what is tested, or what was found. */
  description?: ReactNode;
  /** Literal identifier shown before the title, such as a CVE ID. */
  lead?: string;
  /** Secondary line under the description, such as fixed version and researcher credit. */
  meta?: ReactNode;
  /** A Tag, such as severity. */
  tag?: ReactNode;
  /** A ServiceArt drawing at the start of the row. */
  art?: ReactNode;
  /** The row's action text. */
  action?: string;
  /** data-* attributes on the row, read by client filters such as FilterBar. */
  attrs?: Record<`data-${string}`, string>;
};

export function IndexList({
  items,
  label,
  headingLevel = 3,
  id,
}: {
  items: IndexItem[];
  id?: string;
  /** Accessible name for the list. */
  label?: string;
  headingLevel?: 2 | 3 | 4;
}) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3' | 'h4';
  return (
    <ul
      className={items.some((i) => i.art) ? 'v2-index has-art' : 'v2-index'}
      aria-label={label}
      id={id}
    >
      {items.map((item) => (
        <li key={item.href} {...item.attrs}>
          <Link href={item.href}>
            {item.art}
            <span className="v2-index-name">
              {item.lead && <span className="v2-index-lead">{item.lead}</span>}
              <Heading>{item.title}</Heading>
            </span>
            <span className="v2-index-body">
              {item.description && <span>{item.description}</span>}
              {item.meta && <span className="v2-index-meta">{item.meta}</span>}
            </span>
            {(item.tag || item.action) && (
              <span className="v2-index-end">
                {item.tag}
                {item.action && <span className="v2-index-action">{item.action}</span>}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
