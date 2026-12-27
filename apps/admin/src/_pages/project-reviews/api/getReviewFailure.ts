import { ApiError } from '@datagsm/core/shared/api';
import type { QueryClient } from '@tanstack/react-query';

import type { ReviewTarget } from '../model/types';
import { projectReviewQueries } from './projectReviewQueries';

// processed: 이미 처리된 신청, duplicate-name: 같은 이름의 프로젝트가 있음, unknown: 그 밖의 실패
export type ReviewFailure = 'processed' | 'duplicate-name' | 'unknown';

// 409는 이미 처리된 신청과 이름 중복 두 경우라 status만으로는 알 수 없다.
// 상세를 캐시 없이 다시 받아, 아직 심사 대기인지로 구분한다.
export const getReviewFailure = async (
  queryClient: QueryClient,
  target: ReviewTarget,
  error: unknown,
): Promise<ReviewFailure> => {
  if (!(error instanceof ApiError) || error.status !== 409) return 'unknown';

  const latest = await queryClient
    .query({ ...projectReviewQueries.detail(target), staleTime: 0 })
    .catch(() => null);

  if (!latest) return 'unknown';
  if (latest.request.requestStatus !== 'PENDING') return 'processed';

  return target.group === 'edit' ? 'duplicate-name' : 'unknown';
};
