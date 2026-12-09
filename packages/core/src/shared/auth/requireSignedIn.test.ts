import { afterEach, expect, it, vi } from 'vitest';

import { requireSignedIn } from './requireSignedIn';

const { cookieNames, redirect } = vi.hoisted(() => ({
  cookieNames: new Set<string>(),
  redirect: vi.fn(),
}));

vi.mock('next/headers', () => ({
  cookies: async () => ({ has: (name: string) => cookieNames.has(name) }),
}));
vi.mock('next/navigation', () => ({ redirect }));

afterEach(() => {
  cookieNames.clear();
  redirect.mockReset();
});

it('로그인 표시 쿠키가 없으면 client 로그인으로 보낸다', async () => {
  await requireSignedIn('https://datagsm.kr/');

  expect(redirect).toHaveBeenCalledWith('https://datagsm.kr/api/login');
});

it('로그인 표시 쿠키가 있으면 그대로 둔다', async () => {
  cookieNames.add('datagsm_signed_in');

  await requireSignedIn('https://datagsm.kr');

  expect(redirect).not.toHaveBeenCalled();
});
