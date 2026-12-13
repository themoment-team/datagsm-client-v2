import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { post } from '@/shared/api';

import { harnessRepositoryQueries } from '../api/harnessRepositoryQueries';
import { HARNESS_REPOSITORY_URL } from '../api/harnessRepositoryUrl';
import type { HarnessConfigRequest } from '../model/harnessConfigSchema';
import type { HarnessPullRequest } from '../model/types';

// 설정 PR을 만들면 상세의 '열린 설정 PR'이 바뀐다. 저장소 설정은 PR이 병합돼야 바뀌므로 목록은 그대로 둔다.
// 대상 브랜치(baseBranch)는 보내지 않는다. 서버가 설정의 base_branch, 없으면 기본 브랜치로 보낸다.
export const useCreateHarnessConfigPullRequest = (owner: string, repo: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: HarnessConfigRequest) =>
      (
        await post<ApiResponse<HarnessPullRequest>, HarnessConfigRequest>(
          HARNESS_REPOSITORY_URL.configPullRequests(owner, repo),
          body,
        )
      ).data,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: harnessRepositoryQueries.detail(owner, repo).queryKey,
      }),
  });
};
