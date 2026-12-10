import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation } from '@tanstack/react-query';

import { get } from '@/shared/api';

import { HARNESS_REPOSITORY_URL } from '../api/harnessRepositoryUrl';
import { toastApiError } from '../lib/format';
import type { HarnessInstallUrl } from '../model/types';

interface InstallTarget {
  owner: string;
  repo: string;
  // 누를 때 먼저 연 빈 창. 팝업 차단으로 열지 못했으면 null이다.
  popup: Window | null;
}

// GitHub App 설치 화면 주소를 받아 미리 연 빈 창을 그 주소로 옮긴다. 설치할 저장소는 GitHub 화면에서 직접 고른다.
// 창 이동은 mutate 콜백이 아니라 여기 둔다. 주소를 받기 전에 상세를 떠나면 mutate 콜백이 불리지 않아 빈 창이 남기 때문이다.
export const useIssueHarnessInstallUrl = () =>
  useMutation({
    mutationFn: async ({ owner, repo }: InstallTarget) =>
      (await get<ApiResponse<HarnessInstallUrl>>(HARNESS_REPOSITORY_URL.installUrl(owner, repo)))
        .data,
    onSuccess: ({ installUrl }, { popup }) => {
      if (!popup) {
        window.location.assign(installUrl);
        return;
      }
      popup.opener = null;
      popup.location.href = installUrl;
    },
    onError: (error, { popup }) => {
      popup?.close();
      toastApiError(error, '설치 화면 주소를 받지 못했습니다');
    },
  });
