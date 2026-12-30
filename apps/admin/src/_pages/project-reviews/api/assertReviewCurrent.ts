import type { QueryClient } from '@tanstack/react-query';

import type { ProjectReview } from '../model/types';
import { projectReviewQueries } from './projectReviewQueries';

// changed: 보는 동안 학생이 다시 신청함, processed: 이미 처리된 신청
export class StaleReviewError extends Error {
  readonly reason: 'changed' | 'processed';

  constructor(reason: 'changed' | 'processed') {
    super(`Review is stale: ${reason}`);
    this.name = 'StaleReviewError';
    this.reason = reason;
  }
}

// 승인·거절을 보내기 직전에, 관리자가 본 신청이 지금도 그대로인지 확인한다.
// 수정 신청을 다시 내면 서버가 같은 ID에 덮어쓰고 심사 대기로 두므로, 그냥 보내면 보지 못한 내용이 처리된다.
// 조회와 처리 사이의 짧은 틈은 남는다. 처리 API가 requestedAt이나 버전을 함께 받아야 없앨 수 있다.
export const assertReviewCurrent = async (
  queryClient: QueryClient,
  { group, request }: ProjectReview,
) => {
  const { request: latest } = await queryClient.query({
    ...projectReviewQueries.detail({ group, id: request.id }),
    staleTime: 0,
  });

  if (latest.requestStatus !== 'PENDING') throw new StaleReviewError('processed');
  if (latest.requestedAt !== request.requestedAt) throw new StaleReviewError('changed');
};
