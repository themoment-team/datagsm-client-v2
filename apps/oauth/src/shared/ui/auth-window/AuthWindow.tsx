import { cn } from '@datagsm/core/shared/lib';
import { Brand } from '@datagsm/core/shared/ui/brand';
import type { ComponentProps, ReactNode } from 'react';

// 인증 창 한 장의 면(글래스, 528px, 안쪽 24, 덩어리 간격 16)이다. 창 옆에 띄우는 보조 창(개인정보 처리방침)도 이 면을 쓴다.
// 글래스는 Figma 효과 스타일 WF/Glass를 같은 이름의 토큰 backdrop-blur-glass(--blur-glass)로 옮겼다. Figma GLASS는 굴절이 들어간 효과라 CSS 블러로는 비슷하게만 보인다.
export const AuthPanel = ({ className, ...props }: ComponentProps<'section'>) => (
  <section
    className={cn(
      'flex w-full max-w-132 flex-col gap-4 overflow-clip rounded bg-glass-fill p-6 text-foreground inset-ring inset-ring-glass-line backdrop-blur-glass',
      className,
    )}
    {...props}
  />
);

interface AuthWindowProps {
  title: ReactNode;
  // 제목 오른쪽 8 간격에 붙는 것(예: 단계 배지 '1 / 2'). 제목(h1) 글자에는 들어가지 않는다.
  titleAdornment?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  // 창 오른쪽 24 간격에 나란히 띄우는 보조 창(AuthPanel). 화면이 좁으면 창 아래로 내려간다.
  aside?: ReactNode;
  className?: string;
}

// Figma DataGSMv2 "WF/OAuth modal"(node 781:2226)의 공통 틀이다. 로그인·동의·만료 등 인증 창이 모두 이 모양이다.
// 화면 전체에 scrim을 깔고 가운데에 528px 창을 둔다. Dark의 scrim은 투명이라 배경이 그대로 보인다.
// 창 안은 Brand, 제목(h1), 안내 문구(description), children 순서로 16 간격이다. Figma 설명은 "간격 24"지만 일곱 상태의 실제 값이 모두 16이라 16을 따른다.
// description은 제목 바로 아래 흐린 본문이다(Expired·Unavailable·Invalid의 text). 요청 문구처럼 흐리지 않은 본문은 children으로 넘긴다.
// children은 창의 flex 항목으로 바로 들어가므로 덩어리(요청 문구와 목록, 폼, 버튼 줄)를 형제로 넘기면 16 간격이 생긴다.
// aside가 있으면 Figma "Flow 9 · 4. 개인정보 처리방침"처럼 두 창을 가로로 놓는다. 두 창(528 × 2 + 24)이 들어가는 xl부터 나란히 둔다.
export const AuthWindow = ({
  title,
  titleAdornment,
  description,
  children,
  aside,
  className,
}: AuthWindowProps) => (
  <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-scrim p-4 xl:flex-row">
    <AuthPanel className={className}>
      <Brand padding="none" />
      {titleAdornment ? (
        <div className="flex items-center gap-2">
          <h1 className="text-title-24">{title}</h1>
          {titleAdornment}
        </div>
      ) : (
        <h1 className="text-title-24">{title}</h1>
      )}
      {description && <p className="text-body-16-regular text-foreground-muted">{description}</p>}
      {children}
    </AuthPanel>
    {aside}
  </main>
);
