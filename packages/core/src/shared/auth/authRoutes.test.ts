import { NextRequest } from 'next/server';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createAuthRoutes, toSafeReturnTo } from './authRoutes';

const env = {
  OAUTH_AUTHORIZATION_BASE_URL: 'https://oauth.example',
  OAUTH_CLIENT_ID: 'client-id',
  OAUTH_CLIENT_SECRET: 'client-secret',
};

const { login, callback, logout } = createAuthRoutes(env);

const request = (path: string, init: { method?: string; headers?: Record<string, string> } = {}) =>
  new NextRequest(new URL(path, 'https://datagsm.kr'), init);

const loginFlowCookie = (flow: object) =>
  `datagsm_login=${encodeURIComponent(JSON.stringify(flow))}`;

describe('login', () => {
  it('PKCE와 state를 담아 인가 서버로 보내고 임시 쿠키를 남긴다', async () => {
    const response = await login(request('/api/login?returnTo=%2Fapi-keys'));
    const location = new URL(response.headers.get('location') ?? '');
    const flow = JSON.parse(response.cookies.get('datagsm_login')?.value ?? '{}');

    expect(location.origin + location.pathname).toBe('https://oauth.example/v1/oauth/authorize');
    expect(Object.fromEntries(location.searchParams)).toMatchObject({
      client_id: 'client-id',
      redirect_uri: 'https://datagsm.kr/api/callback',
      response_type: 'code',
      code_challenge_method: 'S256',
      state: flow.state,
    });
    expect(location.searchParams.get('code_challenge')).not.toBe(flow.codeVerifier);
    expect(location.searchParams.has('scope')).toBe(false);
    expect(flow.returnTo).toBe('/api-keys');
    expect(response.cookies.get('datagsm_login')).toMatchObject({
      httpOnly: true,
      secure: true,
      path: '/api/callback',
    });
  });

  it('외부 주소로 돌아가려는 요청은 홈으로 바꾼다', async () => {
    const response = await login(request('/api/login?returnTo=https%3A%2F%2Fevil.example'));

    expect(JSON.parse(response.cookies.get('datagsm_login')?.value ?? '{}').returnTo).toBe('/');
  });

  it('탭 문자로 모양 검사를 우회해 외부로 돌아가려는 요청도 홈으로 바꾼다', async () => {
    const response = await login(request('/api/login?returnTo=%2F%09%2Fevil.example%2Fx'));

    expect(JSON.parse(response.cookies.get('datagsm_login')?.value ?? '{}').returnTo).toBe('/');
  });
});

