// v2 brand (docs/v2/02-components.md, BrandMark): the octagon logo as inline SVG plus the
// sentence-case wordmark. No hooks and no 'use client', so it renders on the server and also
// inside client islands. The paths mirror src/design/brand-mark.svg, the source the icon set is
// generated from (scripts/build-icons.mjs); tests/brand-mark.test.ts keeps the two in sync.
import Link from 'next/link';
import { BRAND_MARK_PATHS } from '@/design/brand-mark-paths';

export { BRAND_MARK_PATHS };

export function BrandMarkSymbol({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      {BRAND_MARK_PATHS.map((p) => (
        <path key={p.d} d={p.d} fill={p.fill} />
      ))}
    </svg>
  );
}

export function BrandMark() {
  return (
    <Link href="/" className="brand-mark" aria-label="Xarmoured home">
      <BrandMarkSymbol />
      <span>Xarmoured</span>
    </Link>
  );
}
