import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { submitLogin } from './submitLogin';

vi.mock('@/shared/config', () => ({
  env: { OAUTH_AUTHORIZATION_BASE_URL: 'https://oauth.example.com' },
}));

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

const respond = (status: number, init: { location?: string; body?: unknown } = {}) =>
  fetchMock.mockResolvedValueOnce(
    new Response(init.body === undefined ? null : JSON.stringify(init.body), {
      status,
      headers: init.location ? { Location: init.location } : {},
    }),
  );

const login = () => submitLogin('state-token', { email: 'user@gsm.hs.kr', password: 'password1' });

it('인가 서버에 이메일·비밀번호·토큰을 보내고 리다이렉트를 따라가지 않는다', async () => {
  respond(302, { location: 'https://oauth.example.com/v1/oauth/authorize/session?ticket=t' });

  await login();

  const [url, init] = fetchMock.mock.calls[0]!;
  expect(String(url)).toBe('https://oauth.example.com/v1/oauth/authorize');
  expect(init).toMatchObject({ method: 'POST', redirect: 'manual' });
  expect(JSON.parse(init!.body as string)).toEqual({
    email: 'user@gsm.hs.kr',
    password: 'password1',
    token: 'state-token',
  });
});

it('302면 핸드오프 주소를 돌려준다', async () => {
  respond(302, {
    location: 'https://oauth.example.com/v1/oauth/authorize/session?ticket=t&verifier=v',
  });

  await expect(login()).resolves.toEqual({
    ok: true,
    redirectUrl: 'https://oauth.example.com/v1/oauth/authorize/session?ticket=t&verifier=v',
  });
});

it('302의 주소가 http(s)가 아니면 이동하지 않는다', async () => {
  respond(302, { location: 'javascript:alert(1)' });

  await expect(login()).resolves.toEqual({ ok: false, reason: 'unavailable' });
});

it('400 invalid_request는 토큰 만료다', async () => {
  respond(400, { body: { error: 'invalid_request', error_description: '만료' } });

  await expect(login()).resolves.toEqual({ ok: false, reason: 'expired' });
});

it('입력 검증에 걸린 400은 이메일·비밀번호 불일치로 본다', async () => {
  respond(400, { body: { status: '400 BAD_REQUEST', code: 400, message: '검증 실패' } });

  await expect(login()).resolves.toEqual({ ok: false, reason: 'invalid-credentials' });
});

it.each([
  [401, 'invalid-credentials'],
  [403, 'pending-approval'],
  [409, 'student-number-taken'],
  [422, 'data-edit-required'],
  [429, 'too-many-attempts'],
  [500, 'unavailable'],
])('%i이면 %s로 실패한다', async (status, reason) => {
  respond(status);

  await expect(login()).resolves.toEqual({ ok: false, reason });
});

it('요청이 실패하면 unavailable이다', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'));

  await expect(login()).resolves.toEqual({ ok: false, reason: 'unavailable' });
});

it('정보 변경 값을 함께 싣는다', async () => {
  respond(302, { location: 'https://oauth.example.com/v1/oauth/authorize/session?ticket=t' });

  await submitLogin(
    'state-token',
    { email: 'user@gsm.hs.kr', password: 'password1' },
    { studentGrade: 2, studentClass: 1, studentNumber: 3, majorClubId: 0 },
  );

  expect(JSON.parse(fetchMock.mock.calls[0]![1]!.body as string)).toEqual({
    email: 'user@gsm.hs.kr',
    password: 'password1',
    token: 'state-token',
    studentGrade: 2,
    studentClass: 1,
    studentNumber: 3,
    majorClubId: 0,
  });
});

it('정보 변경 값을 실은 요청의 입력 검증 400은 그 값의 문제다', async () => {
  respond(400, { body: { status: '400 BAD_REQUEST', code: 400, message: '검증 실패' } });

  await expect(
    submitLogin(
      'state-token',
      { email: 'user@gsm.hs.kr', password: 'password1' },
      { studentGrade: 9 },
    ),
  ).resolves.toEqual({ ok: false, reason: 'invalid-data-edit' });
});

it.each([303, 307])('%i 리다이렉트도 핸드오프 주소로 본다', async (status) => {
  respond(status, { location: 'https://oauth.example.com/v1/oauth/authorize/session?ticket=t' });

  await expect(login()).resolves.toEqual({
    ok: true,
    redirectUrl: 'https://oauth.example.com/v1/oauth/authorize/session?ticket=t',
  });
});
