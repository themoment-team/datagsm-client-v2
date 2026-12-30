import type { ApiResponse } from '@datagsm/core/shared/api';
import { queryOptions } from '@tanstack/react-query';

import { get } from '@/shared/api';

import type { ApiKeyList, ApiKeyListParams } from '../model/apiKey';
import { API_KEY_URL } from './apiKeyUrl';

export const apiKeyQueries = {
  all: () => ['api-keys'] as const,
  lists: () => [...apiKeyQueries.all(), 'list'] as const,
  // 키 하나만 주는 관리자 API는 없다. 목록 응답에 상세 칸이 쓰는 값이 모두 있다.
  list: (params: ApiKeyListParams) =>
    queryOptions({
      queryKey: [...apiKeyQueries.lists(), params],
      queryFn: async () => (await get<ApiResponse<ApiKeyList>>(API_KEY_URL.list, { params })).data,
    }),
};
