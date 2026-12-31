import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { patch } from '@/shared/api';

import type { ApiKey } from '../model/apiKey';
import type { ExtendApiKeyRequest } from '../model/extendApiKeySchema';
import { isApiKeyGone, removeApiKey, replaceApiKey } from './apiKeyCache';
import { apiKeyQueries } from './apiKeyQueries';
import { API_KEY_URL } from './apiKeyUrl';

// 만료일을 바꾸고 바뀐 키를 돌려준다. 서버는 원래 만료일이 아니라 지금부터 days일 뒤로 정한다.
export const useExtendApiKey = (apiKeyId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: ExtendApiKeyRequest) =>
      (
        await patch<ApiResponse<ApiKey>, ExtendApiKeyRequest>(
          API_KEY_URL.expiration(apiKeyId),
          body,
        )
      ).data,
    onSuccess: (extended) => replaceApiKey(queryClient, extended),
    onError: (error) => {
      if (isApiKeyGone(error)) removeApiKey(queryClient, apiKeyId);
    },
    // 실패해도 서버는 처리했을 수 있어(응답만 끊긴 경우) 늘 목록을 다시 받는다.
    // Promise를 돌려주면 목록을 받을 때까지 창이 기다리므로 돌려주지 않는다.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: apiKeyQueries.lists() });
    },
  });
};
