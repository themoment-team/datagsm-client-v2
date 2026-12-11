import { expect, test } from '@playwright/test';

// 백엔드 없이 확인할 수 있는 경우만 다룬다. token이 없으면 인가 서버를 부르지 않고 잘못된 접근을 그린다.
test('token 없이 로그인 화면에 오면 잘못된 접근을 알린다', async ({ page }) => {
  await page.goto('/oauth/authorize');

  await expect(page.getByRole('heading', { level: 1, name: '잘못된 접근입니다' })).toBeVisible();
  await expect(page.getByRole('button', { name: '로그인으로 돌아가기' })).toBeVisible();
  await expect(page.getByRole('button', { name: '로그인', exact: true })).toHaveCount(0);
});
