// The octagon mark as data: rim, field, X. Mirrors src/design/brand-mark.svg (tests/brand-mark.test.ts
// keeps them equal). Plain data with no React, so the proxy's static 404 page can use it too.
export const BRAND_MARK_PATHS = [
  { d: 'M9.4 1h13.2L31 9.4v13.2L22.6 31H9.4L1 22.6V9.4Z', fill: '#F2F4F5' },
  { d: 'M10.1 2.8h11.8l7.3 7.3v11.8l-7.3 7.3H10.1l-7.3-7.3V10.1Z', fill: '#000' },
  {
    d: 'M7.7 8.2h4.1l4.2 5.23 4.2-5.23h4.1L18.05 16l6.35 7.9h-4.1L16 18.54l-4.3 5.36H7.6L13.95 16Z',
    fill: '#FC5B02',
  },
] as const;
