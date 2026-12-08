import { expect, test } from '@playwright/test';

import { signIn } from './signIn';

// 사이드바는 core의 공용 위젯이다. 이 앱 메뉴는 앱 안 경로로, 다른 앱 메뉴는 환경 변수의 앱 주소로 이동해야 한다.
// 홈은 로그인해야 열리므로 로그인 쿠키를 넣어 둔다. 레포 목록은 백엔드가 없어 실패하지만 사이드바와 상관없다.
test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL);
});

test('사이드바가 하네스 메뉴를 선택하고 다른 앱 메뉴를 그 앱 주소로 연결한다', async ({ page }) => {
  await page.goto('/');

  const nav = page.getByRole('navigation', { name: '주 메뉴' });

  await expect(nav.getByRole('link', { name: 'AI 하네스' })).toHaveAttribute('href', '/');
  await expect(nav.getByRole('link', { name: 'AI 하네스' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(nav.getByRole('link', { name: 'API 키' })).toHaveAttribute(
    'href',
    'http://localhost:3000/api-keys',
  );
  await expect(nav.getByRole('link', { name: '프로젝트' })).toHaveAttribute(
    'href',
    'http://localhost:3005',
  );
});

test('계정 메뉴의 로그아웃은 POST /api/logout을 제출하는 버튼이다', async ({ page }) => {
  await page.goto('/');

  await expect(
    page.getByRole('navigation', { name: '계정 메뉴' }).getByRole('button', { name: '로그아웃' }),
  ).toBeVisible();
  await expect(page.locator('form[action="/api/logout"][method="post"]')).toHaveCount(1);
});
