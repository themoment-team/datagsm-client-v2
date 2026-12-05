'use server';

import { env } from '@/shared/config';

import type { DataEditPayload } from '../model/dataEdit';
import type { LoginRequest } from '../model/loginSchema';

export type LoginFailure =
  | 'expired'
  | 'invalid-credentials'
  | 'pending-approval'
  | 'data-edit-required'
  | 'invalid-data-edit'
  | 'student-number-taken'
  | 'too-many-attempts'
  | 'unavailable';

export type LoginResult = { ok: true; redirectUrl: string } | { ok: false; reason: LoginFailure };

const FAILURE_BY_STATUS: Partial<Record<number, LoginFailure>> = {
  401: 'invalid-credentials',
  403: 'pending-approval',
  409: 'student-number-taken',
  422: 'data-edit-required',
  429: 'too-many-attempts',
};

// 400은 두 가지다. 로그인 토큰이 없거나 만료되면 OAuth 오류 형식({ error: 'invalid_request' })이고,
// 입력값 검증에 걸리면 공통 응답 형식이다. 처음 로그인에서는 이메일 형식·비밀번호 길이(8~100자)라서 맞는 계정이
// 있을 수 없으므로 비밀번호가 틀린 것과 같이 안내한다. 정보 변경 값을 실은 요청이면 그 값의 문제다.
const readBadRequest = async (response: Response, hasDataEdit: boolean): Promise<LoginFailure> => {
  const body: unknown = await response.json().catch(() => null);
  const isOauthError =
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    body.error === 'invalid_request';

  if (isOauthError) return 'expired';
  return hasDataEdit ? 'invalid-data-edit' : 'invalid-credentials';
};

// 로그인은 Next 서버가 인가 서버로 보낸다(BFF). 인가 서버도 이 호출을 서버 간 요청으로 보고 설계됐다.
// 성공하면 302로 핸드오프 주소(/v1/oauth/authorize/session?ticket=...)를 준다. 브라우저가 그 주소로
// 직접 이동해야 인가 서버가 SSO 세션 쿠키를 심고 서비스로 돌려보내므로, 따라가지 않고 주소만 돌려준다.
// 정보 변경 요청(422)을 받은 학생은 입력한 값(dataEdit)을 실어 다시 보낸다. 서버가 반영한 뒤 로그인을 끝낸다.
export const submitLogin = async (
  token: string,
  { email, password }: LoginRequest,
  dataEdit?: DataEditPayload,
): Promise<LoginResult> => {
  let response: Response;

  try {
    response = await fetch(new URL('/v1/oauth/authorize', env.OAUTH_AUTHORIZATION_BASE_URL), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email, password, token, ...dataEdit }),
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
    return { ok: false, reason: await readBadRequest(response, dataEdit !== undefined) };
  }

  return { ok: false, reason: FAILURE_BY_STATUS[response.status] ?? 'unavailable' };
};
