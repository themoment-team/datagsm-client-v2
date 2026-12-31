'use client';

import { Button } from '@datagsm/core/shared/ui/button';
import { Dialog } from '@datagsm/core/shared/ui/dialog';

interface StudentCreatedDialogProps {
  onClose: () => void;
}

// Figma "학생 추가 완료"(1089:54603, 오른쪽 카드 2/2).
export const StudentCreatedDialog = ({ onClose }: StudentCreatedDialogProps) => (
  <Dialog
    open
    onClose={onClose}
    title="학생을 추가했습니다"
    step="2 / 2"
    actions={<Button onClick={onClose}>확인</Button>}
  />
);
