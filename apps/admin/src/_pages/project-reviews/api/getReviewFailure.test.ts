import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { get } from '@/shared/api';

import type { ProjectEditRequest, ProjectRequestStatus, ReviewGroup } from '../model/types';
import { StaleReviewError } from './assertReviewCurrent';
import { getReviewFailure } from './getReviewFailure';
import { projectReviewQueries } from './projectReviewQueries';

vi.mock('@/shared/api', () => ({ get: vi.fn() }));

const getMock = vi.mocked(get);
const apiError = (status: number) =>
  new ApiError({ status, code: 'ERR_BAD_REQUEST', message: '실패' });

let queryClient: QueryClient;

beforeEach(() => {
  getMock.mockReset();
  queryClient = new QueryClient();
});

describe('getReviewFailure', () => {
  it.each<[ReviewGroup, ProjectRequestStatus, string]>([
    ['edit', 'ACCEPTED', 'processed'],
    ['edit', 'REJECTED', 'processed'],
    ['edit', 'PENDING', 'duplicate-name'],
    ['deletion', 'ACCEPTED', 'processed'],
    ['deletion', 'PENDING', 'unknown'],
  ])('승인이 409이고 %s 신청이 %s이면 %s', async (group, requestStatus, expected) => {
    getMock.mockResolvedValueOnce({ data: { id: 3, requestStatus } });

    await expect(
      getReviewFailure(queryClient, 'accept', { group, id: 3 }, apiError(409)),
    ).resolves.toBe(expected);
  });

  it('방금 받은 캐시가 있어도 다시 받는다', async () => {
    // 앱의 QueryClient처럼 staleTime이 있어도 캐시를 쓰지 않아야 한다.
    queryClient.setDefaultOptions({ queries: { staleTime: 60_000 } });
    const target = { group: 'edit', id: 3 } as const;
    queryClient.setQueryData(projectReviewQueries.detail(target).queryKey, {
      group: 'edit',
      request: { id: 3, requestStatus: 'PENDING' } as ProjectEditRequest,
    });
    getMock.mockResolvedValueOnce({ data: { id: 3, requestStatus: 'ACCEPTED' } });

    await expect(getReviewFailure(queryClient, 'accept', target, apiError(409))).resolves.toBe(
      'processed',
    );
  });

  it.each([
    [500, 'unknown'],
    [404, 'missing'],
  ])('승인의 409 뒤 상세가 %i이면 던지지 않고 %s이다', async (status, expected) => {
    getMock.mockRejectedValueOnce(apiError(status));

    await expect(
      getReviewFailure(queryClient, 'accept', { group: 'edit', id: 3 }, apiError(409)),
    ).resolves.toBe(expected);
  });

  it.each([
    ['거절의 409', 'reject', apiError(409), 'processed'],
    ['승인의 404', 'accept', apiError(404), 'missing'],
    ['거절의 404', 'reject', apiError(404), 'missing'],
    ['응답 없음', 'accept', apiError(0), 'unknown'],
    ['API 오류가 아닌 실패', 'accept', new Error('실패'), 'unknown'],
    ['보내기 전 확인에서 바뀐 신청', 'accept', new StaleReviewError('changed'), 'changed'],
    ['보내기 전 확인에서 처리된 신청', 'reject', new StaleReviewError('processed'), 'processed'],
  ] as const)('%s은 다시 받지 않고 구분한다', async (_case, action, error, expected) => {
    await expect(
      getReviewFailure(queryClient, action, { group: 'edit', id: 3 }, error),
    ).resolves.toBe(expected);
    expect(getMock).not.toHaveBeenCalled();
  });
});
