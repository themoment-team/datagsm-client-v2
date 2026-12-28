import { createElement, type ReactNode } from 'react';

import { QueryClient, QueryClientProvider, type QueryKey } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { post } from '@/shared/api';

import type { ProjectReview } from '../model/types';
import { projectReviewQueries } from './projectReviewQueries';
import { useAcceptProjectReview } from './useAcceptProjectReview';
import { useRejectProjectReview } from './useRejectProjectReview';

vi.mock('@/shared/api', () => ({ get: vi.fn(), post: vi.fn() }));

const postMock = vi.mocked(post);
const params = { requestStatus: 'PENDING', page: 0, size: 10 } as const;

// 무효화 범위를 보려고 미리 채워 두는 캐시. 신청 3이 처리 대상이고 프로젝트 10에 딸려 있다.
const KEYS: Record<string, QueryKey> = {
  수정목록: projectReviewQueries.list('edit', params).queryKey,
  삭제목록: projectReviewQueries.list('deletion', params).queryKey,
  수정상세: projectReviewQueries.detail({ group: 'edit', id: 3 }).queryKey,
  다른수정상세: projectReviewQueries.detail({ group: 'edit', id: 4 }).queryKey,
  삭제상세: projectReviewQueries.detail({ group: 'deletion', id: 3 }).queryKey,
  프로젝트: projectReviewQueries.project(10).queryKey,
  다른프로젝트: projectReviewQueries.project(11).queryKey,
  신청자: projectReviewQueries.requester(7).queryKey,
};

// 훅이 읽는 값만 채운다.
const update = { group: 'edit', request: { id: 3, originalProjectId: 10 } } as ProjectReview;
const create = { group: 'edit', request: { id: 3, originalProjectId: null } } as ProjectReview;
const deletion = { group: 'deletion', request: { id: 3, projectId: 10 } } as ProjectReview;

let queryClient: QueryClient;

const wrapper = ({ children }: { children: ReactNode }) =>
  createElement(QueryClientProvider, { client: queryClient }, children);

const getInvalidated = () =>
  Object.keys(KEYS).filter((name) => queryClient.getQueryState(KEYS[name]!)?.isInvalidated);

beforeEach(() => {
  postMock.mockReset();
  queryClient = new QueryClient();
  Object.values(KEYS).forEach((queryKey) => queryClient.setQueryData(queryKey, null));
});

describe('useAcceptProjectReview', () => {
  it.each([
    ['신규', create, '/v1/projects/requests/3/accept', ['수정목록', '수정상세']],
    ['수정', update, '/v1/projects/requests/3/accept', ['수정목록', '수정상세', '프로젝트']],
    [
      '삭제',
      deletion,
      '/v1/projects/deletion-requests/3/accept',
      // 서버가 프로젝트와 함께 신규·수정 신청 이력도 지운다.
      ['수정목록', '삭제목록', '수정상세', '다른수정상세', '삭제상세', '프로젝트'],
    ],
  ])('%s 신청을 승인하면 바뀌는 조회만 무효화한다', async (_kind, review, url, invalidated) => {
    const { result } = renderHook(() => useAcceptProjectReview(), { wrapper });

    await act(() => result.current.mutateAsync(review));

    expect(postMock).toHaveBeenCalledWith(url);
    expect(getInvalidated()).toEqual(invalidated);
  });

  it('실패하면 무효화하지 않는다', async () => {
    postMock.mockRejectedValueOnce(new Error('실패'));
    const { result } = renderHook(() => useAcceptProjectReview(), { wrapper });

    await act(() => expect(result.current.mutateAsync(update)).rejects.toThrow('실패'));

    expect(getInvalidated()).toEqual([]);
  });
});

describe('useRejectProjectReview', () => {
  it.each([
    ['edit', '/v1/projects/requests/3/reject', ['수정목록', '수정상세']],
    ['deletion', '/v1/projects/deletion-requests/3/reject', ['삭제목록', '삭제상세']],
  ] as const)(
    '%s 신청을 사유와 함께 거절하고 그 신청의 상세와 목록만 무효화한다',
    async (group, url, invalidated) => {
      const { result } = renderHook(() => useRejectProjectReview(), { wrapper });

      await act(() => result.current.mutateAsync({ group, id: 3, reason: '설명이 부족합니다' }));

      expect(postMock).toHaveBeenCalledWith(url, { reason: '설명이 부족합니다' });
      expect(getInvalidated()).toEqual(invalidated);
    },
  );
});
