import { useMutation, useQueryClient } from '@tanstack/react-query';

import { post } from '@/shared/api';

import type { ProjectReview } from '../model/types';
import { assertReviewCurrent } from './assertReviewCurrent';
import { markReviewProcessed } from './markReviewProcessed';
import { projectReviewQueries } from './projectReviewQueries';
import { PROJECT_REVIEW_URL } from './projectReviewUrl';

const getTarget = ({ group, request }: ProjectReview) => ({ group, id: request.id });

// 승인하면 바뀌는 조회. 신규 신청은 화면이 조회하는 원본 프로젝트가 없다.
const getChangedKeys = (review: ProjectReview) => {
  const { group, request } = review;
  const projectId = group === 'edit' ? request.originalProjectId : request.projectId;

  return [
    projectReviewQueries.detail(getTarget(review)).queryKey,
    projectReviewQueries.groupLists(group),
    ...(projectId === null ? [] : [projectReviewQueries.project(projectId).queryKey]),
    // 프로젝트를 삭제하면 서버가 그 프로젝트의 신규·수정 신청 이력도 지운다.
    ...(group === 'deletion'
      ? [projectReviewQueries.groupLists('edit'), projectReviewQueries.groupDetails('edit')]
      : []),
  ];
};

export const useAcceptProjectReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (review: ProjectReview) => {
      await assertReviewCurrent(queryClient, review);
      // 응답 본문은 화면에서 쓰지 않는다.
      await post<void>(PROJECT_REVIEW_URL.accept(getTarget(review)));
    },
    onSuccess: async (_data, review) => {
      markReviewProcessed(queryClient, getTarget(review), { requestStatus: 'ACCEPTED' });
      await Promise.all(
        getChangedKeys(review).map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      );
    },
  });
};
