import { expect, test } from '@playwright/test';

// 인가 서버가 redirect_uri로 보낼 수 없는 오류를 보내는 화면(themoment-team/datagsm-server#503).
test('invalid_client면 등록되지 않은 서비스와 요청한 client_id를 보여 준다', async ({ page }) => {
  const clientId = '0f8fad5b-d9cb-469f-a165-70867728950e';
  await page.goto(`/oauth/error?error=invalid_client&client_id=${clientId}`);

  await expect(
    page.getByRole('heading', { level: 1, name: '서비스를 찾을 수 없습니다' }),
  ).toBeVisible();
  await expect(page.getByText(clientId)).toBeVisible();
});

test('session_expired면 인증 세션 만료 안내를 보여 준다', async ({ page }) => {
  await page.goto('/oauth/error?error=session_expired');

  await expect(
    page.getByRole('heading', { level: 1, name: '인증 세션이 만료되었습니다' }),
  ).toBeVisible();
});

test('그 밖의 오류는 잘못된 접근 안내를 보여 준다', async ({ page }) => {
  await page.goto('/oauth/error?error=invalid_request');

  await expect(page.getByRole('heading', { level: 1, name: '잘못된 접근입니다' })).toBeVisible();
});
