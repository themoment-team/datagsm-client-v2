import { expect, test } from '@playwright/test';

import { signIn } from './signIn';

// 다른 앱에 있다가 client로 모은 콘솔 화면이다. 모두 로그인한 사용자만 본다.
// AI 하네스 목록은 브라우저에서 API를 부르지만, 제목과 칸은 API 응답 없이 먼저 그려진다.
const CONSOLE_PAGES = [
  { path: '/docs', heading: '문서' },
  { path: '/status', heading: '서비스 상태' },
  { path: '/projects', heading: '프로젝트' },
  { path: '/ai-harness', heading: 'AI 하네스' },
];

for (const { path, heading } of CONSOLE_PAGES) {
  test(`로그인하지 않으면 ${path}는 로그인으로 보낸다`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toContain('/api/login?returnTo=');
  });

  test(`로그인하면 ${path}는 사이드바와 함께 ${heading} 화면을 보여 준다`, async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL);

    await page.goto(path);

    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.getByRole('navigation', { name: '주 메뉴' })).toBeVisible();
  });
}
