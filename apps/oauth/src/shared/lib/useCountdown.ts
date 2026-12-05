'use client';

import { useEffect, useState } from 'react';

// 화면을 연 때부터 initialSeconds를 1초씩 센다. 로그인·동의 화면의 세션 남은 시간에 쓴다.
// 백그라운드 탭에서는 타이머가 늦게 돌므로 1초씩 빼지 않고 시작 시각부터 지난 시간으로 계산한다.
export const useCountdown = (initialSeconds: number) => {
  const [remainingSeconds, setRemainingSeconds] = useState(initialSeconds);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);
      setRemainingSeconds(Math.max(0, initialSeconds - elapsedSeconds));
    }, 1000);

    return () => clearInterval(timer);
  }, [initialSeconds]);

  return remainingSeconds;
};
