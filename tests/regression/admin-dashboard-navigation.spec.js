import { test, expect } from '../fixtures.js';

test('switches between dedicated management panels from the left sidebar', async ({ authenticatedPage: page }) => {
  await page.goto('/admin');
  await expect(page.getByRole('heading', { name: 'InCompute Admin Dashboard' })).toBeVisible();
  await expect(page.locator('#overview')).toBeVisible();
  await expect(page.locator('#event-title-e2e-workshop')).toBeHidden();

  await page.getByRole('button', { name: 'Events', exact: true }).click();
  await expect(page.locator('#event-title-e2e-workshop')).toBeVisible();
  await expect(page.locator('#members')).toBeHidden();

  await page.getByRole('button', { name: 'Members & Accounts' }).click();
  await expect(page.getByRole('heading', { name: 'Manage members' })).toBeVisible();
  await expect(page.locator('#event-title-e2e-workshop')).toBeHidden();

  await page.getByRole('button', { name: 'Meetings & MOM' }).click();
  await expect(page.getByRole('heading', { name: 'Meetings, Decisions & Action Items' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add meeting' })).toBeVisible();
});
