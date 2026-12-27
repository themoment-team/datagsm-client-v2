import { useMutation, useQueryClient } from '@tanstack/react-query';

import { post } from '@/shared/api';

import type { ReviewTarget } from '../model/types';
import { projectReviewQueries } from './projectReviewQueries';
import { PROJECT_REVIEW_URL } from './projectReviewUrl';

interface RejectProjectReviewVariables extends ReviewTarget {
  reason: string;
}

export const useRejectProjectReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // 신규·수정은 본문 없는 204, 삭제는 본문이 있는 200이다. 본문은 화면에서 쓰지 않는다.
    mutationFn: ({ reason, ...target }: RejectProjectReviewVariables) =>
      post<void>(PROJECT_REVIEW_URL.reject(target), { reason }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectReviewQueries.all() }),
  });
};
