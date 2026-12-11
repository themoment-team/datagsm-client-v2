import { ApiError } from '@datagsm/core/shared/api';
import { isAxiosError } from 'axios';

import 'server-only';

// Server Function이 브라우저에 돌려주는 결과다. 실패는 HTTP 상태로 나누고, message는 서버가 본문에 준 문구다
// (요청 횟수 초과처럼 서버 문구를 그대로 보일 때 쓴다). 서버 문구가 없으면 빈 문자열이다.
// ApiError.message는 본문에 문구가 없으면 axios 문구("Request failed with status code 429")로 채워지므로
// 그대로 넘기면 화면에 영어 오류가 보인다. 그래서 원본 응답 본문에서 다시 읽는다.
// 응답이 없는 실패(네트워크, 시간 초과)는 status 0이다.
// ApiError는 클래스라 Server Function 경계를 넘으면 instanceof가 깨지므로 일반 객체로 바꿔 돌려준다.
export type ActionResult = { ok: true } | { ok: false; status: number; message: string };

const readServerMessage = (cause: unknown) => {
  if (!isAxiosError(cause)) return '';
  const body: unknown = cause.response?.data;
  const message =
    typeof body === 'object' && body !== null ? (body as { message?: unknown }).message : undefined;
  return typeof message === 'string' ? message : '';
};

export const runAction = async (request: () => Promise<unknown>): Promise<ActionResult> => {
  try {
    await request();
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, status: error.status, message: readServerMessage(error.cause) };
    }
    return { ok: false, status: 0, message: '' };
  }
};
