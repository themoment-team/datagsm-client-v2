import { ApiError } from '@datagsm/core/shared/api';
import { afterEach, expect, it, vi } from 'vitest';

import { post, put } from '@/shared/api/index.server';

import { resetPassword, sendResetPasswordCode } from './resetPasswordActions';

vi.mock('server-only', () => ({}));
// index.server는 server-only이고 env를 읽으므로 둘을 바꾼 뒤 HTTP 메서드만 가짜로 둔다. runAction은 실제 것을 쓴다.
vi.mock('@/shared/config', () => ({
  env: { OAUTH_AUTHORIZATION_BASE_URL: 'https://oauth.example.com' },
}));
vi.mock('@/shared/api/index.server', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  post: vi.fn(),
  put: vi.fn(),
}));

const postMock = vi.mocked(post);
const putMock = vi.mocked(put);

afterEach(() => {
  postMock.mockReset();
  putMock.mockReset();
});

const REQUEST = { email: 's25008@gsm.hs.kr', code: '25095814', newPassword: 'password1' };
const apiError = (status: number) =>
  new ApiError({ status, code: 'ERR_BAD_REQUEST', message: '실패' });

it('코드를 인가 서버 비밀번호 초기화 API로 보낸다', async () => {
  postMock.mockResolvedValueOnce(undefined);

  await expect(sendResetPasswordCode('s25008@gsm.hs.kr')).resolves.toEqual({ ok: true });
  expect(postMock).toHaveBeenCalledWith('/v1/accounts/password-resets', {
    email: 's25008@gsm.hs.kr',
  });
});

it('코드를 확인한 뒤 비밀번호를 바꾼다', async () => {
  postMock.mockResolvedValueOnce(undefined);
  putMock.mockResolvedValueOnce(undefined);

  await expect(resetPassword(REQUEST)).resolves.toEqual({ ok: true });
  expect(postMock).toHaveBeenCalledWith('/v1/accounts/password-resets/verification', {
    email: REQUEST.email,
    code: REQUEST.code,
  });
  expect(putMock).toHaveBeenCalledWith('/v1/accounts/password', REQUEST);
});

it('코드 확인이 실패하면 바꾸지 않고 verify 단계 실패로 돌려준다', async () => {
  postMock.mockRejectedValueOnce(apiError(400));

  await expect(resetPassword(REQUEST)).resolves.toEqual({
    ok: false,
    status: 400,
    message: '실패',
    step: 'verify',
  });
  expect(putMock).not.toHaveBeenCalled();
});

it('비밀번호 변경이 실패하면 change 단계 실패로 돌려준다', async () => {
  postMock.mockResolvedValueOnce(undefined);
  putMock.mockRejectedValueOnce(apiError(400));

  await expect(resetPassword(REQUEST)).resolves.toEqual({
    ok: false,
    status: 400,
    message: '실패',
    step: 'change',
  });
});
