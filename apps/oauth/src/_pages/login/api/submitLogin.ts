'use server';

import { env } from '@/shared/config';

import type { LoginRequest } from '../model/loginSchema';

export type LoginFailure =
  | 'expired'
  | 'invalid-credentials'
  | 'pending-approval'
  | 'data-edit-required'
  | 'too-many-attempts'
  | 'unavailable';

export type LoginResult = { ok: true; redirectUrl: string } | { ok: false; reason: LoginFailure };

const FAILURE_BY_STATUS: Partial<Record<number, LoginFailure>> = {
  401: 'invalid-credentials',
  403: 'pending-approval',
  422: 'data-edit-required',
  429: 'too-many-attempts',
};

// 400은 두 가지다. 로그인 토큰이 없거나 만료되면 OAuth 오류 형식({ error: 'invalid_request' })이고,
// 이메일 형식·비밀번호 길이(8~100자) 검증에 걸리면 공통 응답 형식이다. 검증 실패는 맞는 계정이 있을 수 없으므로
// 비밀번호가 틀린 것과 같이 안내한다.
const readBadRequest = async (response: Response): Promise<LoginFailure> => {
  const body: unknown = await response.json().catch(() => null);
  const isOauthError =
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    body.error === 'invalid_request';

  return isOauthError ? 'expired' : 'invalid-credentials';
};

// 로그인은 Next 서버가 인가 서버로 보낸다(BFF). 인가 서버도 이 호출을 서버 간 요청으로 보고 설계됐다.
// 성공하면 302로 핸드오프 주소(/v1/oauth/authorize/session?ticket=...)를 준다. 브라우저가 그 주소로
// 직접 이동해야 인가 서버가 SSO 세션 쿠키를 심고 서비스로 돌려보내므로, 따라가지 않고 주소만 돌려준다.
export const submitLogin = async (
  token: string,
  { email, password }: LoginRequest,
): Promise<LoginResult> => {
  let response: Response;

  try {
    response = await fetch(new URL('/v1/oauth/authorize', env.OAUTH_AUTHORIZATION_BASE_URL), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email, password, token }),
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return { ok: false, reason: 'unavailable' };
  }

  if (response.status === 302) {
    const location = response.headers.get('Location');
    const redirectUrl = location ? new URL(location, env.OAUTH_AUTHORIZATION_BASE_URL) : null;

    // 서버가 준 주소라도 javascript: 같은 스킴이면 이동하지 않는다.
    if (redirectUrl?.protocol === 'https:' || redirectUrl?.protocol === 'http:') {
      return { ok: true, redirectUrl: redirectUrl.toString() };
    }

    return { ok: false, reason: 'unavailable' };
  }

  if (response.status === 400) {
    return { ok: false, reason: await readBadRequest(response) };
  }

  return { ok: false, reason: FAILURE_BY_STATUS[response.status] ?? 'unavailable' };
};
