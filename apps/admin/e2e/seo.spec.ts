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

test('robots.txt는 모든 수집을 막는다', async ({ request }) => {
  const body = await (await request.get('/robots.txt')).text();

  expect(body).toContain('Disallow: /');
  expect(body).not.toContain('Sitemap');
});
