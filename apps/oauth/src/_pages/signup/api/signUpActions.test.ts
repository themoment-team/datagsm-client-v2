import { ApiError } from '@datagsm/core/shared/api';
import { afterEach, expect, it, vi } from 'vitest';

import { post } from '@/shared/api/index.server';

import { createAccount, sendSignUpCode, verifySignUpCode } from './signUpActions';

vi.mock('server-only', () => ({}));
// index.server는 server-only이고 env를 읽으므로 둘을 바꾼 뒤 HTTP 메서드만 가짜로 둔다. runAction은 실제 것을 쓴다.
vi.mock('@/shared/config', () => ({
  env: { OAUTH_AUTHORIZATION_BASE_URL: 'https://oauth.example.com' },
}));
vi.mock('@/shared/api/index.server', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  post: vi.fn(),
}));

const postMock = vi.mocked(post);

afterEach(() => {
  postMock.mockReset();
});

it('코드 전송·확인·가입을 인가 서버 계정 API로 보낸다', async () => {
  postMock.mockResolvedValue(undefined);
  const account = {
    objectType: 'STUDENT',
    email: 's25008@gsm.hs.kr',
    password: 'password1',
    code: '25095814',
  } as const;

  await expect(sendSignUpCode('s25008@gsm.hs.kr')).resolves.toEqual({ ok: true });
  await expect(verifySignUpCode('s25008@gsm.hs.kr', '25095814')).resolves.toEqual({ ok: true });
  await expect(createAccount(account)).resolves.toEqual({ ok: true });

  expect(postMock.mock.calls).toEqual([
    ['/v1/accounts/email-verifications', { email: 's25008@gsm.hs.kr' }],
    ['/v1/accounts/email-verifications/verify', { email: 's25008@gsm.hs.kr', code: '25095814' }],
    ['/v1/accounts', account],
  ]);
});

it('API 오류는 상태로 돌려주고, 서버 본문 문구가 없으면 message는 빈 문자열이다', async () => {
  postMock.mockRejectedValueOnce(
    new ApiError({ status: 429, code: 'ERR_BAD_REQUEST', message: '요청 횟수를 초과했습니다.' }),
  );

  await expect(sendSignUpCode('s25008@gsm.hs.kr')).resolves.toEqual({
    ok: false,
    status: 429,
    message: '',
  });
});

it('API 오류가 아니면 상태 0으로 돌려준다', async () => {
  postMock.mockRejectedValueOnce(new Error('boom'));

  await expect(verifySignUpCode('s25008@gsm.hs.kr', '1')).resolves.toEqual({
    ok: false,
    status: 0,
    message: '',
  });
});
