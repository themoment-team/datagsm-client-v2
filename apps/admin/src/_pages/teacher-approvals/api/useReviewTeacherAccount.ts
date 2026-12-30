import { ACCOUNT_URL, type AccountList, accountQueries } from '@datagsm/core/entities/account';
import { ApiError } from '@datagsm/core/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { del, patch } from '@/shared/api';

export type ReviewDecision = 'approve' | 'reject';

interface ReviewTeacherAccountVariables {
  accountId: number;
  decision: ReviewDecision;
}

// 이미 처리된 신청인지 본다. 승인됐으면 409, 거절됐으면 계정이 지워져 404다.
// 다른 관리자가 먼저 처리했거나, 앞서 보낸 요청이 처리됐는데 응답만 끊긴 경우다.
export const isAlreadyReviewed = (error: unknown) =>
  error instanceof ApiError && (error.status === 409 || error.status === 404);

// 처리가 끝난 신청을 받아 둔 목록에서 뺀다. 그 신청이 없는 목록은 이미 새로 받은 것이라 개수를 줄이지 않는다.
const removeAccount = (list: AccountList | undefined, accountId: number) => {
  if (!list?.accounts.some(({ id }) => id === accountId)) return list;

  return {
    ...list,
    totalElements: list.totalElements - 1,
    accounts: list.accounts.filter(({ id }) => id !== accountId),
  };
};

// 선생님 계정을 승인하거나 거절한다. 거절하면 서버가 계정과 선생님 정보를 지운다.
// 처리한 신청은 승인 대기 목록에서 바로 뺀다. 목록을 다시 받지 못해도 처리한 신청이 남지 않는다.
export const useReviewTeacherAccount = () => {
  const queryClient = useQueryClient();
  const removeFromPending = (accountId: number) =>
    queryClient.setQueriesData<AccountList>(
      { queryKey: [...accountQueries.lists(), { status: 'PENDING' }] },
      (list) => removeAccount(list, accountId),
    );

  return useMutation({
    mutationFn: ({ accountId, decision }: ReviewTeacherAccountVariables) =>
      decision === 'approve'
        ? patch<void>(ACCOUNT_URL.approval(accountId))
        : del<void>(ACCOUNT_URL.approval(accountId)),
    onSuccess: (_, { accountId }) => removeFromPending(accountId),
    onError: (error, { accountId }) => {
      if (isAlreadyReviewed(error)) removeFromPending(accountId);
    },
    // 실패해도 서버는 처리했을 수 있어(응답만 끊긴 경우) 늘 목록을 다시 받는다.
    // 처리한 신청은 이미 목록에서 뺐으므로 기다리지 않는다. Promise를 돌려주면 목록을 받을 때까지 확인 창이 닫히지 않는다.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: accountQueries.lists() });
    },
  });
};
