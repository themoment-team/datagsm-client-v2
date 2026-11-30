import { cn } from '@datagsm/core/shared/lib';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  // 제목·내용 아래 버튼 자리(예: <Button variant="secondary"><PlusIcon />추가</Button>). 무엇을 하는지는 쓰는 쪽이 정한다.
  action?: ReactNode;
  className?: string;
}

// Figma DataGSMv2 "WF/Empty state"(745:2157)를 옮겼다.
// - 제목 heading-20 foreground, 내용 body-16-regular foreground-muted, 가운데 정렬. 제목·내용 간격 8, 글과 버튼 간격 16.
// - 폭은 Figma 400(max-w-100)까지 늘고, 더 좁은 곳에서는 부모 폭에 맞춰 줄바꿈한다.
// - 버튼은 Figma에서 기본으로 숨겨 둔 선택 요소라 action이 있을 때만 그린다.
// - 제목은 heading이 아니라 <p>다. 빈 상태는 칸 제목(PanelTitle h2) 아래에 오는 안내 문구라 문서 개요에 새 절로 끼면 안 된다.
// - m-auto로 놓인 자리 가운데에 선다. Figma 설명대로 빈 상태만 있는 칸은 <Panel fill>(본문이 남은 높이를 채우는 flex 열)
//   본문에 그대로 넣으면 세로 가운데가 된다. 칸에 글래스를 깔지 않는 것은 칸을 그리는 쪽이 정한다.
export const EmptyState = ({ title, description, action, className }: EmptyStateProps) => (
  <div className={cn('m-auto flex w-full max-w-100 flex-col items-center gap-4', className)}>
    <div className="flex w-full flex-col gap-2 text-center wrap-break-word">
      <p className="text-heading-20 text-foreground">{title}</p>
      {description && <p className="text-body-16-regular text-foreground-muted">{description}</p>}
    </div>
    {action}
  </div>
);
