import { ApiError } from '@datagsm/core/shared/api';

import { getOauthSession } from '@/entities/oauth-session/index.server';
import { env } from '@/shared/config';

import { ConsentPage } from './ConsentPage';
import { ConsentScreen } from './ConsentScreen';

// 인가 서버 GET /v1/oauth/authorize가 SSO 세션은 있지만 요청 권한에 동의한 기록이 없을 때 보내는 화면
// (/oauth/consent?token=...)이다. 세션 정보는 로그인 화면과 같은 API로 서버에서 조회해 첫 화면에 바로 그린다.
// - token이 없으면 "잘못된 접근". 서버가 401(없거나 만료된 토큰)이면 로그인 화면과 같이 "인증 세션 만료".
// - 그 밖의 실패(서버 장애, 네트워크)면 "서비스 정보를 불러오지 못했습니다"와 기술문서·서버 상태 링크.
export const OauthConsentPage = async ({ searchParams }: PageProps<'/oauth/consent'>) => {
  const { token } = await searchParams;

  if (typeof token !== 'string' || token === '') {
    return <ConsentPage status="invalid" />;
  }

  let session: Awaited<ReturnType<typeof getOauthSession>>;

  try {
    session = await getOauthSession(token);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return <ConsentPage status="expired" />;
    }
    return (
      <ConsentPage status="unavailable" docsUrl={env.APP_DOCS_URL} statusUrl={env.APP_STATUS_URL} />
    );
  }

  return (
    <ConsentScreen
      token={token}
      clientName={session.serviceName}
      scopes={session.scopes}
      initialRemainingSeconds={session.remainingSeconds}
      consentUrl={new URL(
        '/v1/oauth/authorize/consent',
        env.OAUTH_AUTHORIZATION_BASE_URL,
      ).toString()}
    />
  );
};

// 세션 정보를 서버에서 불러오는 동안 보이는 "Consent loading" 상태다(app/oauth/consent/loading.tsx).
export const ConsentLoadingPage = () => <ConsentPage status="loading" />;
