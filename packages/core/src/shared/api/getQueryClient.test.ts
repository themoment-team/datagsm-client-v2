import type * as ReactQuery from '@tanstack/react-query';
import { onlineManager } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';

// isServer는 모듈을 불러올 때 정해지는 상수라서, 값을 바꿔 가며 getQueryClient를 새로 불러온다.
const loadGetQueryClient = async (isServer: boolean) => {
  vi.resetModules();
  vi.doMock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof ReactQuery>()),
    isServer,
  }));

  const { getQueryClient } = await import('./index');

  return getQueryClient;
};

afterEach(() => {
  vi.doUnmock('@tanstack/react-query');
  onlineManager.setOnline(true);
});

it('getQueryClient가 서버에서는 새 인스턴스, 브라우저에서는 같은 인스턴스를 준다', async () => {
  const getServerQueryClient = await loadGetQueryClient(true);
  const getBrowserQueryClient = await loadGetQueryClient(false);

  expect(getServerQueryClient()).not.toBe(getServerQueryClient());
  expect(getBrowserQueryClient()).toBe(getBrowserQueryClient());
});

it('getQueryClient가 만든 클라이언트의 staleTime은 60초다', async () => {
  const getQueryClient = await loadGetQueryClient(false);

  expect(getQueryClient().getDefaultOptions().queries?.staleTime).toBe(60 * 1000);
});

it('getQueryClient가 만든 클라이언트는 오프라인이어도 변경 요청을 미루지 않고 바로 실패시킨다', async () => {
  const queryClient = (await loadGetQueryClient(false))();
  const mutationFn = vi.fn().mockRejectedValue(new Error('Network Error'));
  onlineManager.setOnline(false);

  const mutation = queryClient.getMutationCache().build(queryClient, { mutationFn });

  await expect(mutation.execute(undefined)).rejects.toThrow('Network Error');
  expect(mutationFn).toHaveBeenCalledOnce();
});
