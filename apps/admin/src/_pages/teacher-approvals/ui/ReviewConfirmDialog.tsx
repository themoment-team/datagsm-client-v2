import type { Account } from '@datagsm/core/entities/account';
import { ApiError } from '@datagsm/core/shared/api';
import { ConfirmDialog } from '@datagsm/core/shared/ui/dialog';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { toast } from '@datagsm/core/shared/ui/toast';

import {
  isAlreadyReviewed,
  type ReviewDecision,
  useReviewTeacherAccount,
} from '../api/useReviewTeacherAccount';
import { getApplicantName } from '../lib/format';

interface ReviewConfirmDialogProps {
  account: Account;
  decision: ReviewDecision;
  onClose: () => void;
}

export const ReviewConfirmDialog = ({ account, decision, onClose }: ReviewConfirmDialogProps) => {
  const { mutateAsync, isPending } = useReviewTeacherAccount();
  const isApprove = decision === 'approve';
  const name = getApplicantName(account);
  const actionLabel = isApprove ? '승인' : '거절';

  const handleConfirm = async () => {
    try {
      await mutateAsync({ accountId: account.id, decision });
      toast(isApprove ? '선생님 역할을 승인했습니다' : '요청을 거절했습니다');
    } catch (error) {
      if (isAlreadyReviewed(error)) {
        toast.error('다른 관리자가 먼저 처리한 요청입니다');
      } else if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
        toast.error(error.message);
      } else {
        toast.error('요청을 처리하지 못했습니다', { description: '잠시 뒤 다시 시도하세요.' });
      }
    } finally {
      onClose();
    }
  };

  return (
    <ConfirmDialog
      open
      title={
        isApprove ? `${name} 님의 선생님 역할을 승인할까요?` : `${name} 님의 요청을 거절할까요?`
      }
      step="1 / 1"
      confirmLabel={isPending ? `${actionLabel}하는 중…` : actionLabel}
      pending={isPending}
      onConfirm={() => void handleConfirm()}
      onCancel={onClose}
    >
      {isApprove ? (
        <p>승인하면 {account.email} 계정으로 로그인할 수 있습니다.</p>
      ) : (
        <>
          <p>계정과 선생님 정보가 삭제됩니다. 같은 이메일로 다시 가입할 수 있습니다.</p>
          <Notice kind="warning">거절하면 되돌릴 수 없습니다.</Notice>
        </>
      )}
    </ConfirmDialog>
  );
};
