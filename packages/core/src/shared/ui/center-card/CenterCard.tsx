import { Badge } from '@datagsm/core/shared/ui/badge';
import { Brand } from '@datagsm/core/shared/ui/brand';
import type { ReactNode } from 'react';

interface CenterCardProps {
  // 브랜드 옆에 붙는 표시다. 관리자 웹은 '관리자'를 넘긴다.
  badge?: string;
  // 카드의 flex 항목으로 바로 들어가므로 제목, 안내 문구, 버튼 줄을 형제로 넘기면 16 간격이 생긴다.
  children: ReactNode;
}

// 사이드바 없이 화면 전체에 scrim을 깔고 가운데에 528 카드를 두는 틀이다. 카드 404(NotFoundCard)와 관리자 안내 창이 쓴다.
// 창 모양(scrim, 글래스, 테두리, 간격 16)은 oauth 앱의 AuthWindow와 같은 Figma 값이다. 하나를 바꾸면 다른 쪽도 함께 바꾼다.
// 공통 배경(IridescenceBackground)은 깔지 않는다. 쓰는 쪽이 깐다.
export const CenterCard = ({ badge, children }: CenterCardProps) => (
  <main className="flex min-h-dvh items-center justify-center bg-scrim p-4">
    <section className="flex w-full max-w-132 flex-col gap-4 overflow-clip rounded bg-glass-fill p-6 text-foreground inset-ring inset-ring-glass-line backdrop-blur-glass">
      {badge ? (
        <div className="flex items-center gap-4">
          <Brand padding="none" />
          <Badge>{badge}</Badge>
        </div>
      ) : (
        <Brand padding="none" />
      )}
      {children}
    </section>
  </main>
);
