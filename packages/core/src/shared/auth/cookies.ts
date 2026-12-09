import type { NextRequest, NextResponse } from 'next/server';

import { getSharedCookieDomain } from '@datagsm/core/shared/lib';

import type { OauthTokens } from './oauth';

// 모두 이 앱 도메인에만 저장하는 httpOnly 쿠키다(host-only). 다른 서브도메인 앱과 공유하지 않는다.
export const ACCESS_TOKEN_COOKIE = 'datagsm_at';
export const REFRESH_TOKEN_COOKIE = 'datagsm_rt';
// client에 로그인했다는 표시만 담는 쿠키다. 토큰과 달리 모든 서브도메인(docs·status·projects)이 함께 읽는다.
// 이 앱들은 토큰을 받지 않으므로 이 쿠키로 로그인 여부를 알고 화면을 고른다. 값은 비밀이 아니고 누구나 만들 수 있어서
// 권한 판단에는 쓰지 않는다. client만 저장·삭제하며 refresh token과 같은 수명으로 함께 갱신한다.
export const SIGNED_IN_COOKIE = 'datagsm_signed_in';
// 로그인 시작부터 콜백까지 state·PKCE verifier·돌아갈 경로를 담아 두는 임시 쿠키다.
export const LOGIN_FLOW_COOKIE = 'datagsm_login';

export const LOGIN_PATH = '/api/login';
export const CALLBACK_PATH = '/api/callback';
export const LOGOUT_PATH = '/api/logout';

// access token 쿠키는 실제 만료보다 60초 먼저 사라지게 둔다.
// 쿠키가 없고 refresh token이 있으면 proxy가 갱신하므로, 만료된 토큰이 백엔드에 닿지 않는다.
const ACCESS_TOKEN_EXPIRY_MARGIN_SECONDS = 60;
// refresh token 수명(30일)이다. token 응답에 수명이 없어 문서 값을 쓴다.
const REFRESH_TOKEN_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

export const cookieOptions = (request: NextRequest, maxAge: number, path = '/') => ({
  httpOnly: true,
  secure: request.nextUrl.protocol === 'https:',
  sameSite: 'lax' as const,
  path,
  maxAge,
});

export const setTokenCookies = (
  request: NextRequest,
  response: NextResponse,
  tokens: OauthTokens,
) => {
  const accessMaxAge = Math.max(tokens.expiresIn - ACCESS_TOKEN_EXPIRY_MARGIN_SECONDS, 0);

  response.cookies.set(
    ACCESS_TOKEN_COOKIE,
    tokens.accessToken,
    cookieOptions(request, accessMaxAge),
  );
  response.cookies.set(
    REFRESH_TOKEN_COOKIE,
    tokens.refreshToken,
    cookieOptions(request, REFRESH_TOKEN_MAX_AGE_SECONDS),
  );
};

export const clearTokenCookies = (response: NextResponse) => {
  response.cookies.delete(ACCESS_TOKEN_COOKIE);
  response.cookies.delete(REFRESH_TOKEN_COOKIE);
};

const sharedCookieOptions = (request: NextRequest) => {
  const domain = getSharedCookieDomain(request.nextUrl.hostname);

  return domain ? { domain } : {};
};

export const setSignedInCookie = (request: NextRequest, response: NextResponse) => {
  response.cookies.set(SIGNED_IN_COOKIE, '1', {
    ...cookieOptions(request, REFRESH_TOKEN_MAX_AGE_SECONDS),
    ...sharedCookieOptions(request),
  });
};

// 쿠키는 저장할 때와 같은 Domain·Path로 지워야 지워진다.
export const clearSignedInCookie = (request: NextRequest, response: NextResponse) => {
  response.cookies.delete({ name: SIGNED_IN_COOKIE, path: '/', ...sharedCookieOptions(request) });
};
