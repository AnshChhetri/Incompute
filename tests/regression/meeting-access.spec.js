import { test, expect } from '../fixtures.js';

test('allows active members to read meeting minutes without admin controls', async ({ memberPage: page }) => {
  await page.goto('/meetings');

  await expect(page.getByRole('heading', { name: 'Meetings, Decisions & Action Items' })).toBeVisible();
  await expect(page.getByText('E2E Member Meeting')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download Summary' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add meeting' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Save next meeting' })).toHaveCount(0);
});

test('denies meeting access to signed-in users without an active member account', async ({ nonMemberPage: page }) => {
  await page.goto('/meetings');

  await expect(page.getByText('This account is not an active InCompute member or site administrator.')).toBeVisible();
  await expect(page.getByText('E2E Member Meeting')).toHaveCount(0);
});
