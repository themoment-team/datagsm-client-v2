import { ACCOUNT_URL, accountQueries } from '@datagsm/core/entities/account';
import { ApiError } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { del, patch } from '@/shared/api';

export type ReviewDecision = 'approve' | 'reject';

interface ReviewTeacherAccountVariables {
  accountId: number;
  decision: ReviewDecision;
}

// 다른 관리자가 먼저 처리한 신청인지 본다. 먼저 승인했으면 409, 먼저 거절했으면 계정이 지워져 404다.
export const isAlreadyReviewed = (error: unknown) =>
  error instanceof ApiError && (error.status === 409 || error.status === 404);

// 선생님 계정을 승인하거나 거절한다. 거절하면 서버가 계정과 선생님 정보를 지운다.
// 목록을 새로 받을 때까지 끝나지 않으므로(isPending) 처리한 신청이 목록에 남은 채 확인 창이 닫히지 않는다.
export const useReviewTeacherAccount = () => {
  const queryClient = useQueryClient();
  const refreshList = () => queryClient.invalidateQueries({ queryKey: accountQueries.lists() });

  return useMutation({
    mutationFn: ({ accountId, decision }: ReviewTeacherAccountVariables) =>
      decision === 'approve'
        ? patch<void>(ACCOUNT_URL.approval(accountId))
        : del<void>(ACCOUNT_URL.approval(accountId)),
    onSuccess: refreshList,
    onError: (error) => (isAlreadyReviewed(error) ? refreshList() : undefined),
  });
};
