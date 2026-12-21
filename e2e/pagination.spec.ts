import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('paginates the list and keeps the URL in sync, including Back and Forward', async ({
  page,
}) => {
  await page.goto('/');

  // The page number is always in the URL, even by default.
  await expect(page).toHaveURL('/?page=1');
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByText('Page 1 of 3')).toBeVisible();

  await page.getByRole('link', { name: 'Next' }).click();
  await expect(page).toHaveURL('/?page=2');
  await expect(page.getByRole('heading', { name: 'Summer Smith' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeHidden();

  await page.goBack();
  await expect(page).toHaveURL('/?page=1');
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();

  await page.goForward();
  await expect(page).toHaveURL('/?page=2');
  await expect(page.getByRole('heading', { name: 'Summer Smith' })).toBeVisible();
});

test('opens a shared link to a page directly', async ({ page }) => {
  await page.goto('/?page=3');

  await expect(page.getByRole('heading', { name: 'Birdperson' })).toBeVisible();
  await expect(page.getByText('Page 3 of 3')).toBeVisible();
  // Last page: there is no "Next" link.
  await expect(page.getByRole('link', { name: 'Next' })).toHaveCount(0);
});

test('fixes an invalid page number in the URL', async ({ page }) => {
  await page.goto('/?page=abc');

  await expect(page).toHaveURL('/?page=1');
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
});
