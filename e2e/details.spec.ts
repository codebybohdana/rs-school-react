import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('opens and closes character details', async ({ page }) => {
  await page.goto('/?page=1');

  const details = page.getByRole('complementary');

  await expect(details).toHaveCount(0);

  await page.getByRole('link', { name: /morty smith/iu }).click();

  await expect(page).toHaveURL('/character/2?page=1');

  await expect(details.getByRole('heading', { name: 'Morty Smith' })).toBeVisible();

  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();

  await details.getByRole('link', { name: 'Close' }).click();

  await expect(page).toHaveURL('/?page=1');
  await expect(details).toHaveCount(0);
});
