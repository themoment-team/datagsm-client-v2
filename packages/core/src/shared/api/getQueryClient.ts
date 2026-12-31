import { isServer, QueryClient } from '@tanstack/react-query';

const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        retry: 1,
      },
      mutations: {
        // 기본값('online')이면 오프라인일 때 실패하지 않고 멈췄다가 연결되면 뒤늦게 요청을 보낸다.
        // 삭제 같은 요청이 사용자가 모르는 때에 실행되지 않게 바로 보내고 실패를 알린다.
        networkMode: 'always',
      },
    },
  });

let browserQueryClient: QueryClient | undefined;

// 서버는 요청끼리 캐시가 섞이지 않도록 매번 새로 만들고, 브라우저는 하나를 계속 쓴다.
export const getQueryClient = () => {
  if (isServer) {
    return makeQueryClient();
  }

  browserQueryClient ??= makeQueryClient();

  return browserQueryClient;
};
