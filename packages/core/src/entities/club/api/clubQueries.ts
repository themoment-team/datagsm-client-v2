import type { ApiGet, ApiResponse } from '@datagsm/core/shared/api';
import { queryOptions } from '@tanstack/react-query';

import type { ClubList, ClubListParams } from '../model/club';
import { CLUB_URL } from './clubUrl';

// core는 앱의 HTTP 메서드를 가져올 수 없으므로 get을 받는다(accountQueries와 같다).
export const clubQueries = {
  all: () => ['clubs'] as const,
  lists: () => [...clubQueries.all(), 'list'] as const,
  list: (get: ApiGet, params: ClubListParams) =>
    queryOptions({
      queryKey: [...clubQueries.lists(), params],
      queryFn: async () => (await get<ApiResponse<ClubList>>(CLUB_URL.list, { params })).data,
    }),
};
