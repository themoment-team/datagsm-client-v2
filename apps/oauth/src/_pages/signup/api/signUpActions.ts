'use server';

import { post, runAction } from '@/shared/api/index.server';

import type { CreateAccountRequest } from '../model/signUpSchema';

// 세 API 모두 성공하면 본문 없이 204다. 요청 한도는 인가 서버가 이메일마다 세므로 Next 서버를 거쳐도 사용자끼리 나눠 쓰지 않는다.

// 400: gsm.hs.kr이 아닌 이메일, 409: 이미 가입한 이메일, 429: 요청 횟수 초과.
// 코드는 5분 동안 쓸 수 있다. 다시 보내면 새 코드로 바뀐다.
export const sendSignUpCode = async (email: string) =>
  runAction(() => post<void>('/v1/accounts/email-verifications', { email }));

// 400: 코드가 틀림, 404: 코드가 없거나 5분이 지남, 429: 요청 횟수 초과.
// 맞혀도 코드는 남아 있고, 가입(POST /v1/accounts) 때 서버가 다시 확인한 뒤 지운다.
export const verifySignUpCode = async (email: string, code: string) =>
  runAction(() => post<void>('/v1/accounts/email-verifications/verify', { email, code }));

// 400: 입력 검증 실패·코드 불일치, 404: 코드가 없거나 5분이 지남, 409: 이미 가입한 이메일, 429: 요청 횟수 초과.
// 선생님은 승인 대기(PENDING)로 만들어져 관리자가 승인해야 로그인할 수 있다.
export const createAccount = async (request: CreateAccountRequest) =>
  runAction(() => post<void>('/v1/accounts', request));
