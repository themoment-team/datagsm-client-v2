'use server';

import { ApiError } from '@datagsm/core/shared/api';

import { post } from '@/shared/api/index.server';

import type { CreateAccountRequest } from '../model/signUpSchema';

// 실패는 HTTP 상태로 나눈다. message는 서버 문구이고, 요청 횟수 초과(429)처럼 서버 문구를 그대로 보일 때 쓴다.
// 응답이 없는 실패(네트워크, 시간 초과)는 status 0이다.
export type SignUpActionResult = { ok: true } | { ok: false; status: number; message: string };

// 세 API 모두 성공하면 본문 없이 204다. 요청 한도는 인가 서버가 이메일마다 세므로 Next 서버를 거쳐도 사용자끼리 나눠 쓰지 않는다.
const run = async (request: () => Promise<void>): Promise<SignUpActionResult> => {
  try {
    await request();
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, status: error.status, message: error.message };
    }
    return { ok: false, status: 0, message: '' };
  }
};

// 400: gsm.hs.kr이 아닌 이메일, 409: 이미 가입한 이메일, 429: 요청 횟수 초과.
// 코드는 5분 동안 쓸 수 있다. 다시 보내면 새 코드로 바뀐다.
export const sendSignUpCode = async (email: string) =>
  run(() => post<void>('/v1/accounts/email-verifications', { email }));

// 400: 코드가 틀림, 404: 코드가 없거나 5분이 지남, 429: 요청 횟수 초과.
// 맞혀도 코드는 남아 있고, 가입(POST /v1/accounts) 때 서버가 다시 확인한 뒤 지운다.
export const verifySignUpCode = async (email: string, code: string) =>
  run(() => post<void>('/v1/accounts/email-verifications/verify', { email, code }));

// 400: 입력 검증 실패·코드 불일치, 404: 코드가 없거나 5분이 지남, 409: 이미 가입한 이메일, 429: 요청 횟수 초과.
// 선생님은 승인 대기(PENDING)로 만들어져 관리자가 승인해야 로그인할 수 있다.
export const createAccount = async (request: CreateAccountRequest) =>
  run(() => post<void>('/v1/accounts', request));
