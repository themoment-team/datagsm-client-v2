'use client';

import { useState } from 'react';

import { toast } from '@datagsm/core/shared/ui/toast';

import type { Scope } from '@/entities/scope';
import { useSessionCountdown } from '@/shared/lib';

import { type ConsentFailure, submitConsent } from '../api/submitConsent';
import { ConsentPage } from './ConsentPage';

// Figma "케이스 / SSO 동의 · …"와 "Flow 27 · 2. 인증 요청이 만료됨"의 토스트 문구다(제목 + 설명 한 줄).
const FAILURE_TOAST: Record<ConsentFailure, { title: string; description: string }> = {
  'request-expired': {
    title: '인증 요청이 만료되었습니다',
    description: '서비스에서 다시 로그인하세요.',
  },
  'session-expired': {
    title: '인증 세션이 만료되었습니다',
    description: '서비스에서 다시 로그인하세요.',
  },
  failed: { title: '요청을 처리하지 못했습니다', description: '다시 시도하세요.' },
  network: {
    title: '네트워크 오류가 발생했습니다',
    description: '연결을 확인하고 다시 시도하세요.',
  },
  'bad-response': { title: '응답이 올바르지 않습니다', description: '다시 시도하세요.' },
  'bad-format': {
    title: '서버 응답 형식이 예상과 다릅니다',
    description: '백엔드 배포 상태를 확인하세요.',
  },
};

// 다시 눌러도 같은 오류만 나는 실패다. 토스트와 함께 만료 화면으로 바꾼다.
const EXPIRING_FAILURES: ConsentFailure[] = ['request-expired', 'session-expired'];

interface ConsentScreenProps {
  token: string;
  clientName: string;
  scopes: Scope[];
  initialRemainingSeconds: number;
  // 인가 서버의 동의 API 주소. 서버 환경 변수로 만들어 넘긴다.
  consentUrl: string;
}

// 동의 화면의 상태(남은 시간, 처리 중, 만료)를 갖고 ConsentPage를 그린다.
// 승인·거부 모두 서버가 준 주소로 이동한다(거부는 서비스가 access_denied를 받는다).
// 남은 시간이 0이 되면 "동의 시간 만료"처럼 만료 화면으로 바꾼다.
export const ConsentScreen = ({
  token,
  clientName,
  scopes,
  initialRemainingSeconds,
  consentUrl,
}: ConsentScreenProps) => {
  const remainingSeconds = useSessionCountdown(token, initialRemainingSeconds);
  const [pending, setPending] = useState<'approve' | 'deny'>();
  const [expired, setExpired] = useState(false);

  const submit = async (approved: boolean) => {
    setPending(approved ? 'approve' : 'deny');
    const result = await submitConsent(consentUrl, token, approved);

    // 성공하면 페이지를 떠나므로 버튼을 막아 둔 채로 둔다.
    if (result.ok) {
      window.location.assign(result.redirectUrl);
      return;
    }

    setPending(undefined);
    const { title, description } = FAILURE_TOAST[result.reason];
    toast.error(title, { description });
    if (EXPIRING_FAILURES.includes(result.reason)) setExpired(true);
  };

  if (expired || remainingSeconds === 0) {
    return <ConsentPage status="expired" />;
  }

  return (
    <ConsentPage
      status="ready"
      clientName={clientName}
      scopes={scopes}
      sessionRemainingSeconds={remainingSeconds}
      pending={pending}
      onApprove={() => void submit(true)}
      onDeny={() => void submit(false)}
    />
  );
};
