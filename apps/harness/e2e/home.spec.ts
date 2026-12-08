import { expect, test } from '@playwright/test';

import { signIn } from './signIn';

test('로그인하지 않으면 홈에서 로그인으로 보낸다', async ({ request }) => {
  const response = await request.get('/', { maxRedirects: 0 });

  expect(response.status()).toBe(307);
  expect(response.headers().location).toBe('/api/login?returnTo=%2F');
});

test('home renders heading', async ({ page, context, baseURL }) => {
  await signIn(context, baseURL);
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1, name: 'AI 하네스' })).toBeVisible();
});
