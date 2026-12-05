import { ApiError } from '@datagsm/core/shared/api';
import { afterEach, expect, it, vi } from 'vitest';

import { post } from '@/shared/api/index.server';

import { createAccount, sendSignUpCode, verifySignUpCode } from './signUpActions';

vi.mock('server-only', () => ({}));
vi.mock('@/shared/api/index.server', async () => ({
  post: vi.fn(),
  runAction: (await import('@/shared/api/action')).runAction,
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

it('API 오류는 상태와 서버 문구로 돌려준다', async () => {
  postMock.mockRejectedValueOnce(
    new ApiError({ status: 429, code: 'ERR_BAD_REQUEST', message: '요청 횟수를 초과했습니다.' }),
  );

  await expect(sendSignUpCode('s25008@gsm.hs.kr')).resolves.toEqual({
    ok: false,
    status: 429,
    message: '요청 횟수를 초과했습니다.',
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
