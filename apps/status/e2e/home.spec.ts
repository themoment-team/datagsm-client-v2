import { expect, test } from '@playwright/test';

test('home renders heading', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1, name: 'DataGSM Status' })).toBeVisible();
});

test('로그인 없이 서버 상태 목록을 보여 준다', async ({ page }) => {
  await page.goto('/');

  // 상태 서버를 띄우지 않으므로 모든 서버가 장애로 나온다.
  await expect(page.getByRole('listitem').filter({ hasText: 'Web' })).toContainText('장애');
  await expect(page.getByRole('listitem')).toHaveCount(4);
});

test('공개 사이트라 사이드바가 없다', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('navigation', { name: '주 메뉴' })).toHaveCount(0);
});
