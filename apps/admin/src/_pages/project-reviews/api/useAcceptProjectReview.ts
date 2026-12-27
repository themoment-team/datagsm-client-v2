import { useMutation, useQueryClient } from '@tanstack/react-query';

import { post } from '@/shared/api';

import type { ReviewTarget } from '../model/types';
import { projectReviewQueries } from './projectReviewQueries';
import { PROJECT_REVIEW_URL } from './projectReviewUrl';

export const useAcceptProjectReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // 응답 본문은 화면에서 쓰지 않는다.
    mutationFn: (target: ReviewTarget) => post<void>(PROJECT_REVIEW_URL.accept(target)),
    // 승인하면 신청뿐 아니라 등록된 프로젝트도 바뀌므로 모두 다시 받는다.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectReviewQueries.all() }),
  });
};
