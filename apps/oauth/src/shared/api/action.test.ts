import { ApiError } from '@datagsm/core/shared/api';
import { AxiosError, AxiosHeaders } from 'axios';
import { expect, it, vi } from 'vitest';

import { runAction } from './action';

vi.mock('server-only', () => ({}));

const apiError = (status: number, data: unknown) => {
  const cause = new AxiosError(
    `Request failed with status code ${status}`,
    'ERR_BAD_REQUEST',
    undefined,
    undefined,
    {
      status,
      statusText: '',
      headers: {},
      config: { headers: new AxiosHeaders() },
      data,
    },
  );
  return new ApiError(
    { status, code: 'ERR_BAD_REQUEST', message: `Request failed with status code ${status}` },
    { cause },
  );
};

it('성공하면 ok다', async () => {
  await expect(runAction(() => Promise.resolve())).resolves.toEqual({ ok: true });
});

it('서버가 본문에 준 문구를 돌려준다', async () => {
  const error = apiError(429, { status: '429', code: 429, message: '요청 횟수를 초과했습니다.' });

  await expect(runAction(() => Promise.reject(error))).resolves.toEqual({
    ok: false,
    status: 429,
    message: '요청 횟수를 초과했습니다.',
  });
});

it('본문에 문구가 없으면 axios 문구 대신 빈 문자열을 돌려준다', async () => {
  await expect(runAction(() => Promise.reject(apiError(429, '')))).resolves.toEqual({
    ok: false,
    status: 429,
    message: '',
  });
});

it('ApiError가 아니면 상태 0이다', async () => {
  await expect(runAction(() => Promise.reject(new Error('boom')))).resolves.toEqual({
    ok: false,
    status: 0,
    message: '',
  });
});
