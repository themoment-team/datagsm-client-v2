'use client';

import { Button } from '@datagsm/core/shared/ui/button';

import { closeWindow } from '@/shared/lib';
import { AuthWindow } from '@/shared/ui/auth-window';

interface LoginInvalidPageProps {
  // 창을 닫을 수 없을 때(주소를 직접 열었을 때) 대신 보낼 DataGSM 주소다.
  clientUrl: string;
}

// Figma DataGSMv2 "케이스 / 공통 · 잘못된 접근"(Modal/done)이다. 로그인 화면에 token 없이 들어왔을 때 보인다.
// '로그인으로 돌아가기'(Figma 레이어 이름은 '이 창 닫기')는 이 탭을 닫고, 닫히지 않으면 DataGSM으로 보낸다.
export const LoginInvalidPage = ({ clientUrl }: LoginInvalidPageProps) => (
  <AuthWindow
    title="잘못된 접근입니다"
    description="잘못된 경로로 들어왔습니다. 로그인 페이지로 돌아가 다시 시도하세요."
  >
    <Button className="w-full" onClick={() => closeWindow(clientUrl)}>
      로그인으로 돌아가기
    </Button>
  </AuthWindow>
);
