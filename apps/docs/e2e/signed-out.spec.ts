import { expect, test } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

// 로그아웃 상태의 화면이 디자인되기 전까지는 client 로그인 표시 쿠키가 없으면 client 로그인으로 보낸다.
for (const path of ['/', '/signed-out-missing-route']) {
  test(`${path}: 로그아웃 상태면 client 로그인으로 보낸다`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe('http://localhost:3000/api/login');
  });
}
