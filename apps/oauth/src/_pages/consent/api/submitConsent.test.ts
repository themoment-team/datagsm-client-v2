import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { submitConsent } from './submitConsent';

const fetchMock = vi.fn<typeof fetch>();
const URL_ = 'https://oauth.example.com/v1/oauth/authorize/consent';

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

const respond = (status: number, body?: unknown) =>
  fetchMock.mockResolvedValueOnce(
    new Response(body === undefined ? null : JSON.stringify(body), { status }),
  );

it('브라우저가 쿠키를 실어 토큰과 동의 여부를 직접 보내고, 리다이렉트는 따라가지 않는다', async () => {
  respond(200, { redirectUrl: 'https://service.example.com/cb?code=c' });

  await submitConsent(URL_, 'state-token', true);

  const [url, init] = fetchMock.mock.calls[0]!;
  expect(url).toBe(URL_);
  expect(init).toMatchObject({ method: 'POST', credentials: 'include', redirect: 'manual' });
  expect(JSON.parse(init!.body as string)).toEqual({ token: 'state-token', approved: true });
});

it.each([
  ['감싸지 않은 응답', { redirectUrl: 'https://service.example.com/cb?code=c' }],
  [
    '공통 응답 형식',
    { status: '200 OK', code: 200, data: { redirectUrl: 'https://service.example.com/cb?code=c' } },
  ],
])('%s에서 이동할 주소를 꺼낸다', async (_, body) => {
  respond(200, body);

  await expect(submitConsent(URL_, 't', true)).resolves.toEqual({
    ok: true,
    redirectUrl: 'https://service.example.com/cb?code=c',
  });
});

it.each([
  ['주소가 없음', {}],
  ['http(s)가 아님', { redirectUrl: 'javascript:alert(1)' }],
])('200이어도 %s이면 bad-response다', async (_, body) => {
  respond(200, body);

  await expect(submitConsent(URL_, 't', false)).resolves.toEqual({
    ok: false,
    reason: 'bad-response',
  });
});

it.each([
  [400, 'request-expired'],
  [401, 'session-expired'],
  [500, 'failed'],
])('%i이면 %s다', async (status, reason) => {
  respond(status);

  await expect(submitConsent(URL_, 't', true)).resolves.toEqual({ ok: false, reason });
});

it('302를 받아 opaqueredirect가 되면 bad-format이다', async () => {
  fetchMock.mockResolvedValueOnce({ type: 'opaqueredirect', ok: false, status: 0 } as Response);

  await expect(submitConsent(URL_, 't', true)).resolves.toEqual({
    ok: false,
    reason: 'bad-format',
  });
});

it('요청이 실패하면 network다', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

  await expect(submitConsent(URL_, 't', true)).resolves.toEqual({ ok: false, reason: 'network' });
});
