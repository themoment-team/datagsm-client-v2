'use client';

import { Button } from '@datagsm/core/shared/ui/button';

import { closeWindow } from '@/shared/lib';
import { AuthWindow } from '@/shared/ui/auth-window';

interface ResetPasswordDonePageProps {
  // 창을 닫을 수 없을 때(주소를 직접 열었을 때) 대신 보낼 DataGSM 주소다.
  clientUrl: string;
}

// Figma DataGSMv2 "케이스 / 비밀번호 초기화 · 완료"(Modal/done)다.
// '로그인하기'(Figma 레이어 이름은 '이 창 닫기')는 이 탭을 닫아 로그인하던 탭으로 돌아가게 한다.
export const ResetPasswordDonePage = ({ clientUrl }: ResetPasswordDonePageProps) => (
  <AuthWindow title="비밀번호를 바꿨습니다" description="새 비밀번호로 로그인하세요.">
    <Button className="w-full" onClick={() => closeWindow(clientUrl)}>
      로그인하기
    </Button>
  </AuthWindow>
);
