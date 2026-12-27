import { toast } from '@datagsm/core/shared/ui/toast';
import type { QueryClient } from '@tanstack/react-query';

import type { ReviewFailure } from '../api/getReviewFailure';
import { projectReviewQueries } from '../api/projectReviewQueries';

// Figma 케이스 "이미 처리됨"(1089:72897), "같은 이름"(1089:76661), "처리 실패"(1089:73376)의 알림이다.
// "이미 처리됨"의 설명은 Figma에서 "목록을 새로 고치세요."지만, 아래에서 목록을 직접 다시 받으므로 사실에 맞게 바꿨다.
const FAILURE_TOAST: Record<ReviewFailure, { title: string; description: string }> = {
  processed: {
    title: '이미 처리된 신청입니다',
    description: '목록을 다시 불러옵니다.',
  },
  'duplicate-name': {
    title: '같은 이름의 프로젝트가 있습니다',
    description: '신청을 거절하고 이름을 바꿔 다시 신청하게 하세요.',
  },
  unknown: {
    title: '요청을 처리하지 못했습니다',
    description: '잠시 뒤 다시 시도하세요.',
  },
};

export const toastReviewFailure = (queryClient: QueryClient, failure: ReviewFailure) => {
  const { title, description } = FAILURE_TOAST[failure];
  toast.error(title, { description });

  if (failure === 'processed') {
    void queryClient.invalidateQueries({ queryKey: projectReviewQueries.all() });
  }
};
