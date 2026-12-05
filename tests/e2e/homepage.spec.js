import { test, expect } from '../fixtures.js';

test('renders published Supabase content on the home page', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Curiosity in motion.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'E2E Regression Workshop' }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'E2E Regression Notice' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'E2E Regression Idea' })).toBeVisible();
});

test('submits a public idea vote and updates the displayed count', async ({ page }) => {
  await page.goto('/');

  const voteButton = page.getByRole('button', { name: 'Vote for E2E Regression Idea' });
  await expect(voteButton).toContainText('3');
  await voteButton.click();

  await expect(voteButton).toBeDisabled();
  await expect(voteButton).toContainText('4');
});

test('displays the current Chair contact without a generic club inbox', async ({ page }) => {
  await page.goto('/contact');

  await expect(page.getByRole('link', { name: 'chair.e2e@example.edu' }).first()).toHaveAttribute(
    'href',
    'mailto:chair.e2e@example.edu',
  );
  await expect(page.getByText('incompute@inspiria.edu.in')).toHaveCount(0);
});
