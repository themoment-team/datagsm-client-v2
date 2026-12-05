'use client';

import { Button } from '@datagsm/core/shared/ui/button';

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
// 로그인 화면이 회원가입을 새 탭으로 열므로 이 탭을 닫으면 로그인하던 탭이 남는다.
// 브라우저는 스크립트가 열지 않은 탭을 닫지 않을 수 있어, 닫히지 않았으면 DataGSM으로 보낸다(v1과 같다).
export const SignUpDonePage = ({ objectType, clientUrl }: SignUpDonePageProps) => {
  const { title, description } = CONTENT[objectType];

  const close = () => {
    window.close();
    setTimeout(() => {
      if (!window.closed) window.location.assign(clientUrl);
    }, 100);
  };

  return (
    <AuthWindow title={title} description={description}>
      <Button className="w-full" onClick={close}>
        이 창 닫기
      </Button>
    </AuthWindow>
  );
};
