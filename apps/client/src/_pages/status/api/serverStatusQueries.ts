import type { ApiResponse } from '@datagsm/core/shared/api';
import { queryOptions } from '@tanstack/react-query';

import { get } from '@/shared/api';

import type { DailyStatusList, DayStatusDetail, IncidentList } from '../model/types';
import { SERVER_STATUS_URL } from './serverStatusUrl';

// 서버가 받는 최댓값이다. 막대 툴팁의 장애 시간도 이 목록으로 계산하므로 90일 치를 되도록 모두 받는다.
const INCIDENT_LIMIT = 100;

export const serverStatusQueries = {
  all: () => ['server-status'] as const,
  daily: () =>
    queryOptions({
      queryKey: [...serverStatusQueries.all(), 'daily'],
      queryFn: async () => (await get<ApiResponse<DailyStatusList>>(SERVER_STATUS_URL.daily)).data,
    }),
  day: (date: string) =>
    queryOptions({
      queryKey: [...serverStatusQueries.all(), 'day', date],
      queryFn: async () =>
        (await get<ApiResponse<DayStatusDetail>>(SERVER_STATUS_URL.day(date))).data,
    }),
  incidents: () =>
    queryOptions({
      queryKey: [...serverStatusQueries.all(), 'incidents'],
      queryFn: async () =>
        (
          await get<ApiResponse<IncidentList>>(SERVER_STATUS_URL.incidents, {
            params: { limit: INCIDENT_LIMIT },
          })
        ).data,
    }),
};
