// v2 Link (docs/v2/02-components.md): text with a 1 px underline in --control, 6 px offset,
// turning orange on hover. `standalone` gives it the 44 px hit area a link needs when it is not
// inside running text. Named TextLink so it does not shadow next/link.
import Link from 'next/link';
import type { ReactNode } from 'react';

export function TextLink({
  href,
  children,
  standalone = false,
}: {
  href: string;
  children: ReactNode;
  standalone?: boolean;
}) {
  return (
    <Link href={href} className={standalone ? 'v2-link v2-link-standalone' : 'v2-link'}>
      {children}
    </Link>
  );
}
