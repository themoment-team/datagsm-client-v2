'use client';

import { Button } from '@datagsm/core/shared/ui/button';
import { Dialog } from '@datagsm/core/shared/ui/dialog';
import { TextField } from '@datagsm/core/shared/ui/text-field';
import { toast } from '@datagsm/core/shared/ui/toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';

import { getReviewFailure } from '../api/getReviewFailure';
import { useRejectProjectReview } from '../api/useRejectProjectReview';
import { useReviewName } from '../api/useReviewName';
import { type RejectReasonRequest, RejectReasonSchema } from '../model/rejectReasonSchema';
import type { ProjectReview } from '../model/types';
import { toastReviewFailure } from './toastReviewFailure';

const FORM_ID = 'reject-review-form';

interface RejectReviewDialogProps {
  review: ProjectReview;
  // 처리하지 못하고 닫는다. 같은 신청을 계속 본다.
  onClose: () => void;
  // 처리했거나 더 처리할 수 없는 신청이라 닫는다.
  onDone: () => void;
}

// Figma "거절 사유 입력"(1089:69766). 사유가 비어 있으면 거절 버튼을 막으므로(AGENTS.md "필수 입력과 제출 버튼")
// "사유 비어 있음"(1089:71744)의 오류 문구는 나오지 않는다.
export const RejectReviewDialog = ({ review, onClose, onDone }: RejectReviewDialogProps) => {
  const queryClient = useQueryClient();
  const { mutateAsync } = useRejectProjectReview();
  const { name } = useReviewName(review);
  // isSubmitting은 onSubmit이 끝날 때까지 켜져 있어, 실패 이유를 알아보는 동안에도 닫기와 다시 보내기를 막는다.
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(RejectReasonSchema),
    defaultValues: { reason: '' },
  });
  const reason = useWatch({ control, name: 'reason' });

  const close = () => {
    if (!isSubmitting) onClose();
  };

  // 거절하면 목록을 다시 받으면서 화면 구성이 바뀔 수 있으므로 mutate의 콜백 대신 mutateAsync의 결과를 기다린다.
  const onSubmit = async (values: RejectReasonRequest) => {
    const target = { group: review.group, id: review.request.id };

    try {
      await mutateAsync({ review, ...values });
      toast('신청을 거절했습니다');
      onDone();
    } catch (error) {
      const failure = await getReviewFailure(queryClient, 'reject', target, error);
      await toastReviewFailure(queryClient, failure);
      // 다시 보낼 수 있는 실패(unknown)면 적은 사유를 잃지 않게 창을 열어 둔다.
      if (failure === 'processed' || failure === 'missing') onDone();
      if (failure === 'changed') onClose();
    }
  };

  return (
    <Dialog
      open
      onClose={close}
      title={`'${name}' 신청을 거절할까요?`}
      step="1 / 1"
      actions={
        <>
          <Button variant="secondary" disabled={isSubmitting} onClick={close}>
            취소
          </Button>
          <Button type="submit" form={FORM_ID} disabled={reason.trim() === '' || isSubmitting}>
            {isSubmitting ? '거절하는 중…' : '거절'}
          </Button>
        </>
      }
    >
      <p>거절 사유는 신청한 학생에게 보입니다.</p>
      <form id={FORM_ID} noValidate onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
        <TextField
          label="거절 사유"
          placeholder="거절 사유를 입력하세요"
          error={errors.reason?.message}
          {...register('reason')}
        />
      </form>
    </Dialog>
  );
};
