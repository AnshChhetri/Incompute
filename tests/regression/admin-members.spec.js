import { test, expect } from '../fixtures.js';

test('creates a member account and lets the admin reset its password', async ({ authenticatedPage: page }) => {
  await page.goto('/admin');
  await page.getByRole('button', { name: 'Members & Accounts' }).click();
  await expect(page.getByRole('heading', { name: 'Manage members' })).toBeVisible();

  const membersSection = page.locator('#members');
  await membersSection.getByLabel('Full name').fill('E2E Member');
  await membersSection.getByLabel('College email').fill('e2e.member@inspiria.edu.in');
  await membersSection.getByLabel('Department').selectOption('AI & ML');
  await membersSection.getByRole('button', { name: 'Create account' }).click();

  await expect(membersSection.getByRole('status')).toContainText('Account created');
  await expect(membersSection.locator('code')).toHaveText('TempPass123!');
  const memberRow = membersSection.locator('tbody tr').filter({ hasText: 'e2e.member@inspiria.edu.in' });
  await expect(memberRow).toContainText('E2E Member');
  await expect(memberRow).toContainText('AI & ML');

  page.on('dialog', (dialog) => dialog.accept());
  await memberRow.getByRole('button', { name: 'Reset password for e2e.member@inspiria.edu.in' }).click();
  await expect(membersSection.getByRole('status')).toContainText('Password reset');
  await expect(membersSection.locator('code')).toHaveText('ResetPass456!');
});
