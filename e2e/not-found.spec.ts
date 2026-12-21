import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test('shows the 404 page for an unknown URL and links back to the app', async ({ page }) => {
  await mockApi(page);

  // A direct visit to a deep unknown URL: the server must still serve the SPA (index.html fallback).
  await page.goto('/this/route/does/not/exist');

  await expect(page.getByRole('heading', { name: /404/u })).toBeVisible();
  // The shared layout is still there.
  await expect(page.getByRole('heading', { name: 'Character Catalog' })).toBeVisible();

  await page.getByRole('link', { name: 'Back to characters' }).click();

  await expect(page).toHaveURL('/?page=1');
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
});
