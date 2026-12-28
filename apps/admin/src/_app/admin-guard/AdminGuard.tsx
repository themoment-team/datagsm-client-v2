'use client';

import { accountQueries, isAdminRole } from '@datagsm/core/entities/account';
import { LogoutButton } from '@datagsm/core/features/logout';
import { cn } from '@datagsm/core/shared/lib';
import { Button, buttonVariants } from '@datagsm/core/shared/ui/button';
import { CenterCard } from '@datagsm/core/shared/ui/center-card';
import { IridescenceBackground } from '@datagsm/core/shared/ui/iridescence-background';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { get } from '@/shared/api';

interface AdminGuardProps {
  idpLogoutUrl: string;
  // status 앱 주소(APP_STATUS_URL). 서버 레이아웃이 env에서 꺼내 넘긴다.
  statusUrl: string;
  children: ReactNode;
}

interface GuardNoticeProps {
  title: string;
  description: ReactNode;
  children: ReactNode;
}

// 사이드바를 숨기고 배경 위 가운데에 창만 띄운다(디자이너 확인).
const GuardNotice = ({ title, description, children }: GuardNoticeProps) => (
  <>
    <IridescenceBackground />
    <CenterCard badge="관리자">
      <h1 className="text-title-24">{title}</h1>
      <p className="text-body-16-regular text-foreground-muted">{description}</p>
      {children}
    </CenterCard>
  </>
);

// 로그인한 계정이 관리자(ADMIN, ROOT)일 때만 children을 보여 준다. 로그인 여부는 proxy.ts가 먼저 확인한다.
// 화면을 가리는 용도이고, 데이터는 서버 API가 역할을 확인해 막는다.
// 권한이 없어도 페이지 서버 컴포넌트는 실행되고 결과가 RSC payload로 브라우저에 간다. 페이지에서 서버 API가 막지 않는 민감한 값(env, 서버 전용 설정 등)을 그리지 않는다.
// 계정은 ProtectedLayout이 서버에서 미리 받으므로 보통은 첫 HTML부터 맞는 화면이 나온다. 서버에서 실패했을 때만 브라우저가 다시 조회한다.
export const AdminGuard = ({ idpLogoutUrl, statusUrl, children }: AdminGuardProps) => {
  const { data: account, errorUpdateCount, isFetching, refetch } = useQuery(accountQueries.my(get));

  if (account) {
    if (isAdminRole(account.role)) return children;

    // Figma "관리자 / 접근 권한 없음"(2861:98925). 버튼은 SSO 세션까지 끝내야 같은 계정으로 다시 들어오지 않으므로 로그아웃과 같다.
    // 로그아웃은 홈(/)으로 돌아오고, 홈은 학생 관리로 넘어가며 로그인 화면이 뜬다.
    return (
      <GuardNotice
        title="접근 권한이 없습니다"
        description={
          <>
            지금 로그인한 계정에는 관리자 권한이 없습니다.
            <br />
            관리자 계정으로 다시 로그인하세요.
          </>
        }
      >
        <LogoutButton idpLogoutUrl={idpLogoutUrl} className={cn(buttonVariants(), 'w-full')}>
          다른 계정으로 로그인
        </LogoutButton>
      </GuardNotice>
    );
  }

  // 받은 값이 없는 쿼리는 다시 시도하는 동안 isError가 false로 돌아간다. 창이 사라졌다 나타나지 않게 실패한 적이 있는지로 판단한다.
  if (errorUpdateCount > 0) {
    // Figma "관리자 / 계정 확인 실패"(2861:98948).
    return (
      <GuardNotice title="계정 정보를 불러오지 못했습니다" description="잠시 뒤 다시 시도하세요.">
        <div className="flex gap-2">
          <a href={statusUrl} className={cn(buttonVariants({ variant: 'secondary' }), 'flex-1')}>
            서버 상태 확인
          </a>
          <Button className="flex-1" disabled={isFetching} onClick={() => void refetch()}>
            다시 시도
          </Button>
        </div>
      </GuardNotice>
    );
  }

  return (
    <>
      <IridescenceBackground />
      <p role="status" className="sr-only">
        계정을 확인하는 중입니다.
      </p>
    </>
  );
};
