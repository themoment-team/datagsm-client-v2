import { expect, test } from '@playwright/test';

// 공개 사이트라 사이드바가 없다. 없는 주소는 카드 404를 보여 주고 client 랜딩으로 보낸다.
test('존재하지 않는 경로는 사이드바 없는 카드 404와 DataGSM으로 이동 버튼을 반환한다', async ({
  page,
}) => {
  const response = await page.goto('/this-page-does-not-exist');

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole('heading', { level: 1, name: '페이지를 찾을 수 없습니다' }),
  ).toBeVisible();
  await expect(page.getByText('404', { exact: true })).toBeVisible();
  await expect(page.getByRole('navigation', { name: '주 메뉴' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'DataGSM으로 이동' })).toHaveAttribute(
    'href',
    'http://localhost:3000',
  );
});
