import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Every route and every designed ?state=. */
const pages = [
  '/planning',
  '/planning?state=few',
  '/planning?state=empty',
  '/items/DD-031',
  '/items/DD-054',
  '/items/DD-031?state=error',
  '/list',
  '/list?state=empty',
  '/list?state=noresults',
  '/list?state=loading',
  '/paid',
  '/paid?state=empty',
  '/activity',
];

async function axe(page: Page) {
  // Measure finished states, not a dialog halfway through its fade-in.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  const summary = results.violations.map((v) => `${v.id}: ${v.help}\n  ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join('\n  ')}`);
  expect(summary, summary.join('\n')).toEqual([]);
}

for (const url of pages) {
  test(`no axe violations: ${url}`, async ({ page }) => {
    await page.goto(url);
    // Let the ~400 ms fake API settle (loading state never settles, by design).
    await page.waitForTimeout(url.includes('loading') ? 600 : 900);
    await axe(page);
  });
}

test('dialogs: add evidence traps focus, validates on blur and is clean', async ({ page }) => {
  await page.goto('/items/DD-054');
  const opener = page.getByRole('button', { name: 'Add evidence' }).first();
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Add evidence' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('textbox', { name: 'Link' }).fill('not a url');
  await dialog.getByRole('textbox', { name: 'Link' }).blur();
  await expect(dialog.getByText('That doesn’t look like a web address')).toBeVisible();
  await axe(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('planning: ticking a card updates the picked panel live', async ({ page }) => {
  await page.goto('/planning');
  await expect(page.getByRole('button', { name: 'Add 3 items to Q1 plan' })).toBeVisible();
  await page.getByRole('checkbox', { name: /Settings split across three pages/ }).check();
  await expect(page.getByRole('button', { name: 'Add 4 items to Q1 plan' })).toBeVisible();
  await expect(page.getByText('11 of 8 sprint-wks')).toBeVisible();
  await expect(page.getByText(/Over capacity by 3 sprint-weeks/)).toBeVisible();
  await expect(page.getByText('461 / qtr')).toBeVisible();
  await axe(page);
});

test('list: rank order matches the design and sorting sets aria-sort', async ({ page }) => {
  await page.goto('/list');
  await page.locator('tbody a.il').first().waitFor();
  const titles = await page.locator('tbody a.il').allTextContents();
  expect(titles.slice(0, 9)).toEqual([
    'Bulk actions hidden behind a right-click',
    'Error messages that don’t say how to fix the problem',
    'Settings split across three pages',
    'Two different date pickers in invoice and payment screens',
    'Recurring invoice schedules can’t be edited once started',
    'PDF preview doesn’t match the invoice that gets sent',
    'VAT field labels differ between invoices and quotes',
    'Button labels mix “Save”, “Done” and “Apply”',
    'Empty dashboard tells new accounts nothing',
  ]);
  await page.getByRole('button', { name: 'Effort' }).click();
  await expect(page.locator('th', { hasText: 'Effort' })).toHaveAttribute('aria-sort', 'ascending');
  await expect(page).toHaveURL(/sort=effort/);
});
