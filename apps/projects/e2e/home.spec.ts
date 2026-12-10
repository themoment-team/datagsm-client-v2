import { expect, test } from '@playwright/test';

test('home renders heading', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1, name: 'DataGSM Projects' })).toBeVisible();
});

test('공개 사이트라 사이드바가 없다', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('navigation', { name: '주 메뉴' })).toHaveCount(0);
});
