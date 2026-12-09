'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';

// 이메일 인증 코드는 보낸 뒤 5분 동안 쓸 수 있다(인가 서버 TTL 300초). 회원가입·비밀번호 초기화가 같다.
export const CODE_TTL_SECONDS = 300;

// 인증 코드는 서버가 8자리 숫자로 만든다.
export const CODE_LENGTH = 8;

interface UseCodeTimerOptions {
  // 인증을 마쳐 더 셀 필요가 없을 때 true. 남은 시간을 멈추고 만료를 알리지 않는다.
  paused?: boolean;
  onExpire: () => void;
}

// 코드 발송 상태(받는 이메일, 보낸 시각)와 남은 시간을 관리한다. 0이 되면 onExpire를 한 번 부른다.
// 백그라운드 탭에서는 타이머가 늦게 돌므로 1초씩 빼지 않고 보낸 시각부터 지난 시간으로 계산한다.
//
// 발송·확인 응답은 늦게 올 수 있다. 그 사이 이메일을 고치거나 다시 보내면 늦은 응답이 새 상태에 덮이지 않도록
// 요청마다 시도 번호를 받아(beginAttempt·currentAttempt) 응답 때 isLatest로 아직 유효한지 확인한다.
// 다시 보내기(beginAttempt)와 reset은 시도 번호를 올려 앞선 요청의 응답을 모두 무효로 만든다.
export const useCodeTimer = ({ paused = false, onExpire }: UseCodeTimerOptions) => {
  const [sent, setSent] = useState<{ at: number; to: string } | null>(null);
  const attemptRef = useRef(0);
  const sentAt = sent?.at ?? null;
  const [remainingSeconds, setRemainingSeconds] = useState(CODE_TTL_SECONDS);
  const expire = useEffectEvent(onExpire);

  useEffect(() => {
    if (sentAt === null || paused) return;

    const timer = setInterval(() => {
      const remaining = Math.max(0, CODE_TTL_SECONDS - Math.floor((Date.now() - sentAt) / 1000));
      setRemainingSeconds(remaining);
      if (remaining === 0) {
        clearInterval(timer);
        expire();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [sentAt, paused]);

  return {
    sent: sent !== null,
    // 코드를 보낸 이메일. 확인 요청은 입력칸의 지금 값이 아니라 이 이메일로 보낸다.
    sentTo: sent?.to ?? null,
    remainingSeconds,
    expired: sent !== null && remainingSeconds === 0,
    // 새 발송을 시작한다. 앞선 발송·확인의 응답은 무효가 된다.
    beginAttempt: () => ++attemptRef.current,
    // 지금 발송에 묶인 요청(코드 확인 등)을 보낼 때 번호를 받아 둔다.
    currentAttempt: () => attemptRef.current,
    isLatest: (attempt: number) => attempt === attemptRef.current,
    // 발송 성공 응답이 유효할 때 부른다.
    start: (to: string) => {
      setSent({ at: Date.now(), to });
      setRemainingSeconds(CODE_TTL_SECONDS);
    },
    // 이메일을 고쳤을 때. 보낸 상태를 지우고 처리 중인 요청의 응답도 버리게 한다.
    reset: () => {
      attemptRef.current += 1;
      setSent(null);
    },
  };
};
