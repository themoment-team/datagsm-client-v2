import { expect, test } from '@playwright/test';

// 로그인 뒤에 쓰는 앱이라 검색 결과에 나오지 않게 한다. 공유 미리보기 정보는 둔다.
const origin = 'http://localhost:3001';

test('페이지에 noindex가 붙고 미리보기 정보는 절대 URL로 나간다', async ({ context, page }) => {
  // 모든 화면이 로그인 뒤에 있으므로 토큰 쿠키가 있는 것처럼 연다. 메타데이터는 계정 확인 결과와 상관없이 나간다.
  await context.addCookies([{ name: 'datagsm_at', value: 'access', url: origin }]);
  await page.goto('/students');

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'DataGSM Admin',
  );
  // og:url은 레이아웃에서 모든 페이지가 물려받으므로 두지 않는다. 공유 플랫폼은 공유한 주소를 쓴다.
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    new RegExp(`^${origin}/opengraph-image\\.png`),
  );
});

// 막으면 검색 로봇이 페이지의 noindex를 읽지 못한다. 알릴 페이지가 없으므로 sitemap은 없다.
test('robots.txt는 noindex를 읽을 수 있게 수집을 막지 않고 sitemap을 알리지 않는다', async ({
  request,
}) => {
  const body = await (await request.get('/robots.txt')).text();

  expect(body).toContain('Allow: /');
  expect(body).not.toContain('Disallow');
  expect(body).not.toContain('Sitemap');
});
