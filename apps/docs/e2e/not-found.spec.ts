import { expect, test } from '@playwright/test';

test('존재하지 않는 문서는 문서 목록이 있는 404와 문서 개요로 이동 버튼을 반환한다', async ({
  page,
}) => {
  const response = await page.goto('/this-page-does-not-exist');

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole('heading', { level: 1, name: '문서를 찾을 수 없습니다' }),
  ).toBeVisible();
  await expect(page.getByText('404', { exact: true })).toBeVisible();
  await expect(page.getByRole('navigation', { name: '주 메뉴' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: '문서 목록' })).toBeVisible();
  await expect(page.getByRole('link', { name: '이전 페이지' })).toHaveCount(0);

  await page.getByRole('link', { name: '문서 개요로 이동' }).click();

  await expect(page).toHaveURL('/');
});
