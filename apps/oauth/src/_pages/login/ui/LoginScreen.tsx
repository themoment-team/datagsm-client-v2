'use client';

import { useEffect, useState } from 'react';

import type { Scope } from '@/entities/scope';

import { type LoginFailure, type LoginResult, submitLogin } from '../api/submitLogin';
import type { LoginRequest } from '../model/loginSchema';
import { LoginExpiredPage } from './LoginExpiredPage';
import { LoginPage } from './LoginPage';

const ERROR_MESSAGE: Record<Exclude<LoginFailure, 'expired'>, string> = {
  'invalid-credentials': '이메일 또는 비밀번호가 일치하지 않습니다',
  'pending-approval': '승인 대기 중인 계정입니다. 관리자 승인 후 로그인할 수 있습니다',
  // TODO: 정보 수정 화면(POST /v1/oauth/authorize/data-edit-requirements)을 만들면 그 단계로 넘긴다.
  'data-edit-required':
    '관리자가 정보 수정을 요청한 계정입니다. 아직 이 화면에서 수정할 수 없습니다',
  'too-many-attempts': '로그인 시도 횟수를 초과했습니다. 잠시 뒤 다시 시도하세요',
  unavailable: '로그인하지 못했습니다. 잠시 뒤 다시 시도하세요',
};

interface LoginScreenProps {
  token: string;
  clientName: string;
  scopes: Scope[];
  initialRemainingSeconds: number;
}

// 로그인 화면의 상태(남은 시간, 제출, 오류)를 갖고 LoginPage를 그린다.
// 남은 시간이 0이 되거나 서버가 토큰 만료를 알리면 만료 화면으로 바꾼다.
export const LoginScreen = ({
  token,
  clientName,
  scopes,
  initialRemainingSeconds,
}: LoginScreenProps) => {
  const [remainingSeconds, setRemainingSeconds] = useState(initialRemainingSeconds);
  const [expiredByServer, setExpiredByServer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  // 백그라운드 탭에서는 타이머가 늦게 돌므로 1초씩 빼지 않고 시작 시각부터 지난 시간으로 계산한다.
  useEffect(() => {
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);
      setRemainingSeconds(Math.max(0, initialRemainingSeconds - elapsedSeconds));
    }, 1000);

    return () => clearInterval(timer);
  }, [initialRemainingSeconds]);

  const handleSubmit = async (values: LoginRequest) => {
    setSubmitting(true);
    setError(undefined);

    // Server Function 호출 자체가 실패하는 경우(네트워크 끊김, 배포 교체)도 다시 시도할 수 있게 한다.
    const result = await submitLogin(token, values).catch((): LoginResult => ({
      ok: false,
      reason: 'unavailable',
    }));

    // 성공하면 페이지를 떠나므로 submitting을 끄지 않는다. 버튼이 다시 눌리지 않게 막아 둔다.
    if (result.ok) {
      window.location.assign(result.redirectUrl);
      return;
    }

    setSubmitting(false);

    if (result.reason === 'expired') {
      setExpiredByServer(true);
      return;
    }

    setError(ERROR_MESSAGE[result.reason]);
  };

  if (expiredByServer || remainingSeconds === 0) {
    return <LoginExpiredPage />;
  }

  return (
    <LoginPage
      clientName={clientName}
      scopes={scopes}
      sessionRemainingSeconds={remainingSeconds}
      error={error}
      submitting={submitting}
      signUpHref="/signup"
      resetPasswordHref="/reset-password"
      onSubmit={(values) => void handleSubmit(values)}
    />
  );
};
