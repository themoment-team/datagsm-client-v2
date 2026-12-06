import { toSafeHttpUrl } from '@/shared/lib';

export type ConsentFailure =
  'request-expired' | 'session-expired' | 'failed' | 'network' | 'bad-response' | 'bad-format';

export type ConsentResult =
  { ok: true; redirectUrl: string } | { ok: false; reason: ConsentFailure };

const readRedirectUrl = (body: unknown) => {
  if (typeof body !== 'object' || body === null) return undefined;
  const { redirectUrl, data } = body as { redirectUrl?: unknown; data?: { redirectUrl?: unknown } };
  // 공통 응답 형식({ data })으로 감쌌는지 문서로 확인하지 못해 두 모양을 다 받는다.
  return redirectUrl ?? data?.redirectUrl;
};

// 인가 서버 POST /v1/oauth/authorize/consent. 승인·거부 모두 200 + 이동할 주소(redirectUrl)를 준다.
// 거부 주소에는 error=access_denied가 실려 서비스가 로그인 취소를 처리한다.
// SSO 세션 쿠키가 인가 서버 호스트에만 있어 Next 서버가 대신 보낼 수 없으므로 브라우저가 credentials를 실어 직접 보낸다.
// 다른 origin으로 가는 JSON POST라 preflight가 나간다. 인가 서버 CORS가 oauth 앱 origin과 credentials를 허용해야 한다
// (stage 서버가 http://localhost:3004에 Allow-Origin·Allow-Credentials: true를 주는 것을 확인함. 운영 origin도 허용 목록에 있어야 한다).
// 허용되지 않으면 fetch가 거부돼 network 실패가 된다.
// 쿠키가 SameSite=Lax라서 인가 서버와 같은 사이트(datagsm.kr)일 때만 실린다. 로컬(localhost)에서는 401이 된다.
// 302를 받으면 fetch가 Location을 읽지 못하는 opaqueredirect가 된다. 서버가 예전 방식으로 배포된 것이다.
// - 400: 인증 요청(토큰)이 없거나 만료됨, 401: SSO 세션이 없거나 쓸 수 없음.
export const submitConsent = async (
  consentUrl: string,
  token: string,
  approved: boolean,
): Promise<ConsentResult> => {
  let response: Response;

  try {
    response = await fetch(consentUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, approved }),
      credentials: 'include',
      redirect: 'manual',
    });
  } catch {
    return { ok: false, reason: 'network' };
  }

  if (response.type === 'opaqueredirect') return { ok: false, reason: 'bad-format' };

  if (response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const redirectUrl = toSafeHttpUrl(readRedirectUrl(body));
    return redirectUrl ? { ok: true, redirectUrl } : { ok: false, reason: 'bad-response' };
  }

  if (response.status === 400) return { ok: false, reason: 'request-expired' };
  if (response.status === 401) return { ok: false, reason: 'session-expired' };
  return { ok: false, reason: 'failed' };
};
