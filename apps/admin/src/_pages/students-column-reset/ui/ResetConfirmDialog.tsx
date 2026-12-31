import { Button } from '@datagsm/core/shared/ui/button';
import { Dialog } from '@datagsm/core/shared/ui/dialog';
import { Notice } from '@datagsm/core/shared/ui/notice';

import { getResetConfirmTitle, type ResetField } from '../model/resetField';

interface ResetConfirmDialogProps {
  studentCount: number;
  fields: ResetField[];
  // 요청을 보내는 동안과 성공해서 학생 관리로 넘어가는 동안 버튼을 막는다.
  pending: boolean;
  onPrevious: () => void;
  onConfirm: () => void;
  onClose: () => void;
}

// 3단계(Figma 1089:58947). 되돌릴 수 없는 작업을 확인한다.
// 서버는 로그인 연장만 막고 이미 준 access token은 만료(서버 기본 1시간)까지 유효해 '바로'가 아니라 '최대 1시간 안에'라고 알린다.
// ConfirmDialog는 취소 버튼과 닫기 버튼이 같은 일을 하는데, 여기서는 '이전'(2단계로)과 '닫기'(학생 관리로)가 달라 Dialog를 쓴다.
export const ResetConfirmDialog = ({
  studentCount,
  fields,
  pending,
  onPrevious,
  onConfirm,
  onClose,
}: ResetConfirmDialogProps) => (
  <Dialog
    open
    onClose={() => {
      if (!pending) onClose();
    }}
    dismissible={false}
    title={getResetConfirmTitle(studentCount, fields)}
    step="3 / 3"
    actions={
      <>
        <Button variant="secondary" disabled={pending} onClick={onPrevious}>
          이전
        </Button>
        <Button disabled={pending} onClick={onConfirm}>
          초기화
        </Button>
      </>
    }
  >
    <p>
      선택한 학생은 최대 1시간 안에 로그아웃됩니다. 학생이 다음에 로그인할 때 비운 정보를 다시
      입력합니다.
    </p>
    <Notice kind="warning">
      초기화는 되돌릴 수 없습니다. 학생과 정보를 제대로 골랐는지 확인하세요.
    </Notice>
  </Dialog>
);
