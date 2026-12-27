import type { ApiResponse } from '@datagsm/core/shared/api';
import { queryOptions } from '@tanstack/react-query';

import { get } from '@/shared/api';

import type { ClubList, ClubListParams } from '../model/club';

export const clubQueries = {
  all: () => ['clubs'] as const,
  lists: () => [...clubQueries.all(), 'list'] as const,
  list: (params: ClubListParams) =>
    queryOptions({
      queryKey: [...clubQueries.lists(), params],
      queryFn: async () => (await get<ApiResponse<ClubList>>('/v1/clubs', { params })).data,
    }),
};
