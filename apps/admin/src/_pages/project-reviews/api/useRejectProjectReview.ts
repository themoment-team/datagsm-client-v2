import { useMutation, useQueryClient } from '@tanstack/react-query';

import { post } from '@/shared/api';

import type { ProjectReview } from '../model/types';
import { assertReviewCurrent } from './assertReviewCurrent';
import { markReviewProcessed } from './markReviewProcessed';
import { projectReviewQueries } from './projectReviewQueries';
import { PROJECT_REVIEW_URL } from './projectReviewUrl';

interface RejectProjectReviewVariables {
  review: ProjectReview;
  reason: string;
}

const getTarget = ({ group, request }: ProjectReview) => ({ group, id: request.id });

export const useRejectProjectReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ review, reason }: RejectProjectReviewVariables) => {
      await assertReviewCurrent(queryClient, review);
      // 신규·수정은 본문 없는 204, 삭제는 본문이 있는 200이다. 본문은 화면에서 쓰지 않는다.
      await post<void>(PROJECT_REVIEW_URL.reject(getTarget(review)), { reason });
    },
    // 거절은 신청만 바꾼다. 등록된 프로젝트와 신청자는 그대로라 다시 받지 않는다.
    onSuccess: async (_data, { review, reason }) => {
      const target = getTarget(review);
      markReviewProcessed(queryClient, target, { requestStatus: 'REJECTED', rejectReason: reason });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: projectReviewQueries.detail(target).queryKey }),
        queryClient.invalidateQueries({ queryKey: projectReviewQueries.groupLists(target.group) }),
      ]);
    },
  });
};
