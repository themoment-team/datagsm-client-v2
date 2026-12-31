import type { ApiGet, ApiResponse } from '@datagsm/core/shared/api';
import { queryOptions } from '@tanstack/react-query';

import type { AccountList, AccountListParams, MyAccount } from '../model/account';
import { ACCOUNT_URL } from './accountUrl';

// core는 앱의 HTTP 메서드를 가져올 수 없으므로 get을 받는다. 브라우저에서는 앱의 @/shared/api,
// 서버(RSC)에서 미리 받을 때는 @/shared/api/index.server의 get을 넘긴다. 키가 같아 서버가 받은 값을 브라우저가 이어 쓴다.
export const accountQueries = {
  all: () => ['accounts'] as const,
  my: (get: ApiGet) =>
    queryOptions({
      queryKey: [...accountQueries.all(), 'my'],
      // 서버는 학생·동아리·프로젝트까지 함께 준다. 그대로 돌려주면 dehydrate로 화면마다 HTML에 실리므로 쓰는 값만 고른다.
      queryFn: async (): Promise<MyAccount> => {
        const { id, email, role } = (await get<ApiResponse<MyAccount>>(ACCOUNT_URL.my)).data;
        return { id, email, role };
      },
    }),
  lists: () => [...accountQueries.all(), 'list'] as const,
  // 목록 응답에 상세 화면이 쓰는 값이 모두 있어 계정 하나를 따로 조회하지 않는다.
  list: (get: ApiGet, params: AccountListParams) =>
    queryOptions({
      queryKey: [...accountQueries.lists(), params],
      queryFn: async () => (await get<ApiResponse<AccountList>>(ACCOUNT_URL.list, { params })).data,
    }),
};
