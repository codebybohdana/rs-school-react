import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('searches characters and resets pagination', async ({ page }) => {
  await page.goto('/?page=3');

  await expect(page.getByRole('heading', { name: 'Birdperson' })).toBeVisible();

  await page.getByLabel('Search by name').fill('smith');

  await expect(page).toHaveURL('/?page=3');

  await page.getByRole('button', { name: 'Search', exact: true }).click();

  await expect(page).toHaveURL('/?page=1&search=smith');

  await expect(page.getByRole('heading', { name: 'Morty Smith' })).toBeVisible();

  await expect(page.getByRole('heading', { name: 'Birdperson' })).toHaveCount(0);

  await page.getByRole('link', { name: 'Next' }).click();

  await expect(page).toHaveURL('/?page=2&search=smith');
});

test('shows an empty result for an unmatched search', async ({ page }) => {
  await page.goto('/?page=1&search=smith');

  await page.getByLabel('Search by name').fill('zzzz');
  await page.getByRole('button', { name: 'Search', exact: true }).click();

  await expect(page).toHaveURL('/?page=1&search=zzzz');
  await expect(page.getByText('No characters found.')).toBeVisible();
});
