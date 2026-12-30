'use client';

import { useState } from 'react';

import { Button } from '@datagsm/core/shared/ui/button';
import { ConfirmDialog } from '@datagsm/core/shared/ui/dialog';
import { InfoIcon } from '@datagsm/core/shared/ui/icon';
import { Notice } from '@datagsm/core/shared/ui/notice';
import { toast } from '@datagsm/core/shared/ui/toast';

import { toastApiError } from '@/shared/lib/toast-api-error';

import { useGraduateThirdGrade } from '../api/useGraduateThirdGrade';

// Figma 1089:56075. 학번 등이 지워진다는 문장은 Figma에 없지만 되돌릴 수 없는 결과라 더했다.
export const GraduateThirdGradeButton = () => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const graduate = useGraduateThirdGrade();

  const handleConfirm = async () => {
    try {
      const { graduatedCount } = await graduate.mutateAsync();
      setConfirmOpen(false);
      if (graduatedCount === 0) {
        toast('졸업 처리할 3학년 학생이 없습니다', { icon: <InfoIcon /> });
      } else {
        toast('3학년 학생을 졸업 처리했습니다');
      }
    } catch (error) {
      toastApiError(error, '3학년 학생을 졸업 처리하지 못했습니다');
    }
  };

  return (
    <>
      <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
        3학년 전체 졸업
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        title="3학년 학생을 모두 졸업 처리할까요?"
        step="1 / 1"
        confirmLabel={graduate.isPending ? '처리하는 중…' : '졸업 처리'}
        pending={graduate.isPending}
        onConfirm={() => void handleConfirm()}
        onCancel={() => setConfirmOpen(false)}
      >
        <p>
          3학년 학생 전체의 재학 여부를 졸업으로 바꿉니다. 학과, 학번, 전공, 기숙사 호실, 동아리도
          지워지고 동아리 부장 지정도 해제됩니다.
        </p>
        <Notice kind="warning">졸업 처리는 되돌릴 수 없습니다.</Notice>
      </ConfirmDialog>
    </>
  );
};
