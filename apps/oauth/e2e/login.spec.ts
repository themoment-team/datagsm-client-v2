import { expect, test } from '@playwright/test';

// 백엔드 없이 확인할 수 있는 경우만 다룬다. token이 없으면 인가 서버를 부르지 않고 만료 화면을 그린다.
test('token 없이 로그인 화면에 오면 만료 안내를 보인다', async ({ page }) => {
  await page.goto('/oauth/authorize');

  await expect(
    page.getByRole('heading', { level: 1, name: '인증 세션이 만료되었습니다' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: '로그인' })).toHaveCount(0);
});
