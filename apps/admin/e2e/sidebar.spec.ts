import { expect, test } from '@playwright/test';

// 관리자 웹은 core의 공용 틀(AppShell)에 관리자 메뉴를 넘긴다. 메뉴는 모두 이 앱 안 경로다.
test('관리자 사이드바가 관리자 배지와 관리자 메뉴를 보여 준다', async ({ page }) => {
  // 관리자 화면은 계정을 확인해야 사이드바가 나오므로, 백엔드 없이도 사이드바가 있는 404로 확인한다.
  await page.goto('/this-page-does-not-exist');

  await expect(page.getByText('관리자', { exact: true })).toBeVisible();

  const nav = page.getByRole('navigation', { name: '주 메뉴' });

  await expect(nav.getByRole('link')).toHaveText([
    '학생 관리',
    '정보 변경 심사',
    '계정 관리',
    '선생님 승인',
    '동아리 관리',
    '프로젝트 관리',
    '프로젝트 심사',
    'API 키 관리',
  ]);
  await expect(nav.getByRole('link', { name: '프로젝트 관리' })).toHaveAttribute(
    'href',
    '/projects',
  );
  // 로그아웃은 GET 링크가 아니라 POST /api/logout을 제출하는 버튼이다.
  const logout = page.getByRole('navigation', { name: '계정 메뉴' }).getByRole('button', {
    name: '로그아웃',
  });
  await expect(logout).toBeVisible();
  await expect(page.locator('form[action="/api/logout"][method="post"]')).toHaveCount(1);
});
