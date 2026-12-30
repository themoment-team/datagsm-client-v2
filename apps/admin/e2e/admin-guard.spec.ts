import { expect, test } from '@playwright/test';

// E2E에는 백엔드가 없어 계정 조회가 늘 실패한다. 역할에 따른 화면은 AdminGuard.test.tsx가 확인한다.
test('계정을 확인하지 못하면 사이드바와 관리자 화면 대신 안내를 보여 준다', async ({
  baseURL,
  context,
  page,
}) => {
  await context.addCookies([{ name: 'datagsm_at', value: 'access', url: baseURL }]);
  await page.goto('/students');

  // 브라우저가 1초 뒤 한 번 더 시도한 다음에 안내가 나온다. 여러 앱의 E2E가 함께 도는 CI에서는 기본 5초를 넘긴다.
  await expect(
    page.getByRole('heading', { level: 1, name: '계정 정보를 불러오지 못했습니다' }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('link', { name: '서버 상태 확인' })).toHaveAttribute(
    'href',
    'http://localhost:3003',
  );
  await expect(page.getByRole('navigation', { name: '주 메뉴' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '학생 관리' })).toHaveCount(0);
});
