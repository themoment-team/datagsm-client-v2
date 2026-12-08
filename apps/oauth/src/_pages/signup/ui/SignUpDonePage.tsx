'use client';

import { Button } from '@datagsm/core/shared/ui/button';

import { closeWindow } from '@/shared/lib';
import { AuthWindow } from '@/shared/ui/auth-window';

import type { SignUpObjectType } from '../model/signUpSchema';

const CONTENT = {
  STUDENT: {
    title: '회원가입을 마쳤습니다',
    description: '이 창을 닫고 원래 페이지에서 로그인하세요.',
  },
  TEACHER: {
    title: '가입 신청을 마쳤습니다',
    description: '관리자가 승인하면 로그인할 수 있습니다.',
  },
} as const;

interface SignUpDonePageProps {
  objectType: SignUpObjectType;
  // 창을 닫을 수 없을 때(주소를 직접 열었을 때) 대신 보낼 DataGSM 주소다.
  clientUrl: string;
}

// Figma DataGSMv2 "Flow 9 · 6. 회원가입 완료"·"케이스 / 선생님 가입 · 가입 신청 완료"다.
// '이 창 닫기'는 이 탭을 닫아 로그인하던 탭으로 돌아가게 한다(closeWindow).
export const SignUpDonePage = ({ objectType, clientUrl }: SignUpDonePageProps) => {
  const { title, description } = CONTENT[objectType];

  return (
    <AuthWindow title={title} description={description}>
      <Button className="w-full" onClick={() => closeWindow(clientUrl)}>
        이 창 닫기
      </Button>
    </AuthWindow>
  );
};
