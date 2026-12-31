import { type Account, accountQueries } from '@datagsm/core/entities/account';
import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type ReviewDecision, useReviewTeacherAccount } from './useReviewTeacherAccount';

const { get, patch, del } = vi.hoisted(() => ({ get: vi.fn(), patch: vi.fn(), del: vi.fn() }));

vi.mock('@/shared/api', () => ({ get, patch, del }));

const myKey = accountQueries.my(get).queryKey;
const listParams = { page: 0, size: 10, sortBy: 'CREATED_AT' } as const;
const listKey = accountQueries.list(get, listParams).queryKey;
const pendingKey = accountQueries.list(get, { ...listParams, status: 'PENDING' }).queryKey;

const account = (id: number): Account => ({
  id,
  email: `teacher${id}@example.com`,
  role: 'USER',
  status: 'PENDING',
  objectType: 'TEACHER',
  teacher: null,
  createdAt: null,
});
const accountList = { totalPages: 1, totalElements: 2, accounts: [account(7), account(8)] };

const apiError = (status: number) =>
  new ApiError({ status, code: 'ERR_BAD_REQUEST', message: '오류' });

// 내 계정과 목록을 이미 받아 둔 상태에서 신청을 처리하고, 어느 조회가 무효화됐는지 돌려준다.
const review = async (decision: ReviewDecision) => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(myKey, { id: 1, email: 'admin@gsm.hs.kr', role: 'ADMIN' });
  queryClient.setQueryData(listKey, accountList);
  queryClient.setQueryData(pendingKey, accountList);

  const { result } = renderHook(() => useReviewTeacherAccount(), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
  const error = await act(() =>
    result.current.mutateAsync({ accountId: 7, decision }).then(
      () => null,
      (reason: unknown) => reason,
    ),
  );

  return {
    error,
    listInvalidated: queryClient.getQueryState(listKey)?.isInvalidated,
    myInvalidated: queryClient.getQueryState(myKey)?.isInvalidated,
    list: queryClient.getQueryData(listKey),
    pendingList: queryClient.getQueryData(pendingKey),
  };
};

beforeEach(() => {
  patch.mockReset().mockResolvedValue(undefined);
  del.mockReset().mockResolvedValue(undefined);
});

it('승인은 PATCH로 보낸다', async () => {
  await review('approve');

  expect(patch).toHaveBeenCalledExactlyOnceWith('/v1/accounts/7/approval');
  expect(del).not.toHaveBeenCalled();
});

it('거절은 DELETE로 보낸다', async () => {
  await review('reject');

  expect(del).toHaveBeenCalledExactlyOnceWith('/v1/accounts/7/approval');
  expect(patch).not.toHaveBeenCalled();
});

const reviewedList = { totalPages: 1, totalElements: 1, accounts: [account(8)] };

describe.each([
  { decision: 'approve', request: patch },
  { decision: 'reject', request: del },
] as const)('$decision 뒤 목록 갱신', ({ decision, request }) => {
  it('성공하면 승인 대기 목록에서 빼고 목록만 다시 받게 한다', async () => {
    await expect(review(decision)).resolves.toEqual({
      error: null,
      listInvalidated: true,
      myInvalidated: false,
      list: accountList,
      pendingList: reviewedList,
    });
  });

  it.each([409, 404])(
    '이미 처리된 신청(%i)이면 승인 대기 목록에서 빼고 목록만 다시 받게 한다',
    async (status) => {
      const error = apiError(status);
      request.mockRejectedValue(error);

      await expect(review(decision)).resolves.toEqual({
        error,
        listInvalidated: true,
        myInvalidated: false,
        list: accountList,
        pendingList: reviewedList,
      });
    },
  );

  it.each([500, 0])('그 밖의 실패(%i)면 신청을 목록에 둔 채 다시 받게 한다', async (status) => {
    const error = apiError(status);
    request.mockRejectedValue(error);

    await expect(review(decision)).resolves.toEqual({
      error,
      listInvalidated: true,
      myInvalidated: false,
      list: accountList,
      pendingList: accountList,
    });
  });
});
