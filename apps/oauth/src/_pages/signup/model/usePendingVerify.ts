'use client';

import { useRef } from 'react';

interface PendingVerify {
  code: string;
  attempt: number;
}

// 응답을 기다리는 코드 확인(코드, 발송 회차)을 기억해 같은 확인을 두 번 보내지 않게 한다.
// 자동 확인 중에 '가입하기'를 누르면 같은 회차·같은 코드로 확인이 한 번 더 나갔다(이슈 #74).
// 두 응답이 모두 늦은 응답 검사를 통과해 나중에 온 쪽이 화면을 덮기 때문이다.
export const usePendingVerify = () => {
  const pendingRef = useRef<PendingVerify | null>(null);

  return {
    // 확인을 시작한다. 같은 확인이 이미 진행 중이면 null을, 아니면 응답을 받은 뒤 부를 끝내기 함수를 돌려준다.
    begin: (code: string, attempt: number) => {
      const pending = pendingRef.current;
      if (pending?.code === code && pending.attempt === attempt) return null;

      const request = { code, attempt };
      pendingRef.current = request;
      return () => {
        if (pendingRef.current === request) pendingRef.current = null;
      };
    },
  };
};
