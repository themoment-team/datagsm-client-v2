import { createElement, type ReactNode } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { post } from '@/shared/api';

import { projectReviewQueries } from './projectReviewQueries';
import { useAcceptProjectReview } from './useAcceptProjectReview';
import { useRejectProjectReview } from './useRejectProjectReview';

vi.mock('@/shared/api', () => ({ get: vi.fn(), post: vi.fn() }));

const postMock = vi.mocked(post);
const projectKey = projectReviewQueries.project(10).queryKey;

let queryClient: QueryClient;

const wrapper = ({ children }: { children: ReactNode }) =>
  createElement(QueryClientProvider, { client: queryClient }, children);

beforeEach(() => {
  postMock.mockReset();
  queryClient = new QueryClient();
  queryClient.setQueryData(projectKey, null);
});

describe('useAcceptProjectReview', () => {
  it.each([
    ['edit', '/v1/projects/requests/3/accept'],
    ['deletion', '/v1/projects/deletion-requests/3/accept'],
  ] as const)('%s 신청을 승인하고 원본 프로젝트까지 무효화한다', async (group, url) => {
    const { result } = renderHook(() => useAcceptProjectReview(), { wrapper });

    await act(() => result.current.mutateAsync({ group, id: 3 }));

    expect(postMock).toHaveBeenCalledWith(url);
    expect(queryClient.getQueryState(projectKey)?.isInvalidated).toBe(true);
  });

  it('실패하면 무효화하지 않는다', async () => {
    postMock.mockRejectedValueOnce(new Error('실패'));
    const { result } = renderHook(() => useAcceptProjectReview(), { wrapper });

    await act(() =>
      expect(result.current.mutateAsync({ group: 'edit', id: 3 })).rejects.toThrow('실패'),
    );

    expect(queryClient.getQueryState(projectKey)?.isInvalidated).toBe(false);
  });
});

describe('useRejectProjectReview', () => {
  it.each([
    ['edit', '/v1/projects/requests/3/reject'],
    ['deletion', '/v1/projects/deletion-requests/3/reject'],
  ] as const)('%s 신청을 사유와 함께 거절하고 무효화한다', async (group, url) => {
    const { result } = renderHook(() => useRejectProjectReview(), { wrapper });

    await act(() => result.current.mutateAsync({ group, id: 3, reason: '설명이 부족합니다' }));

    expect(postMock).toHaveBeenCalledWith(url, { reason: '설명이 부족합니다' });
    expect(queryClient.getQueryState(projectKey)?.isInvalidated).toBe(true);
  });
});
