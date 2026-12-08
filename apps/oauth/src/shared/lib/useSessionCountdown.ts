'use client';

import { useEffect, useState } from 'react';

const storageKey = (token: string) => `datagsm-oauth-deadline:${token}`;

// sessionStorage는 시크릿 창·차단 설정에서 던질 수 있어 실패하면 없는 것으로 본다.
const readDeadline = (token: string) => {
  try {
    const value = Number(sessionStorage.getItem(storageKey(token)));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
};

const writeDeadline = (token: string, deadline: number) => {
  try {
    sessionStorage.setItem(storageKey(token), String(deadline));
  } catch {
    // 저장하지 못해도 이번 화면의 카운트다운은 그대로 돈다.
  }
};

// 로그인·동의 화면의 세션 남은 시간을 1초씩 센다.
// 인가 서버의 세션 조회(GET /v1/oauth/sessions/{token})는 만료 시각을 "조회 시각 + 전체 TTL"로 주므로,
// 같은 화면을 새로고침하면 실제(인증 요청을 만든 때부터 흐른) TTL보다 길게 나온다. 그래서 토큰마다 처음 계산한
// 마감 시각을 이 탭의 sessionStorage에 두고, 다시 열면 그것과 새로 받은 값 중 이른 쪽을 쓴다.
// 서버가 실제 만료 시각을 주게 되면 이 보정은 필요 없다(첫 화면을 열기 전 흐른 시간은 여전히 알 수 없다).
// 백그라운드 탭에서는 타이머가 늦게 돌므로 1초씩 빼지 않고 마감 시각에서 지금을 빼서 계산한다.
export const useSessionCountdown = (token: string, initialSeconds: number) => {
  const [remainingSeconds, setRemainingSeconds] = useState(initialSeconds);

  useEffect(() => {
    const fromServer = Date.now() + initialSeconds * 1000;
    const deadline = Math.min(fromServer, readDeadline(token) ?? fromServer);
    writeDeadline(token, deadline);

    const tick = () => setRemainingSeconds(Math.max(0, Math.floor((deadline - Date.now()) / 1000)));
    // 저장된 마감 시각이 더 이르면 첫 1초를 기다리지 않고 바로 맞춘다.
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);

    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [token, initialSeconds]);

  return remainingSeconds;
};
