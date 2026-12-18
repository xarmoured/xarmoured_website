// Xarmoured's products, as listed under "Products" in the site header (desktop panel and mobile
// menu). Add a product here and it appears in both; give it its own page at `href`.
export type Product = {
  name: string;
  href: string;
  /** One line shown under the name in the Products panel. */
  summary: string;
  /** Short status label, e.g. "In development". Omit once generally available. */
  status?: string;
};

export const products: Product[] = [
  {
    name: 'Protocol',
    href: '/protocol',
    summary:
      'Security engineering platform connecting offensive assessments, defensive validation and intelligence.',
    status: 'In development',
  },
];
