import type { ApiResponse } from '@datagsm/core/shared/api';
import { queryOptions } from '@tanstack/react-query';

import { get } from '@/shared/api';

import type { AvailableScopeList, ClientUsage, OauthClientList, UsagePeriod } from '../model/types';
import { CLIENT_URL } from './clientUrl';

// 사용 가능한 권한 범위는 애플리케이션 관리자가 바꿀 때만 달라지므로 오래 둔다.
const SCOPES_STALE_TIME = 30 * 60_000;
// 사용량은 분 단위로 쌓이므로 1분 안에는 다시 받지 않는다. 목록의 줄마다 같은 키를 상세와 함께 쓴다.
const USAGE_STALE_TIME = 60_000;

export const clientQueries = {
  all: () => ['oauth-clients'] as const,
  // page·size 없이 첫 페이지(서버 기본 100개)만 받는다. 넘는 개수는 목록 칸이 totalElements로 알린다.
  list: () =>
    queryOptions({
      queryKey: [...clientQueries.all(), 'list'],
      queryFn: async () => (await get<ApiResponse<OauthClientList>>(CLIENT_URL.my)).data,
    }),
  availableScopes: () =>
    queryOptions({
      queryKey: [...clientQueries.all(), 'available-scopes'],
      queryFn: async () =>
        (await get<ApiResponse<AvailableScopeList>>(CLIENT_URL.availableScopes)).data.list,
      staleTime: SCOPES_STALE_TIME,
    }),
  usages: () => [...clientQueries.all(), 'usage'] as const,
  usage: (clientId: string, period: UsagePeriod) =>
    queryOptions({
      queryKey: [...clientQueries.usages(), clientId, period],
      queryFn: async () =>
        (await get<ApiResponse<ClientUsage>>(CLIENT_URL.usage(clientId, period))).data,
      staleTime: USAGE_STALE_TIME,
    }),
};
