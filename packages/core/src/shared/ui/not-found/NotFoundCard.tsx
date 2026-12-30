import { CenterCard } from '@datagsm/core/shared/ui/center-card';
import type { ReactNode } from 'react';

import { NotFoundHeading } from './NotFoundHeading';

interface NotFoundCardProps {
  title: string;
  description: string;
  // 안내 문구 아래에 간격 16으로 온다. 이동 버튼이나 요청한 client_id 줄을 넣는다.
  children?: ReactNode;
}

// Figma DataGSMv2 "케이스 / OAuth · 없는 페이지 (404)"(1760:46829)와 "등록되지 않은 서비스 (404)"(1760:46843)의 카드다.
// 사이드바 없이 화면 가운데에 카드를 둔다. client의 콘솔 밖 없는 주소도 이 모양을 쓴다.
export const NotFoundCard = ({ title, description, children }: NotFoundCardProps) => (
  <CenterCard>
    <NotFoundHeading size="card" title={title} />
    <p className="text-body-16-regular text-foreground-muted">{description}</p>
    {children}
  </CenterCard>
);
