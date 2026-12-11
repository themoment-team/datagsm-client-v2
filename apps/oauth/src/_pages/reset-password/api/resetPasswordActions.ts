'use server';

import { type ActionResult, post, put, runAction } from '@/shared/api/index.server';

import type { ResetPasswordRequest } from '../model/resetPasswordSchema';

// 성공하면 본문 없이 204다. 요청 한도는 인가 서버가 이메일마다 센다.

// 가입하지 않은 이메일이어도 204다. 인가 서버가 계정이 있는지 알려 주지 않으려고 메일만 보내지 않는다.
// 400: 이메일 형식, 429: 요청 횟수 초과. 코드는 5분 동안 쓸 수 있고, 다시 보내면 새 코드로 바뀐다.
export const sendResetPasswordCode = async (email: string) =>
  runAction(() => post<void>('/v1/accounts/password-resets', { email }));

export type ResetPasswordResult =
  { ok: true } | (Extract<ActionResult, { ok: false }> & { step: 'verify' | 'change' });

// 인가 서버는 코드를 먼저 확인(POST …/verification)해야 비밀번호를 바꿔 준다(PUT /v1/accounts/password).
// Figma에는 코드 확인 단계가 따로 없어서 '비밀번호 바꾸기' 한 번에 둘을 차례로 보낸다.
// - verify 400: 코드가 틀림, 404: 코드가 없거나 5분이 지남(가입하지 않은 이메일도 여기다), 429: 요청 횟수 초과.
// - change 400: 이전 비밀번호와 같음, 404: 코드가 없거나 5분이 지남, 429: 요청 횟수 초과.
// 바꾸면 인가 서버가 그 계정의 refresh token과 SSO 세션을 모두 끊는다.
export const resetPassword = async ({
  email,
  code,
  newPassword,
}: ResetPasswordRequest): Promise<ResetPasswordResult> => {
  const verified = await runAction(() =>
    post<void>('/v1/accounts/password-resets/verification', { email, code }),
  );
  if (!verified.ok) return { ...verified, step: 'verify' };

  const changed = await runAction(() =>
    put<void>('/v1/accounts/password', { email, code, newPassword }),
  );
  if (!changed.ok) return { ...changed, step: 'change' };

  return { ok: true };
};
