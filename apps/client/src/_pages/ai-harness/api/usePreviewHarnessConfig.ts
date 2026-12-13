import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation } from '@tanstack/react-query';

import { post } from '@/shared/api';

import { HARNESS_REPOSITORY_URL } from '../api/harnessRepositoryUrl';
import type { HarnessConfigRequest } from '../model/harnessConfigSchema';
import type { HarnessConfigPreview } from '../model/types';

// 저장소에는 아무것도 쓰지 않는 계산이지만 POST라서 '다음'을 누를 때만 보낸다.
// 어떤 선택으로 계산했는지는 mutation의 variables에 남아 설정 PR을 만들 때 그대로 쓴다.
export const usePreviewHarnessConfig = (owner: string, repo: string) =>
  useMutation({
    mutationFn: async (body: HarnessConfigRequest) =>
      (
        await post<ApiResponse<HarnessConfigPreview>, HarnessConfigRequest>(
          HARNESS_REPOSITORY_URL.configPreview(owner, repo),
          body,
        )
      ).data,
  });
