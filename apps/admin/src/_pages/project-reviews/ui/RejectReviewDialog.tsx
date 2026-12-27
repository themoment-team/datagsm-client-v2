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
import { getReviewName } from '../lib/formatReview';
import { type RejectReasonRequest, RejectReasonSchema } from '../model/rejectReasonSchema';
import type { ProjectReview } from '../model/types';
import { toastReviewFailure } from './toastReviewFailure';

const FORM_ID = 'reject-review-form';

interface RejectReviewDialogProps {
  review: ProjectReview;
  onClose: () => void;
}

// Figma "거절 사유 입력"(1089:69766). 사유가 비어 있으면 거절 버튼을 막으므로(AGENTS.md "필수 입력과 제출 버튼")
// "사유 비어 있음"(1089:71744)의 오류 문구는 나오지 않는다.
export const RejectReviewDialog = ({ review, onClose }: RejectReviewDialogProps) => {
  const queryClient = useQueryClient();
  const { mutateAsync } = useRejectProjectReview();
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
      await mutateAsync({ ...target, ...values });
      toast('신청을 거절했습니다');
      onClose();
    } catch (error) {
      // 이미 처리된 신청이 아니면 적은 사유를 잃지 않게 창을 열어 둔다.
      // 이름 중복 알림은 "신청을 거절하고…"라고 안내하므로 거절에서는 쓰지 않고 그 밖의 실패로 알린다.
      const isProcessed = (await getReviewFailure(queryClient, target, error)) === 'processed';
      toastReviewFailure(queryClient, isProcessed ? 'processed' : 'unknown');
      if (isProcessed) onClose();
    }
  };

  return (
    <Dialog
      open
      onClose={close}
      title={`'${getReviewName(review)}' 신청을 거절할까요?`}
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
