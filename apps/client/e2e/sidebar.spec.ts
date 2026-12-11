import { expect, test } from '@playwright/test';

import { signIn } from './signIn';

// 사이드바는 core의 공용 위젯이다. 콘솔 메뉴는 모두 이 앱 안 경로로 이동해야 한다.
// 랜딩(/)에는 사이드바가 없다. 백엔드 없이 열리는 사이드바 화면이 아직 콘솔 404뿐이라 콘솔 경로 아래의 없는 주소로 확인한다.
// 그래서 이 테스트는 404 화면(app/not-found.tsx)에 기대고 있다. 404를 바꾸거나 백엔드 없이 열리는 페이지가 생기면 그 주소로 옮긴다.
// 콘솔 경로는 로그인해야 열리므로 로그인 쿠키를 넣어 둔다.
const SHELL_PAGE = '/applications/this-page-does-not-exist';

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL);
});
test('사이드바의 모든 메뉴가 이 앱 안 경로로 연결된다', async ({ page }) => {
  await page.goto(SHELL_PAGE);

  const nav = page.getByRole('navigation', { name: '주 메뉴' });

  await expect(nav.getByRole('link', { name: 'API 키' })).toHaveAttribute('href', '/api-keys');
  await expect(nav.getByRole('link', { name: '프로젝트' })).toHaveAttribute('href', '/projects');
  await expect(nav.getByRole('link', { name: 'AI 하네스' })).toHaveAttribute('href', '/ai-harness');
  await expect(nav.getByRole('link', { name: '서비스 상태' })).toHaveAttribute('href', '/status');
  await expect(nav.getByRole('link', { name: '문서' })).toHaveAttribute('href', '/docs');
});

test('메뉴를 누르면 앱 안에서 그 화면으로 이동하고 메뉴가 선택된다', async ({ page }) => {
  await page.goto(SHELL_PAGE);

  const docsLink = page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', {
    name: '문서',
  });
  await docsLink.click();

  await expect(page).toHaveURL('/docs');
  await expect(page.getByRole('heading', { level: 1, name: '문서' })).toBeVisible();
  await expect(docsLink).toHaveAttribute('aria-current', 'page');
});

test('계정 메뉴의 로그아웃은 POST /api/logout을 제출하는 버튼이다', async ({ page }) => {
  await page.goto(SHELL_PAGE);

  await expect(
    page.getByRole('navigation', { name: '계정 메뉴' }).getByRole('button', { name: '로그아웃' }),
  ).toBeVisible();
  await expect(page.locator('form[action="/api/logout"][method="post"]')).toHaveCount(1);
});

test('페이지는 화면 높이로 고정되고 사이드바는 Figma 폭(272)으로 제자리에 있다', async ({
  page,
}) => {
  // 지원하는 가장 좁은 화면: 15.6인치 FHD, 125% 배율
  await page.setViewportSize({ width: 1536, height: 750 });
  await page.goto(SHELL_PAGE);

  // 레이아웃 상자로 폭·높이와 위치(왼쪽 위에 붙어 있는지)를 함께 본다.
  const box = await page.getByRole('complementary').boundingBox();
  expect(box).toMatchObject({ x: 0, y: 0, width: 272, height: 750 });

  const pageOverflow = await page.evaluate(() => ({
    y: document.scrollingElement!.scrollHeight - window.innerHeight,
    x: document.scrollingElement!.scrollWidth - window.innerWidth,
  }));
  expect(pageOverflow).toEqual({ y: 0, x: 0 });
});

test('셸 안 화면은 본문 높이만큼만 채워서 본문이 스크롤되지 않는다', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 750 });
  await page.goto(SHELL_PAGE);

  // 404 화면의 main이 본문을 꼭 채운다. 100vh로 채우면 모바일에서 h-dvh보다 커져 본문이 스크롤된다.
  const main = await page.getByRole('main').boundingBox();
  expect(main?.height).toBe(750);

  const bodyOverflow = await page
    .getByRole('main')
    .evaluate(
      (el) =>
        el.parentElement!.parentElement!.scrollHeight -
        el.parentElement!.parentElement!.clientHeight,
    );
  expect(bodyOverflow).toBe(0);
});
