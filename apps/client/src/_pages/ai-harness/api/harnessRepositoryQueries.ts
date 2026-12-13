import type { ApiResponse } from '@datagsm/core/shared/api';
import { queryOptions } from '@tanstack/react-query';

import { get } from '@/shared/api';

import type { HarnessRepositoryDetail, HarnessRepositoryList } from '../model/types';
import { HARNESS_REPOSITORY_URL } from './harnessRepositoryUrl';

export const SYNC_POLL_INTERVAL = 10_000;

// 서버가 매번 GitHub를 다시 읽으므로, 설치처럼 GitHub 화면에서 바뀐 결과는 다시 조회해야 반영된다.
export const harnessRepositoryQueries = {
  all: () => ['harness-repositories'] as const,
  list: () =>
    queryOptions({
      queryKey: [...harnessRepositoryQueries.all(), 'list'],
      queryFn: async () =>
        (await get<ApiResponse<HarnessRepositoryList>>(HARNESS_REPOSITORY_URL.list)).data,
    }),
  details: () => [...harnessRepositoryQueries.all(), 'detail'] as const,
  detail: (owner: string, repo: string) =>
    queryOptions({
      queryKey: [...harnessRepositoryQueries.details(), owner, repo],
      // '지금 동기화'로 요청한 실행이 진행 중이면 끝날 때까지 다시 읽어 '동기화 요청됨'을 푼다.
      refetchInterval: (query) =>
        query.state.data?.latestSyncRun?.state === 'IN_PROGRESS' ? SYNC_POLL_INTERVAL : false,
      queryFn: async () =>
        (
          await get<ApiResponse<HarnessRepositoryDetail>>(
            HARNESS_REPOSITORY_URL.detail(owner, repo),
          )
        ).data,
    }),
};
