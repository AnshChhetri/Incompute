import { test, expect } from '../fixtures.js';

test('shows Aritra as a Faculty Advisor and Mrityunjay Kumar as Faculty Observer', async ({ page }) => {
  await page.goto('/team');

  const facultySection = page.locator('section').filter({
    has: page.getByRole('heading', { name: 'Faculty', exact: true }),
  });
  const facultyCards = facultySection.locator('article');
  const aritraCard = facultyCards.filter({ hasText: 'Mr. Aritra Dey' });
  const observerCard = facultyCards.filter({ hasText: 'Mrityunjay Kumar' });

  await expect(facultyCards).toHaveCount(4);
  await expect(aritraCard).toContainText('Faculty Advisor · Assistant Professor');
  await expect(aritraCard).not.toContainText('Faculty Observer');
  await expect(observerCard).toContainText('Faculty Observer');
});

test('allows an admin to edit and persist faculty profiles', async ({ authenticatedPage: page }) => {
  await page.goto('/admin');
  await page.getByRole('button', { name: 'Faculty' }).click();
  await expect(page.getByRole('heading', { name: 'Manage faculty profiles' })).toBeVisible();
  await page.getByRole('button', { name: 'Edit Mr. Aritra Dey' }).click();

  await expect(page.getByLabel('Role')).toHaveValue('Faculty Advisor · Assistant Professor');
  await page.getByLabel('Biography').fill('Updated profile in the regression suite.');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('status')).toContainText('Faculty profile updated');

  await page.reload();
  await page.getByRole('button', { name: 'Faculty' }).click();
  await expect(page.getByRole('heading', { name: 'Manage faculty profiles' })).toBeVisible();
  await page.getByRole('button', { name: 'Edit Mr. Aritra Dey' }).click();
  await expect(page.getByLabel('Biography')).toHaveValue('Updated profile in the regression suite.');
});
