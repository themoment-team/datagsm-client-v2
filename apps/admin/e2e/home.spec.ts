import { expect, test } from '@playwright/test';

test('홈은 학생 관리로 넘기고, 로그인하지 않았으면 로그인으로 보낸다', async ({ request }) => {
  const home = await request.get('/', { maxRedirects: 0 });
  expect(home.status()).toBe(307);
  expect(home.headers()['location']).toBe('/students');

  const students = await request.get('/students', { maxRedirects: 0 });
  expect(students.status()).toBe(307);
  expect(students.headers()['location']).toContain('/api/login?returnTo=%2Fstudents');
});
