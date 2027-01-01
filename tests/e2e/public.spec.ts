import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { setTheme, v2 } from './design';
test('boundary states, lifecycle and report anatomy are operable', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Engineering security');
  if (v2) {
    // The stepper is disabled until its script is ready; a manual choice then cancels autoplay.
    const stages = page.getByRole('list', { name: 'Attack path stages' });
    await stages.getByRole('button', { name: 'Verify', exact: true }).click();
    await expect(page.getByText('The same path is tested again after the fix.')).toBeVisible();
    await stages.getByRole('button', { name: 'Trace', exact: true }).click();
    await expect(
      page.getByText('Follow the path through identity, application and API')
    ).toBeVisible();
    // All seven engagement steps and the report contents are visible without interaction.
    await expect(page.getByRole('heading', { name: 'Retest', exact: true })).toBeVisible();
    await page.goto('/sample-report');
    await expect(
      page.getByRole('heading', { name: 'Evidence & reproduction', exact: true })
    ).toBeVisible();
    return;
  }
  // The hero sequence has five stages and stops autoplay when a stage is chosen manually.
  await page.getByRole('button', { name: '05 Verify', exact: true }).click();
  await expect(page.getByText('The original path no longer holds.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '02 Trace', exact: true }).click();
  await expect(
    page.getByText('Follow the path through the system.', { exact: true })
  ).toBeVisible();
  await page.getByRole('button', { name: '07 Retest', exact: true }).click();
  await expect(page.getByText('Output: a documented verification result')).toBeVisible();
  // The report anatomy lives on its own page, not the homepage.
  await page.goto('/sample-report');
  await page.getByRole('button', { name: '04 Evidence & reproduction', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Make the behavior reproducible.' })
  ).toBeVisible();
});
test('theme persists and mobile modal contains keyboard focus', async ({ page }) => {
  await page.goto('/');
  await setTheme(page, 'light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await setTheme(page, 'dark');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Mobile navigation' })).toBeVisible();
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('dialog'))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Open navigation', exact: true })).toBeFocused();
});
test('desktop services menu exposes published services and closes on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Services', exact: true });
  await button.click();
  await expect(
    page.locator('#xa-services-menu').getByRole('link', { name: 'API Security Testing' })
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});
test('journal filters and empty resources remain useful', async ({ page }) => {
  await page.goto('/research');
  await page.getByRole('searchbox').fill('no-matching-publication');
  await expect(page.getByRole('status')).toContainText('0 entries');
  await page.goto('/resources');
  await expect(
    page.getByRole('heading', { name: v2 ? 'Resources' : 'Useful work. Shared openly.', level: 1 })
  ).toBeVisible();
  await page.goto('/services/web-application');
  await expect(
    page.getByRole('heading', { name: v2 ? 'How it runs' : 'Common attack paths', exact: true })
  ).toBeVisible();
  await page.goto('/services/web-application/unmapped');
  await expect(
    page.getByRole('heading', { name: v2 ? 'This page doesn’t exist.' : 'This page isn’t here.' })
  ).toBeVisible();
});
/**
 * Waits for running CSS transitions (theme fades, stage changes) to finish, so axe measures the
 * colours people see at rest rather than an in-between frame. Infinite animations are ignored.
 */
async function settled(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a instanceof CSSTransition)
        .map((a) => a.finished.catch(() => undefined))
    )
  );
}
test('public pages have no serious accessibility violations in both themes', async ({ page }) => {
  test.setTimeout(600000);
  for (const theme of ['dark', 'light'] as const)
    for (const route of [
      '/',
      '/services',
      '/services/web-application',
      '/research',
      '/resources',
      '/methodology',
      '/assessment',
      '/careers',
      '/security',
      '/sample-report',
    ]) {
      await page.goto(route);
      await setTheme(page, theme);
      await settled(page);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations,
        `${route} ${theme}: ${JSON.stringify(results.violations.map((x) => ({ id: x.id, nodes: x.nodes.map((n) => n.target) })))}`
      ).toEqual([]);
    }
});
test('responsive public layouts and reduced motion', async ({ page }) => {
  test.setTimeout(600000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const width of [360, 390, 430, 768, 1024, 1280, 1440, 1920])
    for (const route of ['/', '/research', '/methodology', '/assessment', '/sample-report']) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(route);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        `${route} ${width} overflows`
      ).toBe(true);
    }
  expect(errors).toEqual([]);
  await page.goto('/');
  await page.screenshot({ path: 'test-results/xarmoured-home-dark-mobile.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await setTheme(page, 'light');
  await page.screenshot({ path: 'test-results/xarmoured-home-light-desktop.png', fullPage: true });
});
