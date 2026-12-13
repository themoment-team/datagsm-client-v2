import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { post } from '@/shared/api';

import { harnessRepositoryQueries } from '../api/harnessRepositoryQueries';
import { HARNESS_REPOSITORY_URL } from '../api/harnessRepositoryUrl';
import type { HarnessSyncRun } from '../model/types';

// 이 저장소만 바로 동기화한다. 결과는 동기화 PR로 열린다.
// 응답이 상세의 latestSyncRun과 같은 값이라 상세를 다시 읽지 않고 캐시에만 넣는다(상세는 GitHub를 거쳐 느리다).
export const useSyncHarnessRepository = (owner: string, repo: string) => {
  const queryClient = useQueryClient();
  const detailKey = harnessRepositoryQueries.detail(owner, repo).queryKey;

  return useMutation({
    mutationFn: async () =>
      (await post<ApiResponse<HarnessSyncRun>>(HARNESS_REPOSITORY_URL.sync(owner, repo))).data,
    onSuccess: (latestSyncRun) =>
      queryClient.setQueryData(detailKey, (detail) => detail && { ...detail, latestSyncRun }),
  });
};
