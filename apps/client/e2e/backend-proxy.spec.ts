import { expect, test } from '@playwright/test';

// /backend의 대소문자만 바꾼 주소는 proxy를 건너뛰므로, next.config rewrite도 맞추지 않아 API 서버로 가지 않아야 한다.
// 넘어가면 토큰 쿠키가 그대로 API 서버에 간다(next.config.ts의 caseSensitiveRoutes).
for (const path of ['/BACKEND/v1/me', '/Backend/v1/me']) {
  test(`${path}: API 서버로 넘기지 않고 404를 반환한다`, async ({ request }) => {
    const response = await request.get(path, {
      headers: { cookie: 'datagsm_at=access; datagsm_rt=refresh' },
    });

    expect(response.status()).toBe(404);
    // API 서버도 404를 돌려줄 수 있으므로 앱의 404 페이지인지까지 확인한다.
    expect(await response.text()).toContain('페이지를 찾을 수 없습니다');
  });
}
