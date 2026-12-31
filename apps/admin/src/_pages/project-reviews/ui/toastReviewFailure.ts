import { toast } from '@datagsm/core/shared/ui/toast';
import type { QueryClient } from '@tanstack/react-query';

import type { ReviewFailure } from '../api/getReviewFailure';
import { projectReviewQueries } from '../api/projectReviewQueries';

// Figma 케이스 "이미 처리됨"(1089:72897), "같은 이름"(1089:76661), "처리 실패"(1089:73376)의 알림이다.
// "이미 처리됨"의 설명은 Figma에서 "목록을 새로 고치세요."지만, 목록을 직접 다시 받으므로 사실에 맞게 바꿨다.
// "바뀐 신청"과 "사라진 신청"은 Figma에 없어 같은 말투로 적었다.
const FAILURE_TOAST: Record<ReviewFailure, { title: string; description: string }> = {
  changed: {
    title: '신청 내용이 바뀌었습니다',
    description: '학생이 다시 신청했습니다. 새 내용을 확인한 뒤 처리하세요.',
  },
  missing: {
    title: '신청을 찾을 수 없습니다',
    description: '목록을 다시 불러옵니다.',
  },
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

export const toastReviewFailure = async (queryClient: QueryClient, failure: ReviewFailure) => {
  // 화면에 보이는 신청이 서버와 달라진 실패면 목록을 다시 받는다.
  // 끝날 때까지 기다려야, 창을 닫은 뒤 사라진 신청이 옛 목록에서 다시 선택되지 않는다.
  // 상세까지 바로 다시 받으면 사라진 신청의 404를 재시도하느라 늦어지므로, 나머지는 다음에 쓸 때 받게 표시만 한다.
  if (failure !== 'unknown' && failure !== 'duplicate-name') {
    await queryClient.invalidateQueries({
      queryKey: projectReviewQueries.all(),
      refetchType: 'none',
    });
    await queryClient.refetchQueries({ queryKey: projectReviewQueries.lists(), type: 'active' });
  }

  const { title, description } = FAILURE_TOAST[failure];
  toast.error(title, { description });
};
