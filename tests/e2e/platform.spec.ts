import { test, expect, type Locator } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { setTheme, v2 } from './design';
/** Pastes plain text, which Playwright cannot do without the system clipboard. */
const pasteText = (box: Locator, text: string) =>
  box.evaluate((el, value) => {
    const data = new DataTransfer();
    data.setData('text/plain', value);
    el.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })
    );
  }, text);
const applyButton = v2 ? 'Send application' : 'Submit application';
test.describe.serial('Owner workflows in explicitly isolated development demo', () => {
  let jobUrl = '';
  test('creates, previews, and publishes a job without source changes', async ({ page }) => {
    await page.goto('/admin/jobs/new');
    await page.getByLabel('Title', { exact: true }).fill('DEMO · Browser workflow researcher');
    await page.getByLabel('Short summary', { exact: true }).fill('Development-only test role.');
    await page.getByRole('button', { name: 'Hiring', exact: true }).click();
    await page.getByLabel('Accept applications', { exact: true }).check();
    await page.getByRole('button', { name: 'Save draft', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/jobs\/(?!new)[^/]+$/);
    jobUrl = page.url();
    await page.getByRole('button', { name: 'Open applications', exact: true }).click();
    await page.getByRole('button', { name: 'Open applications now', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('published successfully');
    await page.goto('/careers');
    await expect(
      page.getByRole('heading', { name: 'DEMO · Browser workflow researcher' })
    ).toBeVisible();
  });
  test('accepts an application and keeps the resume private', async ({ page }) => {
    await page.goto('/careers/demo-browser-workflow-researcher');
    await page.getByLabel('Your name').fill('DEMO · Browser Candidate');
    await page.getByLabel('Work email').fill('browser-applicant@example.com');
    await page
      .getByLabel('Introduce yourself')
      .fill('I work on application security and enjoy investigating authorization boundaries.');
    await page.locator('input[name="resume"]').setInputFiles({
      name: 'resume.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4\nDemo resume for browser testing only.\n%%EOF'),
    });
    await page.getByRole('checkbox', { name: /I agree to Xarmoured/ }).check();
    await page.getByRole('button', { name: applyButton }).click();
    await expect(page.getByRole('heading', { name: 'Application received.' })).toBeVisible();
    await page.goto('/admin/applications');
    await page.getByRole('link').filter({ hasText: 'DEMO · Browser Candidate' }).first().click();
    await expect(page.getByLabel('Candidate name', { exact: true })).toHaveValue(
      'DEMO · Browser Candidate'
    );
    await expect(page.getByRole('link', { name: 'View private resume' })).toHaveCount(0);
  });
  test('closes applications and updates the public role', async ({ page }) => {
    await page.goto(jobUrl);
    await page.getByRole('button', { name: 'Close applications', exact: true }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Close applications', exact: true })
      .click();
    await expect(page.getByRole('status')).toContainText('saved successfully');
    await page.goto('/careers/demo-browser-workflow-researcher');
    await expect(page.getByRole('heading', { name: 'Applications are closed.' })).toBeVisible();
    await expect(page.getByRole('button', { name: applyButton })).toHaveCount(0);
  });
  test('captures a lead, changes its stage, and saves an internal note', async ({ page }) => {
    await page.goto('/assessment');
    await page.getByLabel('Your name').fill('DEMO · Browser Contact');
    await page.getByLabel('Work email').fill('browser-lead@example.com');
    await page.getByRole('textbox', { name: 'Company' }).fill('DEMO · Browser Company');
    await page
      .getByLabel('What would you like tested or discussed?')
      .selectOption('API Security Testing');
    await page.getByRole('checkbox', { name: /I agree to Xarmoured/ }).check();
    await page.getByRole('button', { name: v2 ? 'Send request' : 'Request an assessment' }).click();
    await expect(
      page.getByRole('heading', { name: v2 ? 'Request received.' : 'Let’s start a conversation.' })
    ).toBeVisible();
    await page.goto('/admin/leads');
    await page.getByRole('link').filter({ hasText: 'DEMO · Browser Company' }).first().click();
    await page.getByRole('combobox', { name: 'Status', exact: true }).selectOption('qualified');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByRole('status')).toContainText('saved successfully');
    await page.getByLabel('Add an internal note').fill('Private scoping note from browser test.');
    await page.getByRole('button', { name: 'Add note', exact: true }).click();
    await expect(
      page.getByText('Private scoping note from browser test.', { exact: true })
    ).toBeVisible();
    await page.getByRole('button', { name: 'Erase personal data', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Confirmation').fill('DELETE');
    await dialog.getByRole('button', { name: 'Erase personal data', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/leads$/);
    await expect(page.getByRole('link').filter({ hasText: 'DEMO · Browser Company' })).toHaveCount(
      0
    );
  });
  test('blocks research publication before disclosure is public', async ({ page }) => {
    await page.goto('/admin/research/new');
    await page.getByLabel('Title', { exact: true }).fill('DEMO · Confidential Browser Research');
    await page.getByRole('button', { name: 'Disclosure', exact: true }).click();
    await page
      .getByRole('combobox', { name: 'Disclosure status', exact: true })
      .selectOption('embargoed');
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(
      page.getByRole('alert').filter({ hasText: 'Only PUBLIC disclosure research' })
    ).toContainText('Only PUBLIC disclosure research can be published.');
    await expect(page.locator('.editor-meta .status')).toHaveText('draft');
    await page
      .getByRole('combobox', { name: 'Disclosure status', exact: true })
      .selectOption('public');
    await page
      .getByLabel('Summary', { exact: true })
      .fill('DEMO · Responsible-disclosure publication test.');
    // Pasted Markdown becomes formatted text, as when copying from an AI assistant.
    await pasteText(
      page.getByRole('textbox', { name: 'Text', exact: true }),
      '## DEMO advisory\n\nThis is fictional development content used to verify the publishing workflow.\n\n```js\nconst scope = "DEMO";\n```'
    );
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await page.getByRole('button', { name: 'Publish now', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('published successfully');
    await page.goto('/research');
    await expect(
      page.getByRole('heading', { name: 'DEMO · Confidential Browser Research' })
    ).toBeVisible();
    await page.goto('/research/demo-confidential-browser-research');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'DEMO · Confidential Browser Research'
    );
    await expect(page.getByRole('link', { name: 'Link to DEMO advisory' })).toBeVisible();
    for (const theme of ['dark', 'light'] as const) {
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        await setTheme(page, theme);
        const result = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(result.violations, `Research detail ${theme} ${width}`).toEqual([]);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
        ).toBe(true);
      }
    }
  });
  test('command palette locates actions and records', async ({ page }) => {
    await page.goto('/admin');
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByPlaceholder('What would you like to do?').fill('Browser Company');
    await expect(
      page.getByRole('dialog').getByRole('link').filter({ hasText: 'DEMO · Browser Company' })
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).not.toBeVisible();
  });
});
test('updates a live page in two clicks and warns before losing changes', async ({ page }) => {
  await page.goto('/admin/pages/home');
  const heading = page.getByLabel('Main heading', { exact: true });
  const before = await heading.inputValue();
  await heading.fill('DEMO heading from the admin test');
  // Leaving with unsaved changes asks first; staying keeps the text.
  page.once('dialog', (d) => d.dismiss());
  await page.getByRole('link', { name: 'Services', exact: true }).click();
  await expect(heading).toHaveValue('DEMO heading from the admin test');
  await page.getByRole('button', { name: 'Update website', exact: true }).click();
  await expect(page.locator('.change-list')).toContainText('Main heading');
  await page.getByRole('button', { name: 'Update website now', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('published successfully');
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'DEMO heading from the admin test'
  );
  await page.goto('/admin/pages/home');
  await heading.fill(before);
  await page.getByRole('button', { name: 'Update website', exact: true }).click();
  await page.getByRole('button', { name: 'Update website now', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('published successfully');
});
test('publishes an FAQ with one button and no technical fields', async ({ page }) => {
  await page.goto('/admin/faqs/new');
  await expect(page.getByLabel('Page address')).toHaveCount(0);
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.locator('.toast-message')).toContainText('Question: Enter at least 2');
  await page.getByLabel('Question', { exact: true }).fill('DEMO · Can I publish an FAQ easily?');
  const answer = page.getByRole('textbox', { name: 'Answer', exact: true });
  await answer.click();
  await page.keyboard.type('Yes, it is ');
  await page.getByRole('button', { name: 'Bold', exact: true }).click();
  await page.keyboard.type('easy');
  await expect(answer.locator('strong')).toHaveText('easy');
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/faqs\/(?!new)[^/]+$/);
  await expect(page.getByRole('status')).toContainText('published successfully');
  await page.goto('/faq');
  await expect(page.getByText('DEMO · Can I publish an FAQ easily?').first()).toBeVisible();
});
test('writes and publishes a new page without seeing any code', async ({ page }) => {
  await page.goto('/admin/pages/new');
  await page.getByLabel('Title', { exact: true }).fill('DEMO Red team');
  await expect(page.locator('.address-line')).toContainText('xarmoured.tech/demo-red-team');
  const text = page.getByRole('textbox', { name: 'Page text', exact: true });
  await text.click();
  await page.getByLabel('Text style').selectOption('h2');
  await page.keyboard.type('What we do');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Bulleted list', exact: true }).click();
  await page.keyboard.type('Clear scope');
  await expect(text.locator('h2')).toHaveText('What we do');
  await expect(text.locator('li')).toHaveText('Clear scope');
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await page.getByRole('button', { name: 'Publish now', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/pages\/(?!new)[^/]+$/);
  // Opening a page is not an edit.
  await expect(page.locator('.editor-meta')).toContainText('All changes saved');
  await page.goto('/demo-red-team');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('DEMO Red team');
  await expect(page.locator('main .prose h2')).toContainText('What we do');
  await expect(page.locator('main .prose li')).toHaveText('Clear scope');
});
test('settings save pasted links and keep website features on', async ({ page }) => {
  await page.goto('/admin/settings');
  await expect(page.getByLabel('Show careers', { exact: true })).toBeChecked();
  await page.getByLabel('Facebook', { exact: true }).fill('facebook.com/demo-page');
  await page.getByLabel('Instagram', { exact: true }).focus();
  await expect(page.getByLabel('Facebook', { exact: true })).toHaveValue(
    'https://facebook.com/demo-page'
  );
  await page.keyboard.press('Control+s');
  await expect(page.getByRole('status')).toContainText('saved successfully');
  await page.goto('/careers');
  await expect(page.locator('a[href="https://facebook.com/demo-page"]').first()).toBeAttached();
});
test('admin screens pass automated accessibility checks', async ({ page }) => {
  test.setTimeout(300000);
  for (const route of [
    '/admin',
    '/admin/pages',
    '/admin/pages/home',
    '/admin/pages/new',
    '/admin/settings',
  ]) {
    await page.goto(route);
    await expect(page.locator('h1').first()).toBeVisible();
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`),
      route
    ).toEqual([]);
  }
});
// One test per width: all 160 page loads do not fit in one 10 minute budget on a small machine.
for (const width of [375, 768, 1280, 1440, 1920])
  test(`responsive public and admin screens remain within the viewport at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(600000);
    for (const route of [
      '/',
      '/services',
      '/careers',
      '/assessment',
      '/admin',
      '/admin/leads',
      '/admin/jobs/new',
      '/admin/settings',
      '/admin/analytics',
      '/research',
      '/methodology',
      '/about',
      '/sample-report',
      '/admin/applications',
      '/admin/research',
      '/admin/resources',
      '/admin/case_studies',
      '/admin/industries',
      '/admin/service_categories',
      '/admin/services',
      '/admin/pages',
      '/admin/faqs',
      '/admin/team',
      '/admin/media',
      '/admin/reports',
      '/admin/navigation',
      '/admin/seo',
      '/admin/announcements',
      '/admin/redirects',
      '/admin/activity',
      '/admin/account',
      '/admin/notifications',
    ]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(150);
      await expect(page.locator('h1').first()).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
        `${route} at ${width}px overflows`
      ).toBe(true);
    }
  });
test('reorders services with accessible controls and saves public ordering', async ({ page }) => {
  await page.goto('/admin/services');
  await page.getByRole('button', { name: 'Change order', exact: true }).click();
  const items = page.locator('.content-order li');
  const first = await items.first().locator('strong').innerText();
  await items
    .first()
    .getByRole('button', { name: `Move ${first} down`, exact: true })
    .click();
  await expect(items.nth(1).locator('strong')).toHaveText(first);
  await page.getByRole('button', { name: 'Save order', exact: true }).click();
  await expect(page.locator('.content-order')).toHaveCount(0);
  await page.goto('/services');
  await expect(page.locator(v2 ? '.v2-index h2' : '.service-item h3').nth(1)).toHaveText(first);
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/admin');
  await expect(page.locator('h1').first()).toBeVisible();
  await page.screenshot({ path: 'test-results/xarmoured-admin-mobile-final.png', fullPage: true });
  await page.goto('/');
  await page.screenshot({ path: 'test-results/xarmoured-home-mobile-final.png', fullPage: true });
});
