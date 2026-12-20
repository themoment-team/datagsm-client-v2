import { expect, test } from '@playwright/test';

// 공개 사이트라 검색 엔진에 노출한다. 절대 URL은 이 앱의 배포 주소(playwright.config.ts의 APP_*_URL) 기준이다.
const origin = 'http://localhost:3002';

test('홈은 제목·설명·canonical·미리보기 정보를 가지고 색인을 막지 않는다', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('DataGSM Docs');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${origin}`);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'DataGSM Docs',
  );
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'DataGSM');
  // og:url은 레이아웃에서 모든 페이지가 물려받으므로 두지 않는다. 공유 플랫폼은 공유한 주소를 쓴다.
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    new RegExp(`^${origin}/opengraph-image\\.png`),
  );
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test('robots.txt는 수집을 허용하고 sitemap 주소를 알려 준다', async ({ request }) => {
  const body = await (await request.get('/robots.txt')).text();

  expect(body).toContain('Allow: /');
  expect(body).not.toContain('Disallow');
  expect(body).toContain(`Sitemap: ${origin}/sitemap.xml`);
});

test('문서 페이지는 고유한 제목·설명과 자기 주소의 canonical을 가진다', async ({ page }) => {
  await page.goto('/oauth/pkce');

  await expect(page).toHaveTitle('PKCE 가이드 | DataGSM Docs');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /PKCE/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${origin}/oauth/pkce`,
  );
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test('sitemap.xml은 홈과 모든 문서를 절대 URL로 나열한다', async ({ request }) => {
  const body = await (await request.get('/sitemap.xml')).text();

  expect(body).toContain(`<loc>${origin}/</loc>`);
  expect(body).toContain(`<loc>${origin}/oauth/pkce</loc>`);
  expect(body).toContain(`<loc>${origin}/api/http/neis/meals</loc>`);
});

test('404는 색인하지 않고 canonical이 없다', async ({ page }) => {
  await page.goto('/seo-missing-route');

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});
