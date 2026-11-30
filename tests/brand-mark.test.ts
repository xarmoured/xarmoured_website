import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// One brand source: src/design/brand-mark.svg. The inline component and the generated icons
// must not drift from it (regenerate icons with `node scripts/build-icons.mjs`).
const source = readFileSync('src/design/brand-mark.svg', 'utf8');
const paths = (text: string) =>
  [...text.matchAll(/d[=:]\s*["']([^"']+)["'][\s\S]*?fill[=:]\s*["']([^"']+)["']/g)].map(
    (m) => `${m[1]} ${m[2].toUpperCase()}`
  );

describe('brand mark', () => {
  it('has the three layers: rim, field, X', () => {
    expect(paths(source)).toHaveLength(3);
  });

  it('inline component matches the source SVG', () => {
    expect(paths(readFileSync('src/components/v2/brand-mark.tsx', 'utf8'))).toEqual(paths(source));
  });

  it('icon.svg is the generated copy of the source', () => {
    expect(readFileSync('src/app/icon.svg', 'utf8')).toBe(source);
  });

  it('raster icons were regenerated from the SVG (small files, not the old 133 KB PNG)', () => {
    for (const file of ['public/logo.png', 'src/app/apple-icon.png', 'src/app/favicon.ico'])
      expect(readFileSync(file).length).toBeLessThan(10_000);
  });
});
