'use client';

import { useEffect, useEffectEvent, useState } from 'react';

// 이메일 인증 코드는 보낸 뒤 5분 동안 쓸 수 있다(인가 서버 TTL 300초). 회원가입·비밀번호 초기화가 같다.
export const CODE_TTL_SECONDS = 300;

// 인증 코드는 서버가 8자리 숫자로 만든다.
export const CODE_LENGTH = 8;

interface UseCodeTimerOptions {
  // 인증을 마쳐 더 셀 필요가 없을 때 true. 남은 시간을 멈추고 만료를 알리지 않는다.
  paused?: boolean;
  onExpire: () => void;
}

// 코드를 보낸 시각부터 남은 시간을 초 단위로 센다. 0이 되면 onExpire를 한 번 부른다.
// 백그라운드 탭에서는 타이머가 늦게 돌므로 1초씩 빼지 않고 보낸 시각부터 지난 시간으로 계산한다.
export const useCodeTimer = ({ paused = false, onExpire }: UseCodeTimerOptions) => {
  const [sentAt, setSentAt] = useState<number | null>(null);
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
    sent: sentAt !== null,
    remainingSeconds,
    expired: sentAt !== null && remainingSeconds === 0,
    start: () => {
      setSentAt(Date.now());
      setRemainingSeconds(CODE_TTL_SECONDS);
    },
    reset: () => setSentAt(null),
  };
};
