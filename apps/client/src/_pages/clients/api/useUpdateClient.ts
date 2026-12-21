import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { patch } from '@/shared/api';

import type { OauthClient, UpdateClientRequest } from '../model/types';
import { clientQueries } from './clientQueries';
import { CLIENT_URL } from './clientUrl';

export const useUpdateClient = (clientId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: UpdateClientRequest) =>
      (
        await patch<ApiResponse<OauthClient>, UpdateClientRequest>(
          CLIENT_URL.detail(clientId),
          body,
        )
      ).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clientQueries.list().queryKey }),
  });
};
