import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation } from '@tanstack/react-query';

import { get } from '@/shared/api';

import { HARNESS_REPOSITORY_URL } from '../api/harnessRepositoryUrl';
import type { HarnessInstallUrl } from '../model/types';

interface InstallTarget {
  owner: string;
  repo: string;
}

// GitHub App 설치 화면 주소를 받는다. 설치할 저장소는 GitHub 화면에서 직접 고른다.
export const useIssueHarnessInstallUrl = () =>
  useMutation({
    mutationFn: async ({ owner, repo }: InstallTarget) =>
      (await get<ApiResponse<HarnessInstallUrl>>(HARNESS_REPOSITORY_URL.installUrl(owner, repo)))
        .data,
  });
