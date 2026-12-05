import { test, expect } from '../fixtures.js';

test('allows an authenticated site admin to update the public Chair email', async ({ authenticatedPage: page }) => {
  await page.goto('/admin');

  await expect(page.getByRole('heading', { name: 'InCompute Admin Dashboard' })).toBeVisible();
  await page.getByRole('button', { name: 'Chair contact' }).click();
  await expect(page.getByLabel('Chair email address')).toHaveValue('chair.e2e@example.edu');
  await page.getByLabel('Chair email address').fill('new-chair@example.edu');
  await page.getByRole('button', { name: 'Save Chair email' }).click();

  await expect(page.getByRole('status')).toContainText('public Chair contact has been updated');
  await expect(page.getByLabel('Chair email address')).toHaveValue('new-chair@example.edu');

  page.on('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Clear public email' }).click();
  await expect(page.getByRole('status')).toContainText('public Chair contact has been removed');
  await expect(page.getByLabel('Chair email address')).toHaveValue('');
});
