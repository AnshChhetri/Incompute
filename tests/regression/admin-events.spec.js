import { test, expect } from '../fixtures.js';

test('edits an event and hides it from the public events wall when in progress', async ({ authenticatedPage: page }) => {
  await page.goto('/admin');
  await expect(page.getByRole('heading', { name: 'InCompute Admin Dashboard' })).toBeVisible();
  await page.getByRole('button', { name: 'Events', exact: true }).click();

  const eventCard = page.locator('#events .card-warm').filter({ has: page.locator('#event-title-e2e-workshop') });
  await eventCard.getByLabel('Title').fill('Updated Regression Workshop');
  await eventCard.getByLabel('Event description').fill('Updated event details.');
  await eventCard.getByLabel('Status').selectOption('In progress');
  const updateRequest = page.waitForRequest((request) =>
    request.method() === 'PATCH' && request.url().includes('/rest/v1/events')
  );
  await eventCard.getByRole('button', { name: 'Save event' }).click();

  const savedEvent = await updateRequest;
  expect(new Date(savedEvent.postDataJSON().starts_at).toISOString())
    .toBe(new Date('2099-07-14T09:30:00+05:30').toISOString());
  await expect(eventCard.getByLabel('Title')).toHaveValue('Updated Regression Workshop');
  await page.goto('/events');
  await expect(page.getByText('Updated Regression Workshop')).toHaveCount(0);
});

test('requires a recap and photos link before publishing a held event', async ({ authenticatedPage: page }) => {
  await page.goto('/admin');
  await page.getByRole('button', { name: 'Events', exact: true }).click();
  const eventCard = page.locator('#events .card-warm').filter({ has: page.locator('#event-title-e2e-workshop') });
  await eventCard.getByLabel('Status').selectOption('Held');
  await eventCard.getByRole('button', { name: 'Save event' }).click();

  await expect(page.getByRole('alert')).toContainText('Add an event recap');
  await eventCard.getByLabel('Event blog / recap').fill('A summary of the held event.');
  await eventCard.getByLabel('Public photos-folder URL').fill('https://drive.google.com/folder/e2e');
  await eventCard.getByRole('button', { name: 'Save event' }).click();

  await page.goto('/events');
  await expect(page.getByText('E2E Regression Workshop')).toBeVisible();
});
