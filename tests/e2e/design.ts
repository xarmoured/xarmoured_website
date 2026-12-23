import { expect, type Page } from '@playwright/test';
/**
 * The suite covers whichever design the server renders. Set NEXT_PUBLIC_DESIGN_V2=true, as in
 * production, to test v2; without it the server renders v1. Remove the v1 side with the v1 components.
 */
export const v2 = process.env.NEXT_PUBLIC_DESIGN_V2 === 'true';

/** Chooses a theme with the design's own control, retrying a choice made before hydration. */
export async function setTheme(page: Page, theme: 'dark' | 'light') {
  await expect(async () => {
    if (v2)
      await page
        .getByRole('radio', { name: theme === 'dark' ? 'Dark' : 'Light', exact: true })
        .check({ timeout: 5000 });
    else
      await page
        .getByRole('combobox', { name: 'Color theme' })
        .selectOption(theme, { timeout: 5000 });
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme, { timeout: 1000 });
  }).toPass({ timeout: 60000 });
}