describe('callback', () => {
  const flow = { state: 'state-1', codeVerifier: 'verifier-1', returnTo: '/api-keys' };

  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        Response.json({ access_token: 'access-1', refresh_token: 'refresh-1', expires_in: 3600 }),
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('code를 토큰으로 바꿔 httpOnly 쿠키에 담고 원래 경로로 보낸다', async () => {
    const response = await callback(
      request('/api/callback?code=code-1&state=state-1', {
        headers: { cookie: loginFlowCookie(flow) },
      }),
    );

    expect(fetch).toHaveBeenCalledWith(
      new URL('https://oauth.example/v1/oauth/token'),
      expect.objectContaining({ method: 'POST' }),
    );
    expect(JSON.parse(vi.mocked(fetch).mock.calls[0]?.[1]?.body as string)).toEqual({
      grant_type: 'authorization_code',
      code: 'code-1',
      redirect_uri: 'https://datagsm.kr/api/callback',
      client_id: 'client-id',
      client_secret: 'client-secret',
      code_verifier: 'verifier-1',
    });
    expect(response.headers.get('location')).toBe('https://datagsm.kr/api-keys');
    expect(response.cookies.get('datagsm_at')).toMatchObject({
      value: 'access-1',
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      // 실제 만료보다 60초 먼저 사라지게 해서 proxy가 미리 갱신하게 한다.
      maxAge: 3540,
    });
    expect(response.cookies.get('datagsm_rt')).toMatchObject({
      value: 'refresh-1',
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });
  });

  it('state가 다르면 토큰을 요청하지 않고 400으로 답하며 임시 쿠키를 지운다', async () => {
    const response = await callback(
      request('/api/callback?code=code-1&state=other', {
        headers: { cookie: loginFlowCookie(flow) },
      }),
    );

    expect(response.status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
    expect(response.cookies.get('datagsm_login')).toMatchObject({
      value: '',
      path: '/api/callback',
    });
  });

  it('사용자가 동의를 거부하면 403으로 답하고 임시 쿠키를 지운다', async () => {
    const response = await callback(
      request('/api/callback?error=access_denied&error_description=denied&state=state-1', {
        headers: { cookie: loginFlowCookie(flow) },
      }),
    );

    expect(response.status).toBe(403);
    await expect(response.text()).resolves.toContain('권한에 동의해야');
    expect(fetch).not.toHaveBeenCalled();
    expect(response.cookies.get('datagsm_login')?.value).toBe('');
  });

  it('state가 맞지 않는 오류 콜백은 오류 내용보다 state 검증을 먼저 한다', async () => {
    const response = await callback(
      request('/api/callback?error=access_denied&state=other', {
        headers: { cookie: loginFlowCookie(flow) },
      }),
    );

    expect(response.status).toBe(400);
  });

  it('인가 서버가 잠시 요청을 받지 못하면 503으로 답한다', async () => {
    const response = await callback(
      request('/api/callback?error=temporarily_unavailable&state=state-1', {
        headers: { cookie: loginFlowCookie(flow) },
      }),
    );

    expect(response.status).toBe(503);
    expect(await response.text()).toContain('잠시 뒤 다시 로그인해 주세요');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('그 밖의 오류나 code가 없는 콜백은 400으로 답한다', async () => {
    const response = await callback(
      request('/api/callback?error=server_error&state=state-1', {
        headers: { cookie: loginFlowCookie(flow) },
      }),
    );

    expect(response.status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('임시 쿠키의 돌아갈 경로가 외부 주소로 해석되면 홈으로 보낸다', async () => {
    const response = await callback(
      request('/api/callback?code=code-1&state=state-1', {
        headers: { cookie: loginFlowCookie({ ...flow, returnTo: '/\t/evil.example/x' }) },
      }),
    );

    expect(response.headers.get('location')).toBe('https://datagsm.kr/');
  });

  it('임시 쿠키가 없으면 400으로 답한다', async () => {
    const response = await callback(request('/api/callback?code=code-1&state=state-1'));

    expect(response.status).toBe(400);
  });

  it('토큰 발급이 실패하면 쿠키를 만들지 않고 502로 답하며 임시 쿠키를 지운다', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 400 }));

    const response = await callback(
      request('/api/callback?code=code-1&state=state-1', {
        headers: { cookie: loginFlowCookie(flow) },
      }),
    );

    expect(response.status).toBe(502);
    expect(response.cookies.get('datagsm_at')).toBeUndefined();
    expect(response.cookies.get('datagsm_login')?.value).toBe('');
  });
});

describe('logout', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 200 })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('같은 사이트의 요청이면 refresh token을 폐기하고 토큰 쿠키를 지운 뒤 홈으로 보낸다', async () => {
    const response = await logout(
      request('/api/logout', {
        method: 'POST',
        headers: {
          origin: 'https://datagsm.kr',
          cookie: 'datagsm_at=access-1; datagsm_rt=refresh-1',
        },
      }),
    );

    expect(fetch).toHaveBeenCalledWith(
      new URL('https://oauth.example/v1/oauth/revoke'),
      expect.objectContaining({ method: 'POST' }),
    );
    expect(JSON.parse(vi.mocked(fetch).mock.calls[0]?.[1]?.body as string)).toEqual({
      token: 'refresh-1',
      token_type_hint: 'refresh_token',
      client_id: 'client-id',
      client_secret: 'client-secret',
    });
    expect(response.status).toBe(303);
    expect(response.cookies.get('datagsm_at')?.value).toBe('');
    expect(response.cookies.get('datagsm_rt')?.value).toBe('');
  });

  it.each([
    ['인가 서버가 오류로 응답해도', () => Promise.resolve(new Response(null, { status: 404 }))],
    ['인가 서버에 닿지 못해도', () => Promise.reject(new TypeError('fetch failed'))],
  ])('%s 토큰 쿠키를 지우고 로그아웃한다', async (_, respond) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.mocked(fetch).mockImplementationOnce(respond);

    const response = await logout(
      request('/api/logout', {
        method: 'POST',
        headers: { origin: 'https://datagsm.kr', cookie: 'datagsm_rt=refresh-1' },
      }),
    );

    expect(response.status).toBe(303);
    expect(response.cookies.get('datagsm_rt')?.value).toBe('');
    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0]?.join(' ')).not.toContain('refresh-1');
  });

  it('인가 서버가 응답하지 않으면 5초 뒤 폐기를 포기하고 로그아웃한다', async () => {
    vi.useFakeTimers();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // 가짜 타이머로 시간을 넘길 수 있게 AbortSignal.timeout을 setTimeout으로 바꾼다.
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockImplementation((ms) => {
      const controller = new AbortController();
      setTimeout(() => controller.abort(new DOMException('timed out', 'TimeoutError')), ms);
      return controller.signal;
    });
    vi.mocked(fetch).mockImplementationOnce(
      (_, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
        }),
    );

    const pending = logout(
      request('/api/logout', {
        method: 'POST',
        headers: { origin: 'https://datagsm.kr', cookie: 'datagsm_rt=refresh-1' },
      }),
    );
    await vi.advanceTimersByTimeAsync(5000);
    const response = await pending;

    expect(timeout).toHaveBeenCalledWith(5000);
    expect(response.status).toBe(303);
    expect(response.cookies.get('datagsm_rt')?.value).toBe('');
  });

  it('refresh token 쿠키가 없으면 폐기 요청 없이 쿠키만 지운다', async () => {
    const response = await logout(
      request('/api/logout', { method: 'POST', headers: { origin: 'https://datagsm.kr' } }),
    );

    expect(fetch).not.toHaveBeenCalled();
    expect(response.status).toBe(303);
  });

  it('다른 사이트에서 온 요청은 폐기하지 않고 403으로 막는다', async () => {
    const response = await logout(
      request('/api/logout', {
        method: 'POST',
        headers: { origin: 'https://evil.example', cookie: 'datagsm_rt=refresh-1' },
      }),
    );

    expect(fetch).not.toHaveBeenCalled();
    expect(response.status).toBe(403);
  });
});

it.each([
  ['/api-keys?page=2', '/api-keys?page=2'],
  ['/docs#oauth', '/docs#oauth'],
  ['/', '/'],
  [null, '/'],
  ['', '/'],
  ['api-keys', '/'],
  ['https://evil.example', '/'],
  ['https://datagsm.kr/api-keys', '/'],
  ['//evil.example', '/'],
  ['/\\evil.example', '/'],
  ['/\t/evil.example/x', '/'],
  ['/\n/evil.example', '/'],
  ['/\r/evil.example', '/'],
  ['\t//evil.example', '/'],
  ['/.//evil.example', '/'],
  ['/%2F%2Fevil.example', '/%2F%2Fevil.example'],
])('돌아갈 경로 %j는 %j로 바꾼다', (input, expected) => {
  expect(toSafeReturnTo(input, 'https://datagsm.kr')).toBe(expected);
});
