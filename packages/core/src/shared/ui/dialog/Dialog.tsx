'use client';

import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import type { ReactNode } from 'react';

import { AlertPanelPopup } from './AlertPanelPopup';

interface DialogProps {
  open: boolean;
  // 닫기 버튼, ESC, 바깥 클릭에서 부른다. 쓰는 쪽은 여기서 open을 false로 바꾼다.
  onClose: () => void;
  // false면 ESC와 바깥 클릭으로 닫지 않고 닫기 버튼과 액션으로만 닫는다.
  // 다시 볼 수 없는 값(시크릿 등)을 보여 주는 창이 실수로 닫히지 않게 할 때 쓴다. 기본은 true다.
  dismissible?: boolean;
  title: string;
  step?: string;
  children?: ReactNode;
  actions: ReactNode;
}

// 결과 알림·수정 폼처럼 오른쪽 카드에 띄우는 일반 모달이다. 내용은 AlertPanel과 같은 props로 받는다.
// 열림은 쓰는 쪽이 제어한다. 열면 창 안 첫 버튼으로, 닫으면 열기 전에 포커스가 있던 요소(연 버튼)로 포커스를 옮긴다.
// AppShell 안 화면에서만 쓴다. 덮개와 창 폭이 사이드바 폭(w-68)과 PanelLayout 칸 비율을 전제하므로
// AppShell 밖(oauth, client 랜딩)에서는 위치가 어긋난다.
export const Dialog = ({ open, onClose, dismissible = true, ...panelProps }: DialogProps) => (
  <BaseDialog.Root
    open={open}
    disablePointerDismissal={!dismissible}
    onOpenChange={(nextOpen, { reason }) => {
      if (nextOpen || (!dismissible && reason === 'escape-key')) return;
      onClose();
    }}
  >
    <AlertPanelPopup {...panelProps} onClose={onClose} />
  </BaseDialog.Root>
);
