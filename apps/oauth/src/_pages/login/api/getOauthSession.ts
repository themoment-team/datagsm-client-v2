import type { ApiResponse } from '@datagsm/core/shared/api';

import { get } from '@/shared/api/index.server';

import type { OauthSession } from '../model/oauthSession';

import 'server-only';

// 토큰이 없거나 만료됐으면 401(ApiError)로 실패한다.
// 남은 시간은 응답을 받은 직후 서버 시계로 계산한다. 브라우저 시계가 틀려도 카운트다운이 어긋나지 않는다.
export const getOauthSession = async (token: string) => {
  const { data } = await get<ApiResponse<OauthSession>>(
    `/v1/oauth/sessions/${encodeURIComponent(token)}`,
  );

  return {
    ...data,
    remainingSeconds: Math.max(0, Math.floor((data.expiresAt - Date.now()) / 1000)),
  };
};
