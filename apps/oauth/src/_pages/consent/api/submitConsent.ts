import { toSafeHttpUrl } from '@/shared/lib';

export type ConsentFailure =
  'request-expired' | 'session-expired' | 'failed' | 'network' | 'bad-response' | 'bad-format';

export type ConsentResult =
  { ok: true; redirectUrl: string } | { ok: false; reason: ConsentFailure };

// 서버는 { redirectUrl }을 감싸지 않고 그대로 준다(OauthController의 OauthConsentResDto).
const readRedirectUrl = (body: unknown) =>
  typeof body === 'object' && body !== null
    ? (body as { redirectUrl?: unknown }).redirectUrl
    : undefined;

// 400은 두 가지다. 인증 요청(토큰)이 없거나 만료되면 OAuth 오류({ error: 'invalid_request' }),
// 요청 검증·본문 형식 오류면 공통 응답 형식이다. 화면이 보내는 본문은 { token, approved }뿐이라 후자는 드물지만
// 만료로 잘못 안내하지 않도록 일반 실패로 나눈다.
const isExpiredRequest = async (response: Response) => {
  const body: unknown = await response.json().catch(() => null);
  return (
    typeof body === 'object' && body !== null && 'error' in body && body.error === 'invalid_request'
  );
};

// 인가 서버 POST /v1/oauth/authorize/consent. 승인·거부 모두 200 + 이동할 주소(redirectUrl)를 준다.
// 거부 주소에는 error=access_denied가 실려 서비스가 로그인 취소를 처리한다.
// SSO 세션 쿠키가 인가 서버 호스트에만 있어 Next 서버가 대신 보낼 수 없으므로 브라우저가 credentials를 실어 직접 보낸다.
// 다른 origin으로 가는 JSON POST라 preflight가 나간다. 인가 서버 CORS가 oauth 앱 origin과 credentials를 허용해야 한다
// (stage 서버가 http://localhost:3004에 Allow-Origin·Allow-Credentials: true를 주는 것을 확인함. 운영 origin도 허용 목록에 있어야 한다).
// 허용되지 않으면 fetch가 거부돼 network 실패가 된다.
// 쿠키가 SameSite=Lax라서 인가 서버와 같은 사이트(datagsm.kr)일 때만 실린다. 로컬(localhost)에서는 401이 된다.
// 302를 받으면 fetch가 Location을 읽지 못하는 opaqueredirect가 된다. 서버가 예전 방식으로 배포된 것이다.
// - 400(invalid_request): 인증 요청(토큰)이 없거나 만료됨, 401: SSO 세션이 없거나 쓸 수 없음.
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

  if (response.status === 400) {
    return { ok: false, reason: (await isExpiredRequest(response)) ? 'request-expired' : 'failed' };
  }
  if (response.status === 401) return { ok: false, reason: 'session-expired' };
  return { ok: false, reason: 'failed' };
};
