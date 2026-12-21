import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { post } from '@/shared/api';

import type { ClientRequest, CreatedOauthClient } from '../model/types';
import { clientQueries } from './clientQueries';
import { CLIENT_URL } from './clientUrl';

// 응답의 client secret은 이때만 받을 수 있으므로 캐시에 넣지 않고 부른 쪽이 완료 창에 바로 보여 준다.
export const useCreateClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: ClientRequest) =>
      (await post<ApiResponse<CreatedOauthClient>, ClientRequest>(CLIENT_URL.create, body)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clientQueries.list().queryKey }),
  });
};
