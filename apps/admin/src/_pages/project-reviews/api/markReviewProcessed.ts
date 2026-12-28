import type { QueryClient } from '@tanstack/react-query';

import type { ProjectReviewList, ReviewTarget } from '../model/types';
import { projectReviewQueries } from './projectReviewQueries';

type ProcessedResult =
  { requestStatus: 'ACCEPTED' } | { requestStatus: 'REJECTED'; rejectReason: string };

// 처리에 성공한 신청의 상태를 받아 둔 상세와 목록에 바로 적는다.
// 다시 받기에만 맡기면, 그 요청이 실패했을 때 심사 대기로 남아 같은 신청을 또 처리할 수 있다.
export const markReviewProcessed = (
  queryClient: QueryClient,
  { group, id }: ReviewTarget,
  result: ProcessedResult,
) => {
  queryClient.setQueryData(projectReviewQueries.detail({ group, id }).queryKey, (review) => {
    if (!review) return undefined;

    return review.group === 'edit'
      ? { ...review, request: { ...review.request, ...result } }
      : { ...review, request: { ...review.request, ...result } };
  });
  queryClient.setQueriesData<ProjectReviewList>(
    { queryKey: projectReviewQueries.groupLists(group) },
    (list) =>
      list && {
        ...list,
        reviews: list.reviews.map((review) =>
          review.id === id ? { ...review, status: result.requestStatus } : review,
        ),
      },
  );
};
