import type { ApiResponse } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { post } from '@/shared/api';

import type { ClientRequest, CreatedOauthClient } from '../model/types';
import { clientQueries } from './clientQueries';
import { CLIENT_URL } from './clientUrl';

// 응답의 client secret은 이때만 받을 수 있으므로 캐시에 넣지 않고 부른 쪽이 완료 창에 바로 보여 준다.
// 다른 mutation과 달리 목록 재조회를 기다리지 않는다. 기다리면 재조회가 끝날 때까지 완료 창이 늦게 열리고,
// 그 사이 화면을 떠나면 이미 만든 클라이언트의 secret을 잃는다. 응답(secret 포함)이 MutationCache에 남지 않게 gcTime은 0이다.
export const useCreateClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: ClientRequest) =>
      (await post<ApiResponse<CreatedOauthClient>, ClientRequest>(CLIENT_URL.create, body)).data,
    // 첫 목록 조회가 아직 진행 중이면(캐시된 목록 없음) invalidateQueries는 그 요청을 그대로 써서
    // 만들기 전 빈 목록이 남는다. 진행 중인 조회를 먼저 취소하고 다시 받는다.
    onSuccess: () => {
      const queryKey = clientQueries.list().queryKey;
      void queryClient
        .cancelQueries({ queryKey })
        .then(() => queryClient.invalidateQueries({ queryKey }));
    },
    gcTime: 0,
  });
};
