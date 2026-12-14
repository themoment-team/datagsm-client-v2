import { expect, test } from '@playwright/test';

test('home renders heading', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1, name: '개요' })).toBeVisible();
});

test('공개 사이트라 사이드바가 없다', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('navigation', { name: '주 메뉴' })).toHaveCount(0);
});

test('홈 탭 제목은 사이트 이름이고, 문서 화면은 문서 제목을 앞에 붙인다', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('DataGSM Docs');

  await page.goto('/oauth/pkce');
  await expect(page).toHaveTitle('PKCE 가이드 | DataGSM Docs');
});

test('문서 본문은 서버에서 그려 처음 받은 HTML에 들어 있다', async ({ request }) => {
  const response = await request.get('/oauth/pkce');

  expect(await response.text()).toContain('code_verifier');
});
