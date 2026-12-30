import { ApiError } from '@datagsm/core/shared/api';
import type { QueryClient } from '@tanstack/react-query';

import type { ApiKey, ApiKeyList } from '../model/apiKey';
import { apiKeyQueries } from './apiKeyQueries';

// 키가 서버에 더 없는지 본다. 404는 이미 삭제된 키이고, 410은 갱신 기간(만료 뒤 15일)이 지나
// 연장 요청을 받은 서버가 그 자리에서 삭제한 키다.
export const isApiKeyGone = (error: unknown) =>
  error instanceof ApiError && (error.status === 404 || error.status === 410);

// 받아 둔 목록을 바로 고친다. 목록을 다시 받지 못해도 화면에 옛 만료일이나 삭제한 키가 남지 않는다.
export const replaceApiKey = (queryClient: QueryClient, next: ApiKey) => {
  queryClient.setQueriesData<ApiKeyList>(
    { queryKey: apiKeyQueries.lists() },
    (list) =>
      list && {
        ...list,
        apiKeys: list.apiKeys.map((apiKey) => (apiKey.id === next.id ? next : apiKey)),
      },
  );
};

export const removeApiKey = (queryClient: QueryClient, apiKeyId: number) => {
  queryClient.setQueriesData<ApiKeyList>({ queryKey: apiKeyQueries.lists() }, (list) => {
    if (!list?.apiKeys.some(({ id }) => id === apiKeyId)) return list;

    return {
      ...list,
      totalElements: list.totalElements - 1,
      apiKeys: list.apiKeys.filter(({ id }) => id !== apiKeyId),
    };
  });
};
