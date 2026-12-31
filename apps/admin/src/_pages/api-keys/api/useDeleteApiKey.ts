import type { ApiMessageResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { del } from '@/shared/api';

import { isApiKeyGone, removeApiKey } from './apiKeyCache';
import { apiKeyQueries } from './apiKeyQueries';
import { API_KEY_URL } from './apiKeyUrl';

export const useDeleteApiKey = (apiKeyId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => del<ApiMessageResponse>(API_KEY_URL.detail(apiKeyId)),
    onSuccess: () => removeApiKey(queryClient, apiKeyId),
    onError: (error) => {
      if (isApiKeyGone(error)) removeApiKey(queryClient, apiKeyId);
    },
    // 목록을 다시 받는 이유와 기다리지 않는 이유는 useExtendApiKey와 같다.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: apiKeyQueries.lists() });
    },
  });
};
