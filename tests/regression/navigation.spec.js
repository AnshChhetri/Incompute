import { test, expect } from '../fixtures.js';

test('keeps primary navigation routes available', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Curiosity in motion.' })).toBeVisible();
  await expect(page.locator('.top-bar')).toHaveCount(0);
  await expect(page.locator('.home-next')).toHaveCount(0);

  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  await navigation.getByRole('link', { name: 'About' }).click();
  await expect(page.getByRole('heading', { name: 'One trusted home for computing at Inspiria' })).toBeVisible();

  await navigation.getByRole('link', { name: 'Events' }).click();
  await expect(page.getByRole('heading', { name: 'Events, Workshops & Hackathons' })).toBeVisible();
});

test('shows only the three supported computing departments', async ({ page }) => {
  await page.goto('/');

  const departmentSection = page.locator('section').filter({
    has: page.getByRole('heading', { name: 'Specialisations & club highlights' }),
  });
  const departmentGrid = departmentSection.locator('.grid-3');
  const departmentCards = departmentGrid.locator('article');

  await expect(departmentCards).toHaveCount(3);
  const columnCount = await departmentGrid.evaluate((element) =>
    getComputedStyle(element).gridTemplateColumns.split(' ').length
  );
  expect(columnCount).toBe(3);
  await expect(departmentSection.getByText('Cyber Security')).toHaveCount(0);
});

test('keeps mobile navigation operable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const menuButton = page.getByRole('button', { name: 'Toggle navigation menu' });
  await menuButton.click();
  await expect(menuButton).toHaveAttribute('aria-expanded', 'true');

  await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Events' }).click();
  await expect(page.getByRole('heading', { name: 'Events, Workshops & Hackathons' })).toBeVisible();
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
});
