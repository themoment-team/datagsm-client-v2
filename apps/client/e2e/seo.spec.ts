import { expect, test } from '@playwright/test';

import { signIn } from './signIn';

// 랜딩(/)만 검색 결과에 나오게 하고, 로그인 뒤에 쓰는 콘솔 화면은 noindex다. 공유 미리보기 정보는 둔다.
const origin = 'http://localhost:3000';

test('랜딩은 색인을 허용하고 canonical과 미리보기 정보를 가진다', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', origin);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'DataGSM');
  // og:url은 레이아웃에서 모든 페이지가 물려받으므로 두지 않는다. 공유 플랫폼은 공유한 주소를 쓴다.
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    new RegExp(`^${origin}/opengraph-image\\.png`),
  );
});

test('콘솔 화면은 noindex이고 canonical이 없다', async ({ page, context, baseURL }) => {
  await signIn(context, baseURL);
  await page.goto('/docs');

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test('robots.txt는 수집을 허용하고 sitemap 주소를 알려 준다', async ({ request }) => {
  const body = await (await request.get('/robots.txt')).text();

  expect(body).toContain('Allow: /');
  expect(body).not.toContain('Disallow');
  expect(body).toContain(`Sitemap: ${origin}/sitemap.xml`);
});

test('sitemap.xml은 랜딩만 나열한다', async ({ request }) => {
  const body = await (await request.get('/sitemap.xml')).text();

  expect(body).toContain(`<loc>${origin}/</loc>`);
  expect(body.match(/<loc>/g)).toHaveLength(1);
});
