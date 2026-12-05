import { ApiError } from '@datagsm/core/shared/api';
import { afterEach, expect, it, vi } from 'vitest';

import { post } from '@/shared/api/index.server';

import { getDataEditRequirements } from './getDataEditRequirements';

vi.mock('@/shared/api/index.server', () => ({ post: vi.fn() }));

const postMock = vi.mocked(post);

afterEach(() => {
  postMock.mockReset();
});

const credentials = { email: 'user@gsm.hs.kr', password: 'password1' };
const respond = (fields: unknown[]) =>
  postMock.mockResolvedValueOnce({ status: '200 OK', code: 200, message: 'OK', data: { fields } });

it('로그인 이메일·비밀번호로 항목을 조회해 돌려준다', async () => {
  const fields = [
    { name: 'STUDENT_NUMBER' },
    { name: 'MAJOR_CLUB', options: [{ value: 0, label: '무소속' }] },
  ];
  respond(fields);

  await expect(getDataEditRequirements(credentials)).resolves.toEqual({ ok: true, fields });
  expect(postMock).toHaveBeenCalledWith('/v1/oauth/authorize/data-edit-requirements', credentials);
});

it('화면이 모르는 항목이 섞이면 쓰지 않는다', async () => {
  respond([{ name: 'STUDENT_NUMBER' }, { name: 'PHONE_NUMBER' }]);

  await expect(getDataEditRequirements(credentials)).resolves.toEqual({
    ok: false,
    reason: 'unsupported',
  });
});

it('항목이 없으면 쓰지 않는다', async () => {
  respond([]);

  await expect(getDataEditRequirements(credentials)).resolves.toEqual({
    ok: false,
    reason: 'unsupported',
  });
});

it.each([
  [429, 'too-many-attempts'],
  [404, 'unavailable'],
  [0, 'unavailable'],
])('%i로 실패하면 %s다', async (status, reason) => {
  postMock.mockRejectedValueOnce(new ApiError({ status, code: 'ERR', message: '실패' }));

  await expect(getDataEditRequirements(credentials)).resolves.toEqual({ ok: false, reason });
});
