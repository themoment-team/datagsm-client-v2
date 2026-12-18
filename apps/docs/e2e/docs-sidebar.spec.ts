import { expect, test } from '@playwright/test';

// 문서 목록 링크로 다른 문서에 가도 문서 목록은 다시 만들어지지 않는다(문서 앱 공통 레이아웃).
// 직접 펼친 묶음과 검색어는 그대로 남고, 새 페이지를 담은 묶음만 더 펼친다.
test('문서 사이를 이동해도 직접 펼친 묶음과 검색어가 남고 새 페이지의 묶음을 더 펼친다', async ({
  page,
}) => {
  await page.goto('/');
  const sidebar = page.getByRole('navigation', { name: '문서 목록' });
  const oauthGroup = sidebar.getByRole('button', { name: 'OAuth', exact: true });

  await expect(oauthGroup).toHaveAttribute('aria-expanded', 'false');
  await oauthGroup.click();
  await expect(oauthGroup).toHaveAttribute('aria-expanded', 'true');

  await sidebar.getByRole('link', { name: 'API 키 발급' }).click();
  await expect(page).toHaveURL('/api-key');
  await expect(page.getByRole('heading', { level: 1, name: 'API 키 발급' })).toBeVisible();
  await expect(oauthGroup).toHaveAttribute('aria-expanded', 'true');

  // 새 페이지(OAuth HTTP)를 담은 묶음은 더 펼친다.
  await sidebar.locator('a[href="/oauth/http"]').click();
  await expect(page).toHaveURL('/oauth/http');
  await expect(sidebar.getByRole('link', { name: '인증 흐름 시작' })).toBeVisible();
  await expect(oauthGroup).toHaveAttribute('aria-expanded', 'true');

  const search = page.getByRole('searchbox', { name: '문서 검색' });
  await search.fill('PKCE');
  await sidebar.getByRole('link', { name: 'PKCE 가이드' }).click();
  await expect(page).toHaveURL('/oauth/pkce');
  await expect(page.getByRole('heading', { level: 1, name: 'PKCE 가이드' })).toBeVisible();
  await expect(search).toHaveValue('PKCE');
});
