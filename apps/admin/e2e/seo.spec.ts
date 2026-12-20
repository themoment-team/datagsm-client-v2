import { expect, test } from '@playwright/test';

// 로그인 뒤에 쓰는 앱이라 검색 결과에 나오지 않게 한다. 공유 미리보기 정보는 둔다.
const origin = 'http://localhost:3001';

test('페이지에 noindex가 붙고 미리보기 정보는 절대 URL로 나간다', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'DataGSM Admin',
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `${origin}`);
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
