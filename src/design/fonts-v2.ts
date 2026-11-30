import localFont from 'next/font/local';

// v2 public typeface (docs/v2/01-design-direction.md): Fira Sans 400/600/800, latin, WOFF2,
// self-hosted from @fontsource/fira-sans (SIL OFL), with a metric-matched Arial fallback so the
// swap does not shift text. IBM Plex Mono is not here: public-base.css loads it for v1 and v2.
//
// Only 400 (body, the homepage lead) and 800 (headings) are preloaded, as 05-performance F6 asks.
// The Lighthouse comparison in perf-log.md showed the largest paint waiting on the font, and three
// preloaded files competing for bandwidth. next/font preloads per call, so 600 (nav, buttons) is a
// second call without preload. Both calls declare the same font-family, so the three weights form
// one family and weight matching stays exact (a separate family would render 600 text at 800).
//
// Imported only through the `xarmoured-design-fonts` alias (next.config.ts), so v1 builds never
// include this module. next/font preloads every font in the layout's module graph whether or not
// its class is applied, so a runtime check would preload these files in production.
// next/font options must be literals, so the shared family name is written out in both calls.
const firaSans = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource/fira-sans/files/fira-sans-latin-400-normal.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../node_modules/@fontsource/fira-sans/files/fira-sans-latin-800-normal.woff2',
      weight: '800',
      style: 'normal',
    },
  ],
  declarations: [{ prop: 'font-family', value: "'Xarmoured Fira Sans'" }],
  variable: '--font-fira',
  display: 'swap',
  adjustFontFallback: 'Arial',
});

// Same family, not preloaded. Its own fallback face is not needed: the first call's covers it.
const firaSans600 = localFont({
  src: '../../node_modules/@fontsource/fira-sans/files/fira-sans-latin-600-normal.woff2',
  weight: '600',
  style: 'normal',
  declarations: [{ prop: 'font-family', value: "'Xarmoured Fira Sans'" }],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-fira-600',
});

/**
 * Classes for the public wrapper. --font-fira names the family and its fallback; the second class
 * only keeps the 600 module referenced so its @font-face is never tree-shaken away.
 */
export const designFontClass = `${firaSans.variable} ${firaSans600.variable}`;
