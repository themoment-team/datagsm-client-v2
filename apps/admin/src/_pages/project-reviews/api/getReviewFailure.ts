import { ApiError } from '@datagsm/core/shared/api';
import type { QueryClient } from '@tanstack/react-query';

import type { ReviewTarget } from '../model/types';
import { StaleReviewError } from './assertReviewCurrent';
import { projectReviewQueries } from './projectReviewQueries';

// changed: 보는 동안 다시 신청됨, processed: 이미 처리된 신청, missing: 사라진 신청,
// duplicate-name: 같은 이름의 프로젝트가 있음, unknown: 그 밖의 실패
export type ReviewFailure = 'changed' | 'processed' | 'missing' | 'duplicate-name' | 'unknown';

const isNotFound = (error: unknown) => error instanceof ApiError && error.status === 404;

export const getReviewFailure = async (
  queryClient: QueryClient,
  action: 'accept' | 'reject',
  target: ReviewTarget,
  error: unknown,
): Promise<ReviewFailure> => {
  if (error instanceof StaleReviewError) return error.reason;
  // 프로젝트를 삭제하면 서버가 그 프로젝트의 수정 신청도 지운다.
  if (isNotFound(error)) return 'missing';
  if (!(error instanceof ApiError) || error.status !== 409) return 'unknown';
  // 거절의 409는 이미 처리된 신청뿐이다.
  if (action === 'reject') return 'processed';

  // 승인의 409는 이미 처리된 신청과 이름 중복 두 경우라 status만으로는 알 수 없다.
  // 상세를 캐시 없이 다시 받아, 아직 심사 대기인지로 구분한다.
  try {
    const { request } = await queryClient.query({
      ...projectReviewQueries.detail(target),
      staleTime: 0,
    });
    if (request.requestStatus !== 'PENDING') return 'processed';

    return target.group === 'edit' ? 'duplicate-name' : 'unknown';
  } catch (detailError) {
    return isNotFound(detailError) ? 'missing' : 'unknown';
  }
};
