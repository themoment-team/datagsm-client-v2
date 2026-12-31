'use client';

import { useState } from 'react';

import { ConfirmDialog } from '@datagsm/core/shared/ui/dialog';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { toast } from '@datagsm/core/shared/ui/toast';
import { useQueryClient } from '@tanstack/react-query';

import { getReviewFailure } from '../api/getReviewFailure';
import { useAcceptProjectReview } from '../api/useAcceptProjectReview';
import { useReviewName } from '../api/useReviewName';
import { getReviewKind } from '../lib/formatReview';
import type { ProjectReview, ReviewKind } from '../model/types';
import { toastReviewFailure } from './toastReviewFailure';

interface AcceptText {
  // 제목 "'이름' ○○ 승인할까요?"와 알림 "○○ 승인했습니다"에 함께 쓴다.
  object: string;
  description: string;
  warning?: string;
  confirmLabel: string;
}

const ACCEPT_TEXT: Record<ReviewKind, AcceptText> = {
  create: {
    object: '신청을',
    description: '공개 목록과 OpenAPI에 바로 나갑니다.',
    confirmLabel: '승인',
  },
  update: {
    object: '수정을',
    description: '바뀐 내용이 바로 공개됩니다.',
    confirmLabel: '승인',
  },
  delete: {
    object: '삭제를',
    description: '공개 목록과 OpenAPI에서 바로 빠집니다.',
    warning: '승인하면 되돌릴 수 없습니다.',
    confirmLabel: '삭제 승인',
  },
};

interface AcceptReviewDialogProps {
  review: ProjectReview;
  // 처리하지 못하고 닫는다. 같은 신청을 계속 본다.
  onClose: () => void;
  // 처리했거나 더 처리할 수 없는 신청이라 닫는다.
  onDone: () => void;
}

// Figma "승인 확인"(신규 1089:65949, 수정 1089:67404, 삭제 1089:68831)과 "승인하는 중"(1089:72354).
// 실패해도 창을 닫고 알림만 남긴다. 다시 시도하려면 상세에서 승인을 다시 누른다.
export const AcceptReviewDialog = ({ review, onClose, onDone }: AcceptReviewDialogProps) => {
  const queryClient = useQueryClient();
  const { mutateAsync } = useAcceptProjectReview();
  // mutation의 isPending은 실패하면 바로 꺼진다. 실패 이유를 알아보는 동안에도 버튼을 막으려고 따로 둔다.
  const [isProcessing, setIsProcessing] = useState(false);
  const { name, previousName, isUnverified } = useReviewName(review);
  const { object, description, warning, confirmLabel } = ACCEPT_TEXT[getReviewKind(review)];

  // 승인하면 목록을 다시 받으면서 화면 구성이 바뀔 수 있다. mutate의 콜백은 창이 사라지면 불리지 않으므로
  // mutateAsync의 결과를 기다려 알림을 띄운다.
  const handleConfirm = async () => {
    const target = { group: review.group, id: review.request.id };
    setIsProcessing(true);

    try {
      await mutateAsync(review);
      toast(`${object} 승인했습니다`);
      onDone();
    } catch (error) {
      const failure = await getReviewFailure(queryClient, 'accept', target, error);
      await toastReviewFailure(queryClient, failure);
      if (failure === 'processed' || failure === 'missing') onDone();
      else onClose();
    }
  };

  return (
    <ConfirmDialog
      open
      title={`'${name}' ${object} 승인할까요?`}
      step="1 / 1"
      confirmLabel={isProcessing ? '승인하는 중…' : confirmLabel}
      pending={isProcessing}
      onConfirm={() => void handleConfirm()}
      onCancel={onClose}
    >
      <p>{description}</p>
      {previousName !== null && <p>신청할 때 이름: {previousName}</p>}
      {isUnverified && <Notice>지금 이름을 확인하지 못해 신청할 때 이름을 보여 줍니다.</Notice>}
      {warning && <Notice kind="warning">{warning}</Notice>}
    </ConfirmDialog>
  );
};
