import localFont from 'next/font/local';

// v2 public typeface (docs/v2/01-design-direction.md): Fira Sans 400/600/800, latin, WOFF2,
// self-hosted from @fontsource/fira-sans (SIL OFL). next/font preloads the files on routes under
// the public layout and generates a metric-matched Arial fallback, so the swap does not shift
// headlines. One family keeps weight matching exact, so all three weights preload; 600 is the nav
// and button weight, so it is above the fold anyway. IBM Plex Mono is not here: public-base.css
// already loads it for v1 and v2 reuses it.
//
// Imported only through the `xarmoured-design-fonts` alias (next.config.ts), so v1 builds never
// include this module. next/font preloads every font in the layout's module graph whether or not
// its class is applied, so a runtime check would preload these files in production.
const firaSans = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource/fira-sans/files/fira-sans-latin-400-normal.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../node_modules/@fontsource/fira-sans/files/fira-sans-latin-600-normal.woff2',
      weight: '600',
      style: 'normal',
    },
    {
      path: '../../node_modules/@fontsource/fira-sans/files/fira-sans-latin-800-normal.woff2',
      weight: '800',
      style: 'normal',
    },
  ],
  variable: '--font-fira',
  display: 'swap',
  adjustFontFallback: 'Arial',
});

/** Class that defines --font-fira; goes on the public wrapper. */
export const designFontClass = firaSans.variable;
